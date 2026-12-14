import * as T from 'three'
import {point} from '../route.js'

// Keep the geothermal field free of isolated random basalt pillars.
export const reserve=(x,z)=>x>516&&x<737&&z> -316&&z< -146||
 x>39&&x<149&&z> -146&&z< -68||x>176&&x<303&&z>222&&z<268

const basalt=0x342538,iron=0x474156,alloy=0x868092,orange=0xe5541c
const stripe=0xffb226,glass=0x132442,signal=0x7afff4,red=0xb33928
export default function lava({put,scene,heightAt,clear}){
 const plumes=[]
 function pipe(a,b,w,tint){
  const [x,y,z]=a,[u,v,k]=b,h=Math.hypot(u-x,k-z)
  put(tint,(x+u)/2,(y+v)/2,(z+k)/2,w,Math.hypot(h,v-y)+.3,w,
   Math.atan2(z-k,u-x),'cylinder',-Math.atan2(h,v-y))
 }
 function site(x,z,y,w,l){
  const low=Math.min(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>heightAt(x+a*w*.5,z+b*l*.5))))-2
  const h=Math.max(1,y-low)
  put(basalt,x,y-h/2,z,w,h,l)
  put(iron,x,y,z,w+.45,.62,l+.45)
  for(const s of [-1,1])put(stripe,x+s*w/2,y-.49,z,.33,.41,l)
 }
 function turbine(x,z,y,w,l){
  put(iron,x,y+7,z,w,14,l)
  for(const s of [-1,1]){
   for(const a of [-1,1])put(orange,x+s*w*.49,y+7,z+a*l*.49,1,14,1)
   put(glass,x+s*w*.5,y+9,z,.15,4,l*.88)
   for(let j=0;j<7;j++)put(signal,x+s*(w*.5+.09),y+9,z+(j-3)*l*.12,.16,2,l*.084)
   put(glass,x,y+4,z+s*l*.5,w*.42,7,.2)
   put(stripe,x,y+7.7,z+s*l*.5,w*.48,.6,.44)
  }
  put(alloy,x,y+14.4,z,w+1,.8,l+1)
  for(const s of [-1,1]){
   put(basalt,x,y+15,z+s*l*.21,8,2,8,0,'cylinder')
   put(orange,x,y+16,z+s*l*.21,6,.55,6,0,'cylinder')
  }
 }
 function condenser(x,z,y,h){
  for(let i=0;i<10;i++){
   const w=12+19*(i/10-.68)**2
   put(i===7?orange:alloy,x,y+(i+.5)*h/10,z,w,h/10+.21,w,0,'cylinder')
  }
  put(iron,x,y+h,z,15,.8,15,0,'cylinder')
  put(glass,x,y+h+.43,z,12,.14,12,0,'cylinder')
  plumes.push([x,y+h,z])
 }
 // Turbine hall, condenser banks and pressure tanks share a stepped island.
 site(609,-233,5,131,112)
 site(637,-225,13,70,89)
 turbine(645,-214,13,28,44)
 turbine(571,-237,5,33,58)
 for(let i=0;i<3;i++){
  condenser(615,-251+i*26,13,35+5*i)
  const x=635+i*13
  put(orange,x,20,-254,10,14,10,0,'cylinder')
  for(const y of [16,24,27])put(alloy,x,y,-254,10.36,.62,10.36,0,'cylinder')
  pipe([x,27,-254],[x,27,-235],1.3,red)
 }
 for(const x of [558,583]){
  put(iron,x,33,-192,6,56,6,0,'cylinder')
  for(const y of [47,54,61])put(red,x,y,-192,6.35,3,6.35,0,'cylinder')
 }
 for(const s of [-1,1]){
  pipe([584,16,-235+s*3],[635,16,-235+s*3],2,orange)
  pipe([559,16,-192+s*2],[559,16,-211+s*2],1.8,alloy)
 }
 // Connect the lower route to the plant; no footings in the open summit lane.
 let prev
 for(let i=0;i<=24;i++){
  const d=912+6*i,{p,angle}=point(d,5.3)
  put(iron,p.x,p.y+7,p.z,13,.83,7.3,angle)
  const header=point(d,10.7).p
  if(i%2===0){
   const depth=p.y-heightAt(header.x,header.z)+2
   put(basalt,header.x,p.y+(7-depth)/2,header.z,1.3,depth+7,1.4,angle)
   put(orange,header.x,p.y+4,header.z,1.53,4.52,1.53,angle)
   put(i%4?alloy:stripe,p.x,p.y+6.27,p.z,12.3,.54,.88,angle)
   put(signal,p.x,p.y+5.94,p.z,5.6,.16,.51,angle)
  }
  const node=[header.x,p.y+8.1,header.z]
  if(prev)pipe(prev,node,1.61,orange)
  if([10,14,18].includes(i)){
   const stop=[663,node[1],node[2]]
   pipe(node,stop,2,orange)
   pipe(stop,[663,13,node[2]],2,alloy)
   for(let x=676;x<header.x-8;x+=16){
    const bottom=heightAt(x,node[2])-1
    put(iron,x,(bottom+node[1])/2,node[2],1.71,node[1]-bottom,1.71)
    put(stripe,x,node[1]-1.2,node[2],4,.44,4)
   }
  }
  prev=node
 }
 // Return line after the smelter, continuing the same pressure pipe around the cut.
 let feed
 for(let d=2156;d<2289;d+=8){
  const {p,angle}=point(d,-9.6)
  const node=[p.x,p.y+5.8,p.z]
  if(feed)pipe(feed,node,.94,orange)
  feed=node
  put(iron,p.x,p.y+2.35,p.z,.68,6.7,.68,angle)
  put(stripe,p.x,p.y+5.27,p.z,1.65,.32,1.3,angle)
 }
 for(const [x,z] of [[53,-107],[84,-106],[121,-109]]){
  if(!clear(x,z,20))continue
  site(x,z,5,29,39)
  if(x===84)turbine(x,z,5,21,32)
  else condenser(x,z,5,27)
 }
 for(let i=0;i<2;i++)pipe([53,10,-97-i*5],[121,10,-97-i*5],1.4,i?orange:alloy)
 // Drifting steam follows the absolute race clock, including pause and lap reset.
 const steam=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({
  color:0xffe6d5,transparent:true,opacity:.23,depthWrite:false
 }),plumes.length*7)
 steam.frustumCulled=false
 const dummy=new T.Object3D()
 scene.add(steam)
 return time=>{
  plumes.forEach(([x,y,z],i)=>{
   for(let j=0;j<7;j++){
    const a=(time*.19+i*.23+j/7)%1
    dummy.position.set(x+21*a*a,y+21*a,z+Math.sin(7*a+i)*3)
    const w=4.4*(1-a**6)
    dummy.scale.set(w*1.35,w,w)
    dummy.updateMatrix()
    steam.setMatrixAt(i*7+j,dummy.matrix)
   }
  })
  steam.instanceMatrix.needsUpdate=true
 }
}
