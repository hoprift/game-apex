import assert from 'node:assert/strict'
import {test} from 'node:test'
import {config,listen} from '../online.mjs'

test('Render requires an exact HTTPS origin, a valid port and a closed session secret',async()=>{
 const env={RENDER:'true',RENDER_EXTERNAL_URL:'https://demo.onrender.com',PORT:'10555',KERN_CLOSED_ACCESS:'test-password-only'}
 const options=config(env)
 assert.equal(options.host,'0.0.0.0')
 assert.equal(options.port,10555)
 assert.equal(options.origin,env.RENDER_EXTERNAL_URL)
 assert.equal(config({...env,KERN_ORIGIN:'https://test.example.org'}).origin,'https://test.example.org')
 for(const patch of [{PORT:'0'},{PORT:'99999'},{KERN_CLOSED_ACCESS:''},{KERN_ORIGIN:'https://demo.invalid/path'},{KERN_ORIGIN:'http://demo.invalid'}]){
  assert.throws(()=>config({...env,...patch}))
 }
 await assert.rejects(listen({...options,closed:undefined}),/geschlossenen/)
 await assert.rejects(listen({...options,render:false}),/TLS/)
 assert.equal(config({PORT:'10555'}).host,'127.0.0.1')
})
