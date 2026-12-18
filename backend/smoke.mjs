// Smoke-test the actual image with an ephemeral loopback port and two separate sessions.
import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {request} from 'node:http'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {WebSocket} from 'ws'

const host='racing.example.invalid',origin='https://'+host
const secret=randomBytes(24).toString('hex')
const docker=(...args)=>execFileSync('docker',args,{encoding:'utf8',timeout:30000,
 env:{...process.env,KERN_CLOSED_ACCESS:secret}}).trim()
const native=process.argv.includes('--native')
const {listen}=await import('../server/online.mjs')
const {mkdtempSync,rmSync}=await import('node:fs')
const {tmpdir}=await import('node:os')
const {join}=await import('node:path')
const dir=native?mkdtempSync(join(tmpdir(),'apex-smoke-')):null
const server=native?await listen({render:true,origin,port:10888,closed:secret,file:join(dir,'results.sqlite')}):null
const id=native?null:docker('run','--rm','-d','-p','127.0.0.1::10888','-e','PORT=10888','-e','RENDER=true',
 '-e','RENDER_EXTERNAL_URL='+origin,'-e','KERN_CLOSED_ACCESS',process.env.APEX_TEST_IMAGE||'racing-kern:phase53')
const clients=[]
try{
 const base=native?'http://127.0.0.1:10888':'http://'+docker('port',id,'10888/tcp')
 function call(path,headers={},method='GET'){
  return new Promise((resolve,reject)=>{
   const req=request(base+path,{method,headers:{host,origin,...headers},signal:AbortSignal.timeout(5000)},res=>{
    const chunks=[]
    res.on('data',chunk=>chunks.push(chunk))
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks).toString()}))
    res.on('error',reject)
   })
   req.on('error',reject).end()
  })
 }
 let health
 for(let i=0;i<50&&!health;i++){
  try{health=await call('/healthz')}catch{await delay(200)}
 }
 assert.equal(health?.status,200)
 assert.deepEqual(JSON.parse(health.body),{loginRequired:true})
 assert.match((await call('/test')).body,/data.loginRequired/)
 assert.equal((await call('/index.html')).status,401)
 assert.equal((await call('/test-login',{authorization:'Bearer wrong'},'POST')).status,401)
 async function connect(first){
  const login=await call('/test-login',{authorization:'Bearer '+secret},'POST')
  assert.equal(login.status,204)
  const value=login.headers['set-cookie'][0]
  assert.match(value,/; Secure/)
  const cookie=value.split(';')[0]
  assert.equal(JSON.parse((await call('/healthz',{cookie})).body).ready,true)
  const html=await call('/index.html',{cookie})
  assert.equal(html.status,200)
  const wasm=html.body.match(/\/assets\/[\w.-]+\.wasm/)[0]
  assert.equal((await call(wasm,{cookie})).headers['content-type'],'application/wasm')
  const headers={cookie,'x-kern':'45'}
  assert.equal((await call('/party-ticket',{...headers,origin:'https://other.invalid'},'POST')).status,403)
  const ticket=await call('/party-ticket',headers,'POST')
  assert.equal(ticket.status,200)
  const ws=new WebSocket(base.replace('http:','ws:')+'/party-ws',ticket.body,{origin,headers:{cookie,host}})
  const c={ws,send:data=>ws.send(JSON.stringify(data))}
  clients.push(c)
  ws.on('message',raw=>{const m=JSON.parse(raw);c[m.type]=m})
  await once(ws,'open',{signal:AbortSignal.timeout(5000)})
  c.send(first)
  await until(()=>c.welcome&&c.room)
  return c
 }
 async function until(fn){
  for(let i=0;i<250;i++){if(fn())return;await delay(40)}
  throw Error('Zeitlimit beim Rennstart')
 }
 const a=await connect({type:'create',name:'A',track:'alpine',laps:1})
 const {code,invite}=a.welcome
 assert.ok(invite)
 const b=await connect({type:'join',name:'B',code,invite})
 for(const c of clients)c.send({type:'lobbyReady',race:0,ready:true})
 await until(()=>a.room.players.length===2&&a.room.players.every(p=>p.lobbyReady))
 a.send({type:'start'})
 await until(()=>b.room.phase==='loading')
 for(const c of clients)c.send({type:'ready',race:1})
 await until(()=>a.go&&b.go)
 console.log(native?'Rust':'Docker','Healthcheck, Login, WASM, WebSocket und Rennstart mit zwei Fahrern OK')
}finally{
 for(const c of clients)c.ws.terminate()
 if(native){await server.close();rmSync(dir,{recursive:true,force:true})}else docker('stop','-t','2',id)
}
