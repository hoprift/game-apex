import assert from 'node:assert/strict'
import {test} from 'node:test'
import {listen} from '../online.mjs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'

test('Rust rejects unsafe Render settings before accepting clients',async()=>{
 const options={render:true,origin:'https://demo.onrender.com',port:10555,closed:'test-password-only',file:join(tmpdir(),randomUUID())}
 for(const patch of [{port:0},{port:99999},{closed:''},{origin:'https://demo.invalid/path'},{origin:'http://demo.invalid'},{file:':memory:'}]){
  await assert.rejects(listen({...options,...patch}))
 }
 await assert.rejects(listen({host:'0.0.0.0',port:10555,origin:options.origin,file:options.file}),/TLS/)
})

test('Hoprift bridge binds each ticket to the authenticated player',async t=>{
 const bridge=randomUUID()
 const server=await listen({bridge})
 t.after(()=>server.close())
 const {origin}=server
 const headers={origin,'x-kern':'45','x-hoprift-player':'alice'}
 const ticket=()=>fetch(origin+'/party-ticket',{method:'POST',headers})
 assert.equal((await ticket()).status,403)
 headers['x-hoprift-bridge']=bridge
 assert.equal((await fetch(origin+'/healthz',{headers})).status,403)
 const result=await ticket()
 assert.equal(result.status,200)
 const protocol=await result.text()
 const {WebSocket}=await import('ws')
 const {once}=await import('node:events')
 const open=player=>new WebSocket(origin.replace('http:','ws:')+'/party-ws',protocol,{
   origin,headers:{...headers,'x-hoprift-player':player}
 })
 await assert.rejects(once(open('bob'),'open'),/403/)
 const owner=open('alice')
 await once(owner,'open')
 owner.terminate()
 await assert.rejects(once(open('alice'),'open'),/403/)
})
