// Run from the repository after npm run build. Optional argument: a previous self-contained checkout.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=resolve(process.argv[2]||'.')
const {listen}=await import(pathToFileURL(resolve(root,'server/online.mjs')))
const server=await listen({log:()=>{}})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const runs=[]
 for(let i=0;i<3;i++){
  const profile=await browser.newContext({viewport:{width:960,height:600}})
  const page=await profile.newPage()
  // Keep the actual server on loopback. Apply the same download cap to all requests.
  if(process.env.RACING_SHAPED){
   const devtools=await profile.newCDPSession(page)
   await devtools.send('Network.enable')
   await devtools.send('Network.emulateNetworkConditions',{offline:false,latency:35,
    downloadThroughput:2_000_000,uploadThroughput:1_000_000})
  }
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  await page.goto(server.origin+'/?track=alpine',{waitUntil:'domcontentloaded',timeout:60000})
  await page.waitForFunction(()=>!!globalThis.kernPilot&&!!document.querySelector('#start').onclick)
  const data=await page.evaluate(()=>{
   const list=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin+'/assets/'))
   const main=list.filter(r=>/\.(js|wasm|css|json)$/.test(r.name))
   const sum=key=>main.reduce((n,r)=>n+r[key],0)
   return {menuMs:Math.round(performance.now()),requests:main.length,encoded:sum('encodedBodySize'),
    decoded:sum('decodedBodySize'),js:main.find(r=>r.name.endsWith('.js'))?.decodedBodySize,
    wasm:main.find(r=>r.name.endsWith('.wasm'))?.encodedBodySize,
    fleet:main.find(r=>r.name.includes('/fleet-'))?.encodedBodySize}
  })
  assert.ok(data.wasm&&data.fleet&&data.js)
  assert.deepEqual(errors,[])
  runs.push(data)
  await profile.close()
 }
 console.log(JSON.stringify({version:browser.version(),runs}))
}finally{await browser?.close();await server.close()}
