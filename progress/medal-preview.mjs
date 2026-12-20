import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const server=await createServer({configFile:false,cacheDir:'.local/vite-medals',optimizeDeps:{exclude:['@kern/runtime']},server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.setDefaultTimeout(180000)
 page.on('pageerror',e=>console.log(e.stack))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 await page.route(/\/main\.js(?:\?.*)?$/,async route=>{
  const response=await route.fetch({timeout:180000})
  await route.fulfill({response,body:(await response.text())+`
  globalThis.preview=async()=>{
    const {medalTargets}=await import('/medal-targets.js')
    courses.slice(0,4).forEach(({id},i)=>{
     const {silver,gold,diamond}=medalTargets(id)
     awardMedals(id,[[diamond-.001,gold,silver,silver+3][i%4]],false)
    })
    document.querySelector('#raceOptions').click()
    document.querySelector('#chooseCourse').click()
  }
  globalThis.partyPreview=()=>chooseTrack(document.querySelector('#chooseCourse'),course.id,()=>{})
  globalThis.win=async()=>{
    document.querySelector('#courseList').close()
    document.querySelector('#raceDialog').close()
    const {medalTargets}=await import('/medal-targets.js')
    const time=medalTargets(course.id).diamond-.125
    driver.lapTimes=[time];driver.lastLap=time;driver.time=time;driver.topSpeed=68;rank=1
    finishSolo=finishField([],time,length)
    earnedMedals={previous:1,level:4,best:time}
    setMode('end')
  }
  `})
 })
 await page.goto(server.resolvedUrls.local[0]+'?track=alpine&opponents=none',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>globalThis.preview)
 await page.evaluate(()=>preview())
 await page.evaluate(async()=>{document.querySelector('#trackGrid').scrollTop=0;await document.fonts.ready;await Promise.all([...document.querySelectorAll('#trackGrid img')].map(img=>{img.loading='eager';return img.decode()}))})
 assert.equal(await page.locator('.medalRow').count(),21)
 assert.equal(await page.locator('.medalRow').allTextContents().then(rows=>rows.join('')),'')
 assert.equal(await page.locator('.medalRow img').count(),84)
 assert.equal(await page.locator('.medalRow').nth(4).locator('.locked').count(),4)
 await page.screenshot({path:'progress/medals-tracks.jpg',quality:94})
 await page.evaluate(()=>{document.querySelector('#courseList').close();partyPreview()})
 assert.equal(await page.locator('.medalRow').count(),0)
 await page.evaluate(()=>win())
 await page.evaluate(()=>document.querySelector('#medalUnlock').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=1250}))
 await page.waitForTimeout(600)
 await page.screenshot({path:'progress/medals-win.jpg',quality:94})
 if(process.argv.includes('--clip')){
  mkdirSync('.local/unlock',{recursive:true})
  for(let i=0;i<91;i++){
   await page.evaluate(t=>document.querySelector('#medalUnlock').getAnimations({subtree:true}).forEach(a=>a.currentTime=t),i*1000/24)
   await page.screenshot({path:'.local/unlock/'+String(i).padStart(3,'0')+'.jpg',quality:92})
  }
 }
}finally{await browser?.close();await server.close()}
