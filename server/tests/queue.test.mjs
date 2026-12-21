import assert from 'node:assert/strict'
import {once} from 'node:events'
import {start} from './probe.mjs'

const server=await start({closed:'test-only-password'})
const clients=[],invites=new Map()
async function until(test){
    const limit=Date.now()+25000
    while(!test()){
        if(Date.now()>limit)throw Error('Timeout '+test)
        await new Promise(resolve=>setTimeout(resolve,20))
    }
}
async function enter(track,code){
    const ws=await server.connect()
    const p={ws,send:data=>ws.send(JSON.stringify(data))}
    clients.push(p)
    ws.on('message',raw=>{
        const m=JSON.parse(raw)
        if(m.type==='welcome'){p.id=m.id;p.code=m.code;invites.set(m.code,m.invite)}
        if(m.type==='room'){assert.ok(!m.players.some(p=>p.token||p.lastFrame||p.invite));p.room=m}
        if(m.type==='frame')p.frame=m
        if(m.type==='error')p.error=m.message
    })
    await once(ws,'open')
    p.send({type:code?'join':'create',track,laps:1,name:'P'+clients.length,code,invite:invites.get(code),car:{type:'coupe'}})
    await until(()=>p.room||p.error)
    return p
}
try{
    const group=await enter('alpine'),guest=await enter(null,group.code),solo=await enter('mesa')
    group.send({type:'queue'})
    await until(()=>guest.room.queued)
    guest.send({type:'cancelQueue'})
    await until(()=>!group.room.queued)
    solo.send({type:'queue'})
    await until(()=>solo.room.queued)
    assert.equal(group.room.players.length,2)
    group.send({type:'queue'})
    await until(()=>[solo,guest,group].every(p=>p.room.phase==='loading'&&p.room.players.length===3))
    assert.equal(guest.room.track,'mesa')
    for(const c of [solo,guest,group])c.ws.close()
}finally{
    clients.forEach(c=>c.ws.terminate())
    await server.close()
}
