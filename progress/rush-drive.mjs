import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
const track=process.argv[2]||'alpine'
const count=Number(process.argv[3]||1)
const showcase=process.argv.includes('--trackside')
const dir='.local/'+(showcase?'trackside-':'rush-')+track
mkdirSync(dir,{recursive:true})
const harness=`
import * as R from '/route.js'
globalThis.trackside=(i)=>{
 globalThis.hold=true
 $('launch').hidden=true
 const first=cargo.objects[0]
 const crowd=i<60,t=crowd?i/24:(i-60)/60
 const d=crowd?35+t*22:first.d-13+t*44
 if(i===0||i===60){cargo.reset();audience.reset();moments.reset()}
 driver.time=elapsed=4+(crowd?t:3+t)
 Object.assign(driver,{v:crowd?22:44,distance:d,x:crowd?-6:first.x,lift:0})
 if(i===10)audience.react(elapsed,1)
 for(const b of bots){b.d=d-80;b.x=3}
 render(1/24)
 const eye=R.roadPoint(crowd?69:first.d+8,crowd?-3:first.x-Math.sign(first.x)*9).p
 const target=R.roadPoint(crowd?61:first.d+2,crowd?-14:first.x).p
 camera.position.copy(eye);camera.position.y+=crowd?2.1:2.8
 target.y+=crowd?1.8:1.15
 camera.fov=55;camera.updateProjectionMatrix();camera.lookAt(target)
 animate(0,elapsed,d,camera,driver,1,audience.frame(elapsed,rank,d,length,true,false))
 renderer.render(scene,camera)
 for(const element of document.querySelectorAll('body>*:not(canvas):not(#raceMoments)'))element.style.display='none'
 for(const a of document.querySelector('#raceMoments').getAnimations({subtree:true})){
  a.pause();a.currentTime=Math.max(0,(i-75)*1000/24)
 }
 return [i,first.hit,landscape.getObjectsByProperty('name','Grandstand Fan').map(m=>m.count)]
}
globalThis.captureDrive=(frames)=>{
 globalThis.hold=true
 const input=new Set()
 controls=input
 for(let i=0;i<frames;i++){
  pilot.frame(driver,1/24,dt=>{
   const {distance:d,x,v,lateral}=driver
   const lane=R.forked(d)?(x>0?4.75:-4.75):R.dirt(d)?(x< -1.6?-4.5:2.6):0
   const error=R.drivingTurn(d+v*.18,x)*v*v*.285+(x-lane)*2.7+lateral*.35
   input.clear()
   input.add(v>brakeSpeed(d+9,x)?'s':'w')
   if(Math.abs(error)>1)input.add(error>0?'a':'d')
   if(elapsed>3.1&&elapsed<5.2)input.add('shift')
   if(elapsed>5.3&&elapsed<6.45){
    input.delete('a')
    input.add('d')
    if(elapsed<5.6)input.add(' ')
   }
   drive(dt)
  },()=>mode==='race')
  phase+=1/24
 }
 $('launch').hidden=true
 render(1/24)
 return [mode,driver.v,driver.distance,driver.driftPoints,driver.boost]
}
`
const server=await createServer({configFile:false,cacheDir:'.local/drive-cache',optimizeDeps:{exclude:['@kern/runtime'],entries:['index.html']},server:{host:'127.0.0.1',port:0,watch:null,hmr:false,fs:{deny:['.env','.env.*','*.{crt,pem,key}','**/.git/**','**/.local/**','**/*.sqlite*']}}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const page=await browser.newPage({viewport:{width:1024,height:576}})
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>console.log(e.stack))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 await page.route(/\/main\.js(?:\?.*)?$/,async route=>{
  const response=await route.fetch({timeout:120000})
  await route.fulfill({response,body:(await response.text()).replace('function frame(now){','function frame(now){if(globalThis.hold)return;')+'\n'+harness})
 })
 await page.goto(server.resolvedUrls.local[0]+'?track='+track+'&opponents=medium',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>globalThis.captureDrive)
 await page.locator('#start').click()
 await page.waitForFunction(()=>kernPilot.status().ticks>0)
 for(let i=0;i<count;i++){
  const stats=showcase?await page.evaluate(n=>trackside(n),i):await page.evaluate(n=>captureDrive(n),i?1:count===1?82:45)
  if(i%12===0)console.log(i,stats)
  await page.screenshot({path:count===1?'progress/rush-'+track+'.jpg':dir+'/'+String(i).padStart(4,'0')+'.jpg',quality:92})
 }
}finally{await browser?.close();await server.close()}
