import {formaActor} from './sole-forma.js'
import {formaAssets} from './forma-assets.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {roadPoint} from './route.js'
import {names,ROCKET,STAR} from './action.js'
import {t} from './language.js'

function icon(name){
 const pivot=new T.Group()
 const lod=formaActor('specials',pivot,name)
 if(!lod)return null
 // Animation scales and rotates about the centre, Forma exports from the floor.
 lod.position.y=-lod.levels[0].object.geometry.boundingBox.max.y/2
 return pivot
}

function fallbackBox(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,180,256)
 gradient.addColorStop(0,'#1cf5ff')
 gradient.addColorStop(.52,'#5348ff')
 gradient.addColorStop(1,'#e51aaa')
 ctx.fillStyle=gradient
 ctx.fillRect(0,0,256,256)
 ctx.lineWidth=10;ctx.strokeStyle='#bdffff'
 ctx.beginPath()
 ctx.roundRect(10,10,236,236,20)
 ctx.stroke()
 ctx.fillStyle='#fff';ctx.font='900 215px Arial';ctx.textAlign='center'
 ctx.shadowBlur=10;ctx.shadowColor='#220276';ctx.shadowOffsetY=9
 ctx.fillText('?',128,207)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new RoundedBoxGeometry(2,2,2,3,.16),new T.MeshBasicMaterial({map}))
}
function templates(){
 const box=icon('Arcade Mystery Cube')??fallbackBox()
 const sphere=new T.SphereGeometry(1,24,16)
 const items=[0xff2694,0xff9d14,0x21eaff].map((color,i)=>{
  const asset=icon(['Arcade Paint Splash','Arcade Bounce Ball','Arcade Time Bubble'][i])
  if(asset)return asset
  const mesh=new T.Mesh(sphere,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.42,
   transparent:i===2,opacity:i===2?.35:1,depthWrite:i!==2}))
  if(i===0){
   for(let j=0;j<7;j++){
    const drop=new T.Mesh(sphere,mesh.material)
    drop.scale.set(.4,.62,.4)
    drop.position.set(Math.cos(j*.898),0,Math.sin(j*.898))
    mesh.add(drop)
   }
  }else{
   const ring=new T.Mesh(new T.TorusGeometry(1,i===1?.085:.025,8,40),new T.MeshBasicMaterial({color:0xffffff}))
   ring.rotation.x=Math.PI/2
   mesh.add(ring)
   const cross=ring.clone()
   cross.rotation.x=0
   mesh.add(cross)
  }
  return mesh
 })
 function fallbackStar(){
  const starPath=new T.Shape()
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=i%2?.61:1.25
   starPath[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  starPath.closePath()
  return new T.Mesh(new T.ExtrudeGeometry(starPath,{depth:.22,bevelThickness:.07,bevelSize:.06,bevelSegments:2}),
   new T.MeshStandardMaterial({color:0xffdf35,emissive:0xff9600,emissiveIntensity:.8}))
 }
 function fallbackRocket(){
  const rocket=new T.Group()
  const shell=new T.Mesh(sphere,new T.MeshStandardMaterial({color:0xb8faff,emissive:0x1675ce}))
  shell.scale.set(.58,1.3,.58)
  const window=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0x341784}))
  window.position.set(0,.35,.52)
  window.scale.set(.3,.3,.12)
  const plume=new T.Mesh(new T.ConeGeometry(.38,.95,12),new T.MeshBasicMaterial({color:0xff6935}))
  plume.rotation.z=Math.PI
  plume.position.y=-1.38
  rocket.add(shell,window,plume)
  for(const side of [-1,1]){
   const fin=new T.Mesh(new T.ConeGeometry(.35,1.13,4),new T.MeshBasicMaterial({color:0x7650ff}))
   fin.position.set(side*.55,-.56,0)
   fin.rotation.z=side*.39
   rocket.add(fin)
  }
  return rocket
 }
 const star=icon('Arcade Bonus Star')??fallbackStar()
 const rocket=icon('Arcade Comet Pickup')??fallbackRocket()
 items.push(rocket,star)
 const halo=document.createElement('canvas')
 halo.width=halo.height=128
 const h=halo.getContext('2d'),fade=h.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#fff');fade.addColorStop(.46,'#ffffff80');fade.addColorStop(1,'#ffffff00')
 h.fillStyle=fade;h.fillRect(0,0,128,128)
 const glowMap=new T.CanvasTexture(halo)
 const powers=[rocket,star].map((icon,i)=>{
  const aura=new T.Group()
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:i?0xffd24b:0x47caff,
   transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  glow.position.set(0,1.1,2.25)
  aura.add(glow)
  for(let n=0;n<6;n++){
   const spark=icon.clone()
   spark.scale.setScalar(i?.15:.12)
   if(!i)spark.rotation.x=-Math.PI/2
   aura.add(spark)
  }
  return aura
 })
 return {box,items,powers}
}

