import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='progress/props/'+process.argv[2]
mkdirSync(dir,{recursive:true})
const quality='medium'
const harness=`
globalThis.checkActor=()=>{
 const id=course.id,name=id==='port'?'Port Pilot Launch':'Rio Blue Gold Macaw'
 const m=landscape.getObjectByName(name)
 if(!m)throw Error('Missing '+name)
 scene.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(m),p=bounds.getCenter(new T.Vector3())
 const span=bounds.getSize(new T.Vector3()).length()
 const axis=new T.Vector3(.82,.48,1).normalize().applyQuaternion(m.getWorldQuaternion(new T.Quaternion()))
 camera.position.copy(p).addScaledVector(axis,span*1.35)
 camera.fov=47;camera.updateProjectionMatrix();camera.lookAt(p)
 renderer.render(scene,camera)
 return {name,revision:formaAssets(id)[name].revision,position:p.toArray(),span,visible:m.visible,calls:renderer.info.render.calls,error:renderer.getContext().getError()}
}
globalThis.checkRoute=()=>{
 const id=course.id,pack=formaAssets(id),seen=new Set(),frustum=new T.Frustum(),matrix=new T.Matrix4()
 const candidates=[]
 landscape.traverse(m=>{if(m.name&&pack[m.name]&&(m.isInstancedMesh||m.isLOD))candidates.push(m)})
 const frames=[]
 for(let d=0;d<length;d+=38){
  const pos=roadPoint(d,0).p,aim=roadPoint(d+23,0).p
  camera.position.copy(pos);camera.position.y+=3;aim.y+=1.75
  camera.lookAt(aim);camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  driver.distance=d
  animate(0,5,d,camera,driver,1)
  for(const m of candidates){
   if(!m.visible||seen.has(m.name))continue
   if(m.isInstancedMesh&&m.count)seen.add(m.name)
   if(m.isLOD){
    m.updateWorldMatrix(true,true)
    if(m.children.some(c=>c.isMesh&&frustum.intersectsObject(c)))seen.add(m.name)
   }
  }
  if(frames.length<3&&d>=length*(frames.length+1)/4){
   renderer.render(scene,camera)
   frames.push({d,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
  }
 }
 return {id,frames,loaded:Object.fromEntries(Object.entries(pack).map(([k,v])=>[k,v.revision])),seen:[...seen].sort(),error:renderer.getContext().getError()}
}
globalThis.checkCourse=async(id,quality,distance)=>{
 globalThis.hold=true
 const next=courses.find(c=>c.id===id)
 if(course!==next)loadCourse(next)
 await prepareCourse(id)
 if(!formaAssets(id))throw Error('Missing package '+id)
 prefs.graphics=quality
 buildWorld()
 setupOpponents()
 startRace()
 mode='race'
 $('launch').hidden=true
 renderer.setPixelRatio(1)
 renderer.setSize(960,540,false)
 elapsed=5
 Object.assign(driver,{time:5,v:32,distance,x:0})
 visuals.adapt(1)
 for(let k=0;k<4;k++)render(1/60)
 const gl=renderer.getContext()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 const visible=[]
 landscape.traverse(m=>{if(m.isInstancedMesh&&m.visible&&m.count&&m.name&&formaAssets(id)[m.name])visible.push(m.name+"@"+formaAssets(id)[m.name].revision)})
 return {id:course.id,distance,quality,mode,models:[...new Set(visible)],triangles:renderer.info.render.triangles,error:gl.getError()}
}
`
const server=await createServer({configFile:false,cacheDir:'.local/prop-check-cache',optimizeDeps:{exclude:['@kern/runtime'],entries:['index.html']},server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.KERN_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const tracks=process.argv.slice(3),track=tracks[0]
 {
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
 await page.waitForFunction(()=>globalThis.checkCourse)
 await page.locator('#start').click()
 await page.waitForFunction(()=>kernPilot.status().ticks>0)

 for(const id of tracks){
  const distance=Number(process.env.APEX_DISTANCE||56)
  const result=await page.evaluate(([id,d])=>checkCourse(id,'medium',d),[id,distance])
  if(result.error||result.id!==id||result.mode!=='race'||errors.length)throw Error(JSON.stringify({result,errors}))
  console.log(id,result.models.length,result.triangles)
  if(process.argv[2]==='actors'){
   const info=await page.evaluate(()=>checkActor())
   if(!info.visible||!info.span||info.error||errors.length)throw Error(JSON.stringify({info,errors}))
   console.log(info)
   writeFileSync(dir+'/'+id+'.json',JSON.stringify(info))
  }
  const dest=dir+'/'+id
  if(process.argv[2]!=='actors')writeFileSync(dest+'.json',JSON.stringify(result))
  await page.screenshot({path:dest+'.jpg',quality:94})
  if(process.argv[2]==='after'){
   const route=await page.evaluate(()=>checkRoute())
   if(route.error||errors.length)throw Error(JSON.stringify({id,errors,error:route.error}))
   writeFileSync(dest+'-route.json',JSON.stringify(route))
   console.log(id,route.seen.length,'of',Object.keys(route.loaded).length)
  }
 }
 await page.close()
 }
}finally{await browser?.close();await server.close()}
