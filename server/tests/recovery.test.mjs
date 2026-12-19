import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import {start} from './probe.mjs'
import {createRace} from '../race.mjs'

const input={type:'input',race:1,seq:7,gas:1,brake:0,hand:false,nitro:false,axis:0,fire:0}
const players=[1,2].map(id=>({id,car:{type:'coupe'}}))
const race=createRace({players,track:'alpine',laps:1,seed:42,race:1})
race.input(1,input)
race.suspend(1)
race.input(1,input)
race.step()
assert.equal(race.cars[0].prevGas,0)
assert.equal(race.snapshot().drivers[0].seq,7)
race.input(1,{...input,seq:8})
race.step()
assert.equal(race.cars[0].prevGas,1)

const server=await start({grace:5000,closed:'recovery-test-only'})
const clients=[]
async function until(check){
    const limit=Date.now()+10000
    while(!check()){
        if(Date.now()>limit)throw Error('Timeout '+check)
        await delay(15)
    }
}
async function connect(first){
    const ws=await server.connect()
    const c={ws,send:data=>ws.send(JSON.stringify(data)),go:0}
    clients.push(c)
    ws.on('message',raw=>{
        const m=JSON.parse(raw)
        if(m.type==='error')assert.fail(m.message)
        if(m.type==='room'){
            for(const p of m.players)assert.ok(!('seq' in p||'token' in p||'expiry' in p||'lastFrame' in p))
            assert.equal(m.players.some(p=>p.disconnected&&p.ready),false)
        }
        if(m.type==='go'){c.go++;c.delay=m.delay;c.goReceived=performance.now()}
        else c[m.type]=m
    })
    await once(ws,'open')
    c.send(first)
    await until(()=>c.welcome&&c.room)
    return c
}
async function resume(old){
    const {id,token,code}=old.welcome
    const c=await connect({type:'resume',code,token})
    assert.equal(c.welcome.id,id)
    assert.notEqual(c.welcome.token,token)
    return c
}
try{
    const host=await connect({type:'create',name:'A',track:'alpine',laps:1})
    const {code,invite}=host.welcome
    const guest=await connect({type:'join',name:'B',code,invite})
    for(const c of [host,guest])c.send({type:'lobbyReady',race:0,ready:true})
    await until(()=>host.room.players.length===2&&host.room.players.every(p=>p.lobbyReady))
    host.send({type:'start'})
    await until(()=>guest.room.phase==='loading')
    guest.send({type:'ready',race:1})
    await until(()=>host.room.players[1].ready)
    guest.ws.terminate()
    await until(()=>host.room.players[1].disconnected)
    host.send({type:'ready',race:1})
    await until(()=>host.room.players[0].ready)
    await delay(500)
    assert.equal(host.room.phase,'loading')
    const recovered=await resume(guest)
    await until(()=>host.go&&recovered.go)
    assert.equal(host.go,1)
    assert.equal(recovered.go,1)
    assert.ok(host.delay>7500&&host.delay<=8000)
    assert.equal(recovered.delay,host.delay)
    assert.ok(!host.room.players[1].disconnected)
    await until(()=>recovered.frame)
    assert.ok(performance.now()-recovered.goReceived>=recovered.delay-250)
    recovered.send(input)
    await until(()=>recovered.frame.seq===7)
    const last=recovered.frame.tick
    recovered.ws.terminate()
    await until(()=>host.room.players[1].disconnected&&host.frame.tick>last+12)
    const back=await resume(recovered)
    await until(()=>back.clock&&back.frame?.tick>last)
    assert.equal(back.welcome.seq,7)
    assert.equal(back.clock.race,1)
    assert.equal(back.frame.self.prevGas,0)
    back.send(input)
    back.send({...input,seq:8})
    await until(()=>back.frame.seq===8)
    // Simulate watchdog recovery while the old socket still looks connected.
    const replacement=await resume(back)
    await until(()=>replacement.frame?.tick>back.frame.tick+6)
    assert.equal(replacement.welcome.seq,8)
    assert.equal(replacement.frame.self.prevGas,0)
    assert.equal(host.room.players.length,2)
    const health=await server.health()
    assert.equal(health.invalidInputs,1)
    assert.equal(health.resumed,3)
    assert.equal(health.disconnects,2)
    assert.equal(health.active,1)
    assert.equal(host.go,1)
    console.log('Seat preserved during loading and race, one countdown, stale input rejected',health)
}finally{
    clients.forEach(c=>c.ws.terminate())
    await server.close()
}
