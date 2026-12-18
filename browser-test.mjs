import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {start} from './server/tests/probe.mjs'
import {randomBytes} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const server=await start({closed:randomBytes(20).toString('hex')})
// Compare identical control values, excluding WebSocket headers and other traffic.
const wire={count:0,compact:0,expanded:0,rtt:[]}
function measure(socket){
  if(!socket.url().includes('/party-ws'))return
  const pings=new Map()
  socket.on('framesent',({payload})=>{
    const packet=JSON.parse(payload)
    if(packet.type==='ping')pings.set(packet.at,performance.now())
    if(packet[0]!=='i1')return
    const expanded={type:'input'}
    'race seq axis gas brake hand nitro fire'.split(' ').forEach((key,i)=>{
      if(packet[i+1]!=null)expanded[key]=packet[i+1]
    })
    wire.count++
    wire.compact+=Buffer.byteLength(payload)
    wire.expanded+=Buffer.byteLength(JSON.stringify(expanded))
  })
  socket.on('framereceived',({payload})=>{
    const packet=JSON.parse(payload)
    if(packet.type==='pong'&&pings.has(packet.at)){
      wire.rtt.push(Math.round((performance.now()-pings.get(packet.at))*100)/100)
      pings.delete(packet.at)
    }
  })
}
const errors=[]
let browser
try{
    browser=await chromium.launch({
        executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        headless:true,args:[...(process.env.KERN_GPU==='1'?['--enable-gpu','--use-angle=d3d11','--disable-software-rasterizer']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']),'--disable-background-timer-throttling','--disable-renderer-backgrounding']
    })
    // The exported HTML must work without HTTP, including the actual WASM simulation.
    const solo=await browser.newPage({viewport:{width:960,height:600}})
    solo.setDefaultTimeout(90000)
    solo.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    solo.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
    await solo.goto(pathToFileURL(resolve('Apex-Rush.html')).href+'?track=alpine&opponents=none')
    await solo.waitForFunction(()=>!!globalThis.kernPilot&&!!document.querySelector('#partyOpen')?.onclick)
    assert.ok(await solo.locator('#partyOpen').isHidden())
    await solo.locator('#start').click()
    await solo.locator('button[data-mode="classic"]').click()
    await solo.keyboard.down('w')
    await solo.waitForFunction(()=>kernPilot.status().ticks>60)
    assert.equal(await solo.evaluate(()=>kernPilot.status().authority),'kern')
    await solo.close()
    console.log('Standalone WASM race OK')
    async function enter(name,code){
        const profile=await browser.newContext({viewport:{width:1024,height:690}})
        const p=await profile.newPage()
        await p.addInitScript(()=>{
            const WS=window.WebSocket
            window.WebSocket=class extends WS{
                constructor(...args){super(...args);window.partySocket=this}
            }
        })
        p.setDefaultTimeout(90000)
        p.on('pageerror',e=>{errors.push(e.message);console.error(name,e.message)})
        p.on('websocket',measure)
        p.on('websocket',socket=>{
            socket.on('framesent',({payload})=>{
                const m=JSON.parse(payload)
                if(m.type==='state'||m.pose||m.type==='finish')errors.push('client state')
                if(m[0]!=='i1'&&!['input','ping'].includes(m.type))console.log(name,m.type)
            })
            socket.on('framereceived',({payload})=>{
                const m=JSON.parse(payload)
                if(m.type==='error')errors.push(m.message)
            })
        })
        await p.goto(code||server.origin+'/?track=alpine',{waitUntil:'domcontentloaded'})
        {
            await p.locator('input[type=password]').fill(server.closed)
            await p.locator('form button').click()
        }
        await p.waitForFunction(()=>!!globalThis.kernPilot)
        if(!code)await p.locator('#partyOpen').click()
        await p.locator('#nickname').fill(name)
        await p.locator(code?'#joinParty':'#createParty').click()
        await p.locator('#roomCode').waitFor()
        return p
    }
    const a=await enter('Ada')
    {
        assert.match(await a.locator('#partyStatus').innerText(),/Einladungslink/)
        assert.match(await a.locator('#invite').inputValue(),/#invite=[0-9a-f]{48}$/)
    }
    const b=await enter('Ben',await a.locator('#invite').inputValue())
    await a.locator('#partyAction').click()
    await a.locator('#partyReady').click()
    await b.locator('#partyReady').click()
    await a.locator('#partyStart').click()
    await Promise.all([a,b].map(async p=>{
        await p.waitForFunction(()=>kernParty.status().mode==='race')
        await p.keyboard.down('w')
        await p.waitForFunction(()=>kernParty.status().lastTick>=240&&kernParty.status().distance>1&&kernParty.status().ack>0)
        const state=await p.evaluate(()=>({net:kernParty.status(),pilot:kernPilot.status()}))
        console.log(JSON.stringify(state))
        assert.ok(state.pilot.authority==='kern'&&state.pilot.action)
        await p.keyboard.up('w')
    }))
    {
        const dashboard=await a.context().newPage()
        await dashboard.goto(server.origin+'/test')
        await dashboard.locator('#board').waitFor()
        await dashboard.waitForFunction(()=>document.querySelectorAll('strong')[3].textContent!=='–')
        console.log('Dashboard',await dashboard.locator('strong').allTextContents())
        assert.equal(await dashboard.locator('strong').first().innerText(),'2')
        await dashboard.close()
    }
    {
        const before=await a.evaluate(()=>{window.partySocket.close(4001);return kernParty.status()})
        await a.waitForFunction(b=>kernParty.status().lastTick>b.lastTick+120&&kernParty.status().ack>b.ack,before)
        assert.equal((await server.health()).resumed,1)
    }
    console.log('Phase60',JSON.stringify(wire))
    assert.ok(wire.count>0&&wire.compact<wire.expanded&&wire.rtt.length)
    assert.deepEqual(errors,[])
}finally{
    await browser?.close()
    await server.close()
}
