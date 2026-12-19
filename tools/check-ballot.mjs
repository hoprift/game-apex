import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'

const vite=await createServer({configFile:false,appType:'custom',optimizeDeps:{noDiscovery:true,include:['three']},server:{host:'127.0.0.1',port:5369,watch:null},cacheDir:'.local/vite-ballot'})
let browser
try{
 await vite.listen()
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.setDefaultTimeout(150000)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 page.on('pageerror',e=>console.error(e))
 vite.middlewares.use('/ballot-check',(_,res)=>{
  res.setHeader('content-type','text/html; charset=utf-8')
  res.end(`<!doctype html><html lang="de"><link rel="icon" href="data:,">
  <link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/party-live.css">
  <body><div id="party"><div id="settings"></div></div><div id="nextRace"><div><button id="nextReady"></button></div></div>
  <script type="module">
   import {trackBallot} from '/track-ballot.js'
   window.messages=[]
   window.ballot=trackBallot(message=>messages.push(message))
   window.data={race:3,track:'rio',votes:{2:'rio',3:'rio',4:'alpine',5:'leipzig'},players:['Mia','Leo','Luci','Kim','Max','Luca'].map((name,i)=>({name,id:i+1})),phase:'lobby',series:[]}
   ballot.update(data,1)
  </script></body></html>`)
 })
 await page.goto(vite.resolvedUrls.local[0]+'ballot-check',{waitUntil:'commit'})
 await page.click('#partyVote')
 assert.equal(await page.locator('.ballotGrid button').count(),21)
 await page.click('[data-track="sakura"]')
 assert.deepEqual(await page.evaluate(()=>messages),[{type:'vote',track:'sakura',race:3}])
 await page.evaluate(async()=>{
  data.votes[1]='sakura'
  ballot.update(data,1)
  await Promise.all([...document.images].map(i=>i.decode()))
  await document.fonts.ready
 })
 await page.mouse.move(0,0)
 assert.equal(await page.getAttribute('[data-track="sakura"]','aria-pressed'),'true')
 await page.screenshot({path:'progress/track-vote.jpg',quality:92})
 await page.keyboard.press('Escape')
 await page.evaluate(()=>{document.documentElement.lang='en';data.players[0].lobbyReady=true;data.series=[{},{}];ballot.update(data,1)})
 await page.setViewportSize({width:390,height:844})
 await page.click('#nextVote')
 assert.equal(await page.textContent('#voteTitle'),'Next track')
 await page.evaluate(()=>document.querySelector('[data-track=rio]').click())
 assert.equal(await page.evaluate(()=>messages.length),1)
 await page.screenshot({path:'progress/track-vote-mobile.jpg',quality:90})
 await page.evaluate(()=>ballot.update({...data,phase:'loading'},1))
 assert.equal(await page.isVisible('#trackBallot'),false)
 assert.equal(await page.isVisible('#partyVote'),false)
 console.log('Ballot checks passed')
}finally{
 await browser?.close()
 await vite.close()
}
