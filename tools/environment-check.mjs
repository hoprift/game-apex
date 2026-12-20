import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='progress/environment/'+process.argv[2]
mkdirSync(dir,{recursive:true})
const quality=['low','high','ultra'].includes(process.argv[2])?process.argv[2]:'medium'
const harness=`
globalThis.checkCourse=async(id,quality)=>{
 globalThis.hold=true
 const next=courses.find(c=>c.id===id)
 loadCourse(next)
 await prepareCourse(id)
 if(!formaAssets(id))throw Error('Missing package '+id)
 prefs.graphics=quality
 buildWorld()
 setupOpponents()
 startRace()
 mode='race'
 $('launch').hidden=true
 renderer.setPixelRatio(1)
 renderer.setSize(640,360,false)
 elapsed=5
 Object.assign(driver,{time:5,v:32,distance:56,x:0})
 render(1/60)
 const gl=renderer.getContext()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 const visible=[]
 landscape.traverse(m=>{if(m.isInstancedMesh&&m.visible&&m.count&&m.name&&formaAssets(id)[m.name])visible.push(m.name)})
 return {id:course.id,quality,mode,models:[...new Set(visible)],triangles:renderer.info.render.triangles,error:gl.getError()}
}
globalThis.sample=()=>{
 globalThis.hold=true
 $('launch').hidden=true
 Object.assign(driver,{time:5,v:32,distance:56,x:0})
 elapsed=5
 renderer.setPixelRatio(1)
 renderer.setSize(960,540,false)
 if(prefs.graphics!=='${quality}'){prefs.graphics='${quality}';visuals.configure(prefs.graphics,landscape)}
 visuals.adapt(1)
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 const times=[]
 for(let i=0;i<15;i++){
  const start=performance.now()
  render(1/60)
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  if(i>=4)times.push(performance.now()-start)
 }
 return {id:course.id,mode,quality:prefs.graphics,times,median:times.slice().sort((a,b)=>a-b)[5],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,models:[...new Set(landscape.children.filter(m=>m.isInstancedMesh&&m.count).map(m=>m.name))]}
}
`
const server=await createServer({configFile:false,cacheDir:'.local/environment-cache',optimizeDeps:{exclude:['@kern/runtime'],entries:['index.html']},server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 for(const track of process.argv.slice(3)){
 const errors=[]
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))})
 await page.route(/\/main\.js(?:\?.*)?$/,async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('function frame(now){','function frame(now){if(globalThis.hold)return;')+'\n'+harness})
 })
 await page.goto(server.resolvedUrls.local[0]+'?track='+track+'&opponents=medium',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>globalThis.sample)
 await page.locator('#start').click()
 await page.waitForFunction(()=>kernPilot.status().ticks>0)
 if(process.argv[2]==='smoke'){
  const ids=JSON.parse((await import('node:fs')).readFileSync('tracks.json','utf8'))
  for(const id of Object.keys(ids)){
   const result=await page.evaluate(id=>checkCourse(id,id==='port'?'ultra':'low'),id)
   if(result.error||result.id!==id||result.mode!=='race'||errors.length)throw Error(JSON.stringify({result,errors}))
   console.log(id,result.models.length,result.triangles)
   writeFileSync(dir+'/'+id+'.json',JSON.stringify(result))
  }
  await page.close()
  break
 }
 const stats=await page.evaluate(()=>sample())
 if(errors.length||stats.id!==track||stats.mode!=='race')throw Error(JSON.stringify({track,errors,id:stats.id,mode:stats.mode}))
 console.log(track,stats.id,stats.median,stats.mode)
 writeFileSync(dir+'/'+track+'.json',JSON.stringify(stats))
 await page.screenshot({path:dir+'/'+track+'.jpg',quality:94})
 await page.close()
 }
}finally{await browser?.close();await server.close()}
