import * as T from 'three'
import {point} from '../route.js'
import {formaActor,formaInstances} from '../sole-forma.js'

const {sin,cos,PI}=Math,sea=-2.05
// The eastern turn emerges beyond the club wall, in front of the dolphin pod.
function courseX(u){return 605+80*cos(u)}
function courseZ(u){return 104+17*cos(u)+9*sin(u)}
function heading(u){return Math.atan2(80*sin(u),17*sin(u)-9*cos(u))}


function jetSki(color){
 const boat=new T.Group()
 boat.name='Coast Jet Ski Racer'
 const hull=formaActor('coast2',boat,'Coast Jet Ski',0,-.47,0,PI,1.83,1.32,1.87)
 if(hull){
  const rider=formaActor('coast2',boat,'Coast Jet Rider',0,.55,-.21)
  for(const {object} of rider?.levels??[])object.material.color.setHex(color)
 }
 return boat
}

export default function coastNature({scene,heightAt,clear,place}){
 // Flowering agaves and pink bougainvillea along the inland bends.
 for(const d of [555,594,643,690,1180,1210,1255,1290,1325,1360,2660,2692,2769,2780,2820,2860,2900,2940,2980,3020]){
  const {p}=point(d,-19)
  for(let k=0;k<4;k++){
   const x=p.x+cos(d+k)*3.3,z=p.z+sin(d+k)*3.3,y=heightAt(x,z)
   if(!clear(x,z,2.6)||y<sea+.5||Math.abs(y-p.y)>4)continue
   if(!k)place('Coast Agave',x,y-.4,z,d)
   else place('Coast Bougainvillea '+(k===2?'Apricot':'Rosa'),x,y-.52,z,d)
  }
 }

 const prototype=new T.Group()
 const dolphin=formaActor('coast2',prototype,'Coast Dolphin',0,-.56,.0944)
 const pods=[[110,-270,-.85],[655,136,.35]].map(([x,z,a])=>{
  const group=new T.Group()
  group.name='Coast Dolphin Pod'
  group.position.set(x,sea,z);group.rotation.y=-a
  if(dolphin)for(let i=0;i<3;i++)group.add(prototype.clone())
  scene.add(group)
  return group
 })
 const racers=[0xff3769,0xffbb29].map(color=>{
  const boat=jetSki(color)
  scene.add(boat)
  return boat
 })

 const foam=formaInstances('coast2',scene,'Coast Sea Spray',2*42+6*12)?.[0]
 const tmp=new T.Object3D()
 function drop(x,y,z,size,length=size,yaw=0){
  if(!foam)return
  tmp.position.set(x,y-.26*size,z);tmp.scale.set(size,size*.61,length);tmp.rotation.y=yaw
  tmp.updateMatrix();foam.setMatrixAt(foam.count++,tmp.matrix)
 }
 function update(t,d){
  if(foam)foam.count=0
  for(const [j,group] of pods.entries()){
   group.visible=Math.abs(d-(j?2140:294))<302
   if(!group.visible)continue
   for(const [i,body] of group.children.entries()){
    // Two alternating leaps per circuit. Turn underwater beyond the landing.
    const u=t*.81-i*.69+j,phase=((u%PI)+PI)%PI
    const h=6.9-i*.53,x=-30*cos(u),z=5*sin(u)+4*i-4
    body.position.set(x,h*sin(phase)-2.4,z)
    body.visible=body.position.y> -2.1
    body.rotation.set(Math.atan2(h*cos(phase),Math.hypot(30*sin(u),5*cos(u))),Math.atan2(-30*sin(u),-5*cos(u)),.16*sin(u),'YXZ')
    const splashing=Math.abs(body.position.y)<2.25
    if(!splashing)continue
    tmp.position.set(x,0,z).applyQuaternion(group.quaternion).add(group.position)
    const px=tmp.position.x,pz=tmp.position.z
    for(let n=0;n<12;n++){
     const f=(t*1.7+n*.618)%1
     drop(px+cos(n*2.4)*f*2.2,sea+f*(1-f)*(5+n%4),pz+sin(n*2.4)*f*2.2,.56*(1-f))
    }
   }
  }
  for(const [i,boat] of racers.entries()){
   boat.visible=Math.abs(d-1980)<345
   const u=t*.33+i*1.17
   boat.position.set(courseX(u),sea+.16*sin(t*7+i),courseZ(u))
   if(!boat.visible||!boat.children.length)continue
   boat.rotation.set(.053*sin(t*7+i),heading(u),.31*cos(u)**4,'YXZ')
   for(let n=0;n<21;n++){
    // Evaluate the past trajectory so foam follows the turn.
    const f=(n+t*13%1)/21,v=u-.62*f-.076
    const a=heading(v)
    for(const s of [-1,1]){
     const w=s*(.4+3.1*f)
     drop(courseX(v)+cos(a)*w,sea+.13+sin(n*7+t*11)**2*(1-f)**4*1.7,
      courseZ(v)-sin(a)*w,1.14*(1-f),3.7*(1-f)+.55,a)
    }
   }
  }
  if(!foam)return
  foam.visible=foam.count>0
  if(foam.visible)foam.instanceMatrix.needsUpdate=true
 }
 update(0,0)
 return update
}

