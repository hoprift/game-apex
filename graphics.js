import {raceEnvironment} from './race-environment.js'
import * as T from 'three'
import {graphicsProfile,shadowClock,detailScale} from '@kern/runtime'

// Glossy surfaces reflect the course sky and a bright horizon, without six scene renders.
function skyProbe(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=128
 const ctx=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 map.mapping=T.EquirectangularReflectionMapping
 map.colorSpace=T.SRGBColorSpace
 return {map,paint(color){
  const gradient=ctx.createLinearGradient(0,0,0,128)
  for(const [p,c] of [[0,'#102038'],[.46,'#34314b'],[.51,'#ffffff'],[.61,color.getStyle()],[1,'#335891']])gradient.addColorStop(p,c)
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,128)
  map.needsUpdate=true
 }}
}

// Separate thresholds prevent shader churn around a single scale boundary.
export function shadowBudget(enabled,scale){
 return enabled?scale>=.75:scale>=.95
}

export function raceGraphics(renderer,scene,camera,sun,player,ambient){
 const environment=raceEnvironment(sun,ambient)
 const probe=skyProbe(),seen=new WeakMap()
 const rim=new T.PointLight(0xff7540,0,7)
 scene.add(rim,sun.target)
 renderer.shadowMap.type=T.PCFShadowMap
 const refresh=shadowClock()
 const shadow=sun.shadow
 shadow.autoUpdate=false
 const lastFocus=new T.Vector3()
 Object.assign(shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.1,far:100})
 shadow.camera.updateProjectionMatrix()
 shadow.normalBias=.035
 shadow.bias=-.0003
 let profile,terrain,baseFog,asphalt=[]
 const offset=new T.Vector3()
 function configure(name,landscape){
  const style=environment.apply(landscape.userData.course,name,landscape)
  const radius=name==='medium'?19:style.shadowRange||19
  Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:110+radius})
  shadow.camera.updateProjectionMatrix()
  const q=graphicsProfile(name)
  if(terrain!==landscape){
   for(const {lit,base} of asphalt){
    lit.dispose()
    base.dispose()
   }
   terrain=landscape
   baseFog=scene.fog.density
   probe.paint(scene.fog.color)
   offset.copy(sun.position).normalize()
   asphalt=[]
   landscape.traverse(m=>{
    if(m.userData.asphalt){
     const base=m.material
     const lit=new T.MeshPhongMaterial({map:base.map,side:T.DoubleSide,shininess:50,specular:0x11131b})
     m.userData.roadFinish?.(lit)
     environment.surface(lit)
     asphalt.push({m,base,lit})
    }
    if(m.userData.detail)m.castShadow=true
   })
  }
  offset.setLength(Math.max(44,radius+11))
  delete terrain.userData.wet
  profile=q
  scene.fog.density=baseFog*style.haze
  camera.userData.detail=q.detail
  const size=Math.min(style.shadowSize,3072,renderer.capabilities.maxTextureSize)
  if(size!==shadow.mapSize.x){
   shadow.dispose();shadow.map=null
   shadow.mapSize.setScalar(size||512)
  }
  applyShadows(!!size)
 }
 function applyShadows(enabled){
  renderer.shadowMap.enabled=sun.castShadow=enabled
  shadow.needsUpdate=enabled
  for(const {m,base,lit} of asphalt)m.material=enabled?lit:base
 }
 function adapt(scale){
  if(profile)camera.userData.detail=profile.detail*detailScale(scale)
  if(profile!==graphicsProfile('medium'))return
  const next=shadowBudget(sun.castShadow,scale)
  if(next!==sun.castShadow)applyShadows(next)
 }
 const clip=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere(),hidden=[]
 function restore(){
  for(const mesh of hidden)mesh.visible=true
  hidden.length=0
 }
 function vehicle(root){
  if(!root.visible)return
  const model=root.children.find(c=>c.userData.customize)
  if(!model||seen.get(model)===profile)return
  seen.set(model,profile)
  model.traverse(o=>{
   if(!o.isMesh||o.material?.transparent)return
   o.castShadow=true
   const mat=o.material
   if(!mat?.userData?.bodyPaint)return
   mat.envMap=profile.reflection?probe.map:null
   mat.userData.gloss=profile.reflection
   mat.combine=T.MixOperation
   mat.reflectivity=profile.reflection*(root.userData.options?.finish==='matte'?.05:.28)
   mat.needsUpdate=true
  })
 }
 function update(dt,driver,bots,wet,braking=false,focus=player.position){
  if(!profile)return
  environment.tick(driver.time??0)
  vehicle(player)
  if(!sun.castShadow&&bots.length){
   camera.updateMatrixWorld()
   clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  }
  for(const b of bots){
   const mesh=b.mesh
   if(!mesh.visible)continue
   // Leave off-camera shadow casters and all simulation state alone.
   bounds.center.copy(mesh.position)
   bounds.radius=12
   if(!sun.castShadow&&!clip.intersectsSphere(bounds)){hidden.push(mesh);mesh.visible=false}
   else vehicle(mesh)
  }
  const delta=lastFocus.distanceToSquared(focus)
  // Only jumps over four metres bypass the clock. Normal travel can exceed 20 cm per frame.
  if(sun.castShadow&&refresh(dt,delta>.0001||bots.length>0||driver.air,delta>16)){
   shadow.needsUpdate=true
   lastFocus.copy(focus)
  }
  sun.target.position.copy(focus)
  sun.position.copy(focus).add(offset)
  rim.position.set(0,.82,-2.5).applyQuaternion(player.quaternion).add(focus)
  rim.intensity=profile.flash*(driver.boost?7:braking?2:0)
  rim.color.setHex(driver.boost?0x43baff:0xff4123)
  if(terrain.userData.wet===wet)return
  terrain.userData.wet=wet
  for(const {lit} of asphalt){
   lit.specular.setHex(wet?0x606978:0x11131b)
   lit.shininess=wet?75:15
   lit.reflectivity=wet?profile.reflection*.55:0
   if(!!lit.envMap!==!!(wet&&profile.reflection)){
    lit.envMap=wet&&profile.reflection?probe.map:null
    lit.combine=T.MixOperation
    lit.needsUpdate=true
   }
  }
 }
 return {configure,adapt,update,restore,direct:environment.direct,get style(){return environment.profile}}
}
