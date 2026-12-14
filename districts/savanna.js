import * as T from 'three'
import {point} from '../route.js'
import {roadSkin} from '../road-geometry.js'

const clay=0x9d5031,sand=0xdfa454,reed=0x908629,wood=0x60372a,cream=0xffdb94,shade=0x402f2c
const camps=[[794,-66],[907,7],[524,-338],[178,-483],[103,126],[500,288],[489,416],[824,304]]
export function reserve(x,z){
 return camps.some(([u,v])=>(x-u)**2+(z-v)**2<43**2)
}

export default function savanna({scene,put,clear,heightAt}){
 // Low granite outcrops frame the plains. Leave the long views between them open.
 for(const [x,z,r] of [[1090,-205,88],[889,-548,59],[442,-515,72],[268,-177,66],
  [-140,-453,71],[198,11,45],[230,522,76],[643,527,65],[1100,211,95],[648,-9,73]]){
  for(let i=0;i<8;i++){
   const a=i*2.4,u=x+r*.63*Math.cos(a),v=z+r*.44*Math.sin(a)
   const w=r*(.66+.2*Math.cos(i)),h=w*(.6+.32*Math.sin(i))
   if(!clear(u,v,w*.66))continue
   const y=heightAt(u,v)
   put(clay,u,y-3,v,w,h+12,w*1.1,a,'tree')
   put(i%2?0xb16034:0xb97844,u,y+h*.32,v,w*.72,h*.45,w*.72,a,'tree')
  }
 }

 // Raised lodges and viewing decks sit above the same slope as the approach.
 function lookout(x,z,h){
  if(!clear(x,z,6))return
  const y=heightAt(x,z)+h
  for(const s of [-1,1])for(const a of [-1,1]){
   const u=x+3*s,v=z+3*a,b=heightAt(u,v)-1
   put(wood,u,(b+y+3)/2,v,.44,y+3-b,.44)
  }
  put(wood,x,y,z,8,.55,8)
  for(const s of [-1,1]){
   put(sand,x+s*3.67,y+1,z,.23,1.35,7.5)
   put(sand,x,y+1,z+s*3.67,7.5,1.35,.23)
  }
  put(wood,x,y+3.26,z,9,.33,9)
  put(sand,x,y+5.23,z,10.6,4,10.6,0,'roof')
 }
 for(const [j,[cx,cz]] of camps.entries()){
  lookout(cx,cz,10+j%3*3)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+j,r=i%2?31:21
   const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
   if(!clear(x,z,9))continue
   const y=heightAt(x,z)+1.4
   put(wood,x,y-3,z,12,6,12,0,'cylinder')
   put(i%2?clay:cream,x,y+2,z,10,4,10,0,'cylinder')
   put(wood,x,y+3.64,z,10.2,.35,10.2,0,'cylinder')
   put(i%3?sand:0xb58036,x,y+6,z,14,4.7,14,0,'cone')
   for(let k=0;k<6;k++){
    const b=a+k*Math.PI/3
    put(shade,x-4.95*Math.cos(b),y+(k?2.36:1.55),z-4.95*Math.sin(b),.26,k?1.14:3.1,1.52,-b)
   }
  }
 }

 // The valley route crosses a shallow backwater. The ridge remains dry.
 roadSkin(scene,1208,1274,.23,10,.064,0x538580)
 roadSkin(scene,1214,1268,10,16,.059,0x498581)
 for(let i=0;i<60;i++){
  const d=1213+i*.89
  const {p,angle}=point(d,i%2?10.4:12.3)
  put(i%2?reed:0xb69b28,p.x,p.y+.54,p.z,.47,1.4+i%4*.31,.58,angle,'cone',.27*Math.cos(i))
 }
 for(const x of [1,8.5])roadSkin(scene,1208,1274,x,x+.18,.09,cream)
 for(let i=0;i<34;i++){
  const d=1210+i*1.76,x=1.6+Math.sin(i*7)*2.6+2.55
  const {p,angle}=point(d,x+.74)
  put(0x94cabb,p.x,p.y+.085,p.z,1.48,.01,.13,angle)
 }
 // A reed canopy covers the narrower track. The adjacent herd keeps a clear rail.
 for(let d=2676;d<2732;d+=4){
  const {p,angle}=point(d,-5.5)
  put(sand,p.x,p.y+6.6,p.z,9,.43,5.1,angle)
  if(d%8!==4)continue
  for(const x of [-9.74,-1.62]){
   const foot=point(d,x).p
   put(wood,foot.x,foot.y+2.7,foot.z,.28,7.9,.28,angle)
  }
  put(wood,p.x,p.y+6.15,p.z,8.83,.48,.41,angle)
 }
 // Emergent islands interrupt the broad water below the checkpoint plateau.
 const level=-2.05
 for(const [x,z,r] of [[-198,-236,37],[-229,-134,49],[-181,-27,34],[-96,55,26],[-23,102,18]]){
  put(0xac7339,x,level-9.4,z,r*2,20,r*1.35,0,'cylinder')
  put(sand,x,level+.89,z,r*1.84,.62,r*1.21,0,'cylinder')
  put(0x92963b,x,level+1.54,z,r*1.62,.75,r*1.09,0,'cylinder')
  for(let i=0;i<5;i++){
   const u=x+Math.sin(i*3)*r*.58,v=z+Math.cos(i*3)*r*.33
   put(wood,u,level+5.57,v,.83,7.88,.81)
   put(i%2?reed:0x5e782e,u,level+9.5,v,12,4,11,i,'tree')
  }
 }
 // Hippopotamuses surface and dip under the water between the islands.
 const pool=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshLambertMaterial({flatShading:true}),20)
 pool.frustumCulled=false
 scene.add(pool)
 const obj=new T.Object3D()
 function body(i,x,y,z,w,h,l,color){
  obj.position.set(x,y,z);obj.scale.set(w,h,l);obj.updateMatrix()
  pool.setMatrixAt(i,obj.matrix)
  if(!initialized)pool.setColorAt(i,new T.Color(color))
 }
 let initialized=false
 return time=>{
  for(let i=0;i<5;i++){
   const x=-13-3.8*i,z=52+i*5+Math.cos(time*.44+i)*2
   const y=level-.38+.74*Math.sin(time*.85+i*2)
   body(i*4,x,y,z,1.54,1.53,2.77,0x755957)
   body(i*4+1,x,y+.51,z-2.46,1.28,.92,1.47,0x92675f)
   for(const a of [-1,1])body(i*4+(a<0?2:3),x+.77*a,y+1.32,z-2.47,.24,.21,.23,shade)
  }
  initialized=true
  pool.instanceMatrix.needsUpdate=true
 }
}
