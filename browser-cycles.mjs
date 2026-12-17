// Short repeatable check in one tab. Heap samples are diagnostics, not a long-term leak test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {listen} from './server/online.mjs'

const server=await listen({log:()=>{}})
let browser
try{
 browser=await chromium.launch({
  executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 })
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.setDefaultTimeout(45000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const session=await page.context().newCDPSession(page)
 await page.goto(server.origin+'/?track=alpine&opponents=none',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>!!document.querySelector('#start')?.onclick)
 const counts=[]
 for(let run=1;run<=4;run++){
  await page.locator('#start').click()
  await page.locator('button[data-mode="classic"]').click()
  await page.waitForFunction(()=>!document.querySelector('#pause').hidden)
  await page.keyboard.down('w')
  const stats=await page.evaluate(async()=>{
   const first=kernPilot.status().ticks
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const start=await frame()
   let end=start
   for(let i=0;i<20;i++)end=await frame()
   return {fps:+(20000/(end-start)).toFixed(1),ticks:kernPilot.status().ticks-first}
  })
  await page.keyboard.up('w')
  assert.ok(stats.ticks>0)
  await page.keyboard.press('Escape')
  await page.locator('#home').click()
  await page.locator('#partyOpen').waitFor()
  await session.send('HeapProfiler.collectGarbage')
  const heap=await session.send('Runtime.getHeapUsage')
  const canvases=await page.locator('canvas').count()
  counts.push(canvases)
  console.log(JSON.stringify({run,...stats,canvases,heap:heap.usedSize,buffers:heap.backingStorageSize}))
 }
 assert.ok(counts[0]>0&&counts.every(n=>n===counts[0]))
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 await server.close()
}
