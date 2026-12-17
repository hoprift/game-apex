import assert from 'node:assert/strict'
import {test} from 'node:test'
import {request} from 'node:http'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {readdirSync,readFileSync} from 'node:fs'
import {listen} from '../online.mjs'

const assets=new URL('../../dist/assets/',import.meta.url)
const files=readdirSync(assets)
function get(origin,path,encoding,method='GET',cookie=''){
 return new Promise((resolve,reject)=>{
  const req=request(origin+path,{method,headers:{'accept-encoding':encoding,cookie}},res=>{
   const chunks=[]
   res.on('data',data=>chunks.push(data))
   res.on('error',reject)
   res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
  })
  req.on('error',reject)
  req.end()
 })
}

test('compressed startup assets decode to the exact original for both supported encodings',async t=>{
 const server=await listen()
 t.after(()=>server.close())
 const html=(await get(server.origin,'/','identity')).body.toString()
 for(const pattern of [/^index-.*\.js$/, /^index-.*\.css$/, /^fleet-.*\.json$/, /\.wasm$/]){
  const name=files.find(n=>pattern.test(n))
  assert.ok(name)
  assert.ok(html.includes('/assets/'+name))
  const raw=readFileSync(new URL(name,assets))
  if(name.endsWith('.wasm')){
   const sdk=readFileSync(new URL('../../node_modules/@kern/runtime/engine_wasm_bg.wasm',import.meta.url))
   assert.ok(raw.equals(sdk),'Browser and server must run the same WASM build')
  }
  for(const [header,encoding,decode] of [
   ['gzip, br','br',brotliDecompressSync],['br;q=0, gzip','gzip',gunzipSync],['identity',undefined,b=>b]
  ]){
   const {status,headers,body}=await get(server.origin,'/assets/'+name,header)
   assert.equal(status,200)
   assert.equal(headers['content-encoding'],encoding)
   assert.equal(headers.vary,'Accept-Encoding')
   assert.match(headers['cache-control'],/immutable/)
   assert.equal(+headers['content-length'],body.length)
   assert.deepEqual(decode(body),raw)
  }
  const head=await get(server.origin,'/assets/'+name,'br','HEAD')
  assert.equal(head.body.length,0)
  assert.equal(head.headers['content-encoding'],'br')
  assert.equal((await get(server.origin,'/assets/'+name+'.br','br')).status,404)
  assert.equal((await get(server.origin,'/assets/'+name,'*;q=0')).status,406)
 }
 for(const ext of ['wav','ogg']){
  const name=files.find(n=>n.endsWith('.'+ext))
  assert.ok(name)
  const audio=await get(server.origin,'/assets/'+name,'br')
  assert.equal(audio.headers['content-type'],'audio/'+ext)
  assert.deepEqual(audio.body,readFileSync(new URL(name,assets)))
 }
})
test('closed game files stay behind login and are not cached',async t=>{
 const closed='temporary-test-access'
 const server=await listen({closed})
 t.after(()=>server.close())
 const {origin}=server,path='/assets/'+files.find(n=>n.endsWith('.wasm'))
 assert.equal((await get(origin,path,'br')).status,401)
 const login=await fetch(origin+'/test-login',{method:'POST',headers:{origin,authorization:'Bearer '+closed}})
 const cookie=login.headers.get('set-cookie').split(';')[0]
 const asset=await get(origin,path,'br','GET',cookie)
 assert.equal(asset.status,200)
 assert.equal(asset.headers['cache-control'],'no-store')
 assert.equal(asset.headers['content-encoding'],'br')
})

test('a failed bind leaves the running instance available',async t=>{
 const server=await listen()
 t.after(()=>server.close())
 const port=Number(new URL(server.origin).port)
 await assert.rejects(listen({port}),{code:'EADDRINUSE'})
 assert.equal((await get(server.origin,'/','identity')).status,200)
})