let cached,source
export function actionView(scene,race,meshes,button){
 const current=formaAssets('specials')
 if(!cached||source!==current){cached=templates();source=current}
 const assets=cached
 const group=new T.Group()
 scene.add(group)
 const boxes=race.boxes.map(b=>{
  const mesh=assets.box.clone(),pose=roadPoint(b.d,b.x)
  group.add(mesh)
  return {mesh,pose,b}
 })
 const held=new Map(),moving=new Map(),active=new Map()
 function draw(){
  const time=race.time
  for(const {mesh,pose,b} of boxes){
   mesh.visible=time>=b.ready
   mesh.position.copy(pose.p).addScaledVector(pose.up,1.42+.17*Math.sin(time*3+b.x))
   mesh.quaternion.copy(pose.q)
   mesh.rotateY(time*1.6)
  }
  race.cars.forEach((entry,i)=>{
   const power=entry.car.power
   if(power&&!entry.car.gone&&!entry.car.finish){
    if(!active.has(entry)){
     const aura=assets.powers[power.kind-ROCKET].clone()
     meshes[i].add(aura)
     active.set(entry,aura)
    }
    const [glow,...sparks]=active.get(entry).children
    glow.scale.setScalar(5+.45*Math.sin(time*(power.left<1?22:8)))
    sparks.forEach((spark,n)=>{
     const a=time*4+n*Math.PI/3
     if(power.kind===STAR){
      spark.position.set(Math.sin(a)*1.7,1.22+.58*Math.sin(a*2),Math.cos(a)*2.5)
      spark.rotation.y=a
     }else spark.position.set(n%2?1:-1,.55,2+(time*7+n*.5)%1.5)
    })
   }else if(active.has(entry)){
    active.get(entry).removeFromParent()
    active.delete(entry)
   }
   const kind=entry.kind
   if(kind==null||entry.car.gone||entry.car.finish){
    held.get(entry)?.removeFromParent()
    held.delete(entry)
    return
   }
   if(!held.has(entry)){
    const mesh=assets.items[kind].clone()
    mesh.scale.setScalar(kind===0?.23:.3)
    meshes[i].add(mesh)
    held.set(entry,mesh)
   }
   const mesh=held.get(entry)
   mesh.position.set(.56,.58+.055*Math.sin(time*5),2.95)
   mesh.rotation.y=kind>=ROCKET?.48*Math.sin(time*3):time*3
  })
  for(const [s,mesh] of moving)if(!race.shots.includes(s)){
   group.remove(mesh)
   moving.delete(s)
  }
  for(const s of race.shots){
   if(!moving.has(s)){
    const mesh=assets.items[s.kind].clone()
    group.add(mesh)
    moving.set(s,mesh)
   }
   const mesh=moving.get(s),pose=roadPoint(s.d,s.x)
   mesh.position.copy(pose.p).addScaledVector(pose.up,s.height)
   mesh.quaternion.copy(pose.q)
   mesh.rotateY(time*4)
   mesh.scale.setScalar(s.age<.48?.72:s.radius)
   if(!s.kind&&s.age>=.48)mesh.scale.y=.12
  }
  const power=race.cars[0].car.power,kind=power?.kind??race.cars[0].kind
  button.hidden=kind==null
  if(kind!=null){
   const hint=power?(kind===ROCKET?Math.ceil(power.left*100)+' m':power.left.toFixed(1)+' s'):
    t(kind>=ROCKET?'Klick zum Aktivieren':'Linksklick vor · Rechtsklick zurück')
   const label=t(names[kind])+'  ·  '+hint
   if(button.textContent!==label)button.textContent=label
  }
 }
 return {draw,clear(){
  for(const mesh of held.values())mesh.removeFromParent()
  for(const mesh of active.values())mesh.removeFromParent()
  scene.remove(group)
  button.hidden=true
 }}
}
