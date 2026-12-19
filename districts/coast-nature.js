import * as formaMotion from '../forma-motion/coast-nature.js'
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
 function update(t,d){return formaMotion.animate(t,d,{foam,pods,PI,cos,sin,tmp,drop,sea,racers,courseX,courseZ,heading})}
 update(0,0)
 return update
}

