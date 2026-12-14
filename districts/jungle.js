import * as T from 'three'
import {length,point,roadPoint} from '../route.js'

const gold=0xffc549,stone=0x635846,carving=0xb18b58,wood=0x71391d,bamboo=0xb09139,moss=0x427134
const flanks=[-1,1],leaves=[0x14704e,0x297445,0x448832,0x609627,0x13573b]
export default function jungle({scene,put,heightAt,clear}){
 let seed=93413
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const moves=[]
 const frame=({p,angle},y=p.y)=>(c,x,h,z,w,b,l,shape,tilt)=>{
  const u=Math.cos(angle),v=Math.sin(angle)
  put(c,p.x+u*x+v*z,y+h,p.z-v*x+u*z,w,b,l,angle,shape,tilt)
 }
 // Clumps of layered canopy, hanging lianas and heliconias below the crowns.
 for(let i=0;i<2150;i++){
  const d=rand()*length,s=i%2?1:-1,r=15+rand()**1.5*175
  if(d>720&&d<1110&&s<0&&r<50||d>1440&&d<1830&&r<48||d>65&&d<225&&s>0&&r<30)continue
  const {p}=point(d,s*r)
  if(p.x< -300||p.z< -680||p.z>680||!clear(p.x,p.z,14))continue
  const y=heightAt(p.x,p.z),h=10+rand()*22,w=8+rand()*13
  const a=rand()*6.28
  put(0x503221,p.x,y+h*.32,p.z,h*.069,h*1.23,h*.069,a)
  put(leaves[i%5],p.x,y+h*.89,p.z,w,w*.69,w,a,'tree')
  if(r>86)continue
  put(leaves[(i+2)%5],p.x-3,y+h,p.z,w*.76,w*.47,w*.68,a,'tree')
  put(0x123f32,p.x+3,y+h*.7,p.z,w*.68,w*.59,w*.6,a,'tree')
  if(r<42){
   for(let j=0;j<3;j++){
    const b=2+rand()*h*.46
    put(0x467425,p.x+j,y+h*.79-b/2,p.z+2,.2,b,.2,a)
    put(leaves[j],p.x,y+1,p.z,2,6,2,a+j*2,'tree',.97)
   }
   if(i%4===0)put(0xff5523,p.x+.45,y+2,p.z,.8,2,.8,a,'cone',-.5)
  }
 }
 // Karst spires beyond the valley, rooted in the terrain.
 for(let i=0;i<71;i++){
  const {p}=point(i*length/71,(i%2?1:-1)*(116+rand()*90))
  if(!clear(p.x,p.z,37)||p.x< -300||p.z< -680||p.z>680)continue
  const y=heightAt(p.x,p.z),h=40+rand()*100
  put(0x475a4a,p.x,y+h*.34,p.z,56,h*1.7,57,i,'tree')
  put(0x81915d,p.x,y+h*.79,p.z,39,h*.84,34,i,'tree')
  put(moss,p.x,y+h*1.1,p.z,34,h*.32,35,i,'tree')
 }
 // Canal behind a laterite quay. The bank retains the water through the bend.
 for(let d=742;d<=1090;d+=2){
  const f=frame(point(d),0)
  f(0x21a89a,-27,.37,0,31,.6,3.8)
  for(const x of [-11.2,-42.7])f(stone,x,-1,0,1.3,4,3.9)
  if(d%4===0)f(0x94efcc,-13-rand()*10,.684,0,.17,.025,1+rand()*3)
 }
 for(const d of [742,1090])frame(point(d),0)(stone,-27,-1,0,32,4,2)
 const cloth=[0xf65a29,0xffcf48,0xce235d,0x15989a]
 for(let i=0;i<21;i++){
  const f=frame(point(755+i*16,-31),.69)
  f(wood,0,.15,0,8,.6,13)
  for(const s of flanks)for(const t of flanks)f(bamboo,3*s,1.6,5*t,.28,4.7,.28)
  f(cloth[i%4],0,4.8,0,10,2.1,14,'roof')
  f(wood,2.7,.92,0,1.8,1,10)
  for(let j=0;j<7;j++)f(j%2?gold:0xa8cf45,2.7,1.65,j*1.36-4,1.4,.95,1.25,'tree')
  for(const s of flanks)f(0xfff0a2,4,3.25,s*4,.95,1.55,.95,'tree')
 }
 // One moving instance batch for canoes, vendors and the elephant family.
 const parts=[]
 function actor(){
  const g=new T.Group()
  function part(c,x,y,z,w,h,b){
   const o=new T.Object3D()
   o.scale.set(w,h,b);o.position.set(x,y,z);g.add(o)
   parts.push([o,c]);return o
  }
  return {g,part}
 }
 for(let i=0;i<8;i++){
  const {g,part}=actor()
  part(wood,0,.09,0,2.4,.68,9)
  for(const s of flanks){
   part(0xf6a844,s*1.14,.42,0,.22,.46,9)
   part(wood,0,.52,s*4.85,1.65,.57,1.7).rotation.x=-s*.48
  }
  part(cloth[i%4],0,1.16,-2,1.16,1.65,.8)
  part(0xb7673f,0,2.08,-2,.78,.76,.8)
  part(0xffcf75,0,2.56,-2,1.8,.22,1.8)
  part(0xffcf75,0,2.81,-2,.97,.4,.97)
  part(0x99cc32,0,.85,1.7,1.93,.84,3.9)
  moves.push(t=>{
   const phase=i*Math.PI/4+t*.047
   const {p,angle}=point(917+152*Math.sin(phase),-19+3.8*Math.cos(phase))
   g.position.set(p.x,.69+.13*Math.sin(t*2+i),p.z)
   g.rotation.set(.035*Math.cos(t+i),angle+Math.atan2(3.8*Math.sin(phase),152*Math.cos(phase)),.035*Math.sin(t+i))
   g.updateMatrixWorld()
  })
 }
 // Lashings and paired bamboo trestles follow both edges of the actual deck.
 for(let d=920;d<1220;d+=10){
  for(const side of flanks){
   const pose=roadPoint(d,4.75+side*4.64,true),f=frame(pose)
   const h=Math.max(2,pose.p.y-heightAt(pose.p.x,pose.p.z)+2)
   for(let j=-1;j<2;j++)f(j?bamboo:0x96a241,side*.35,2-h/2,j*.43,.42,h+4,.42,'cylinder')
   for(const y of [0,2.2,3.7])f(wood,side*.35,y,0,.62,.31,1.48)
   if(d%40===0)f(gold,side*.35,4.36,0,1,1.5,1,'tree')
  }
 }
 // Terraced sanctuaries and giant guardian masks.
 function tower(f,k){
  f(stone,0,-6,0,18,18,18)
  for(let j=0;j<6;j++){
   const w=17-j*2
   f(j%2?carving:stone,0,3+j*3,0,w,3.7,w)
   f(j%2?moss:gold,0,4.45+j*3,0,w+.55,.46,w+.55)
  }
  f(gold,0,25,0,6,11,6,'cone')
  if(k%2===0)for(const s of flanks){
   f(carving,0,10,7*s,9,10,3,'tree')
   for(const a of flanks)f(0x261e10,a*1.88,11,s*8.15,2,.49,.8)
   f(gold,0,12.7,s*8.21,1,1,1,'tree')
   f(stone,0,9.3,s*8.46,1.4,2.7,1.9)
   f(stone,0,7.53,s*8,3.7,.43,.65)
  }
 }
 for(const side of flanks){
  for(let k=0;k<11;k++){
   const pose=point(1410+39*k,side*(36+14*(k%2)))
   if(clear(pose.p.x,pose.p.z,14))tower(frame(pose,heightAt(pose.p.x,pose.p.z)),k)
  }
  for(let d=1490;d<=1790;d+=6){
   const f=frame(point(d,side*12.7))
   f(stone,0,-1,0,5,5,8)
   f(carving,0,5.3,0,3.1,10.6,3.1)
   for(const h of [1.46,8.2,9.2])f(h===8.2?gold:stone,0,h,0,4.6,.66,4.6)
   f(moss,0,10.7,0,5,1.9,8)
   if(d%12===2){
    f(wood,-2*side,3.35,0,.5,2,.5)
    f(0xff8222,-2*side,4.75,0,.92,2,.92,'tree')
    f(gold,-2*side,4.55,.27,.68,1.3,.68,'tree')
   }
  }
 }
 for(let d=1490;d<=1790;d+=6){
  const f=frame(point(d))
  const hall=d<1560||d>1700
  if(hall||d%30===20){
   f(stone,0,10.75,0,29,2.4,hall?8:4)
   f(carving,0,12.4,0,24,1.7,hall?8:4)
   f(gold,0,9.48,0,25,.31,1)
   if(d%30===20){
    f(0x573f24,0,8.8,0,3,1.5,3)
    f(gold,0,8.8,1.6,1.23,1.23,.32,'tree')
   }
   for(let j=0;j<5;j++)f(0x448c37,rand()*22-11,9,2,.31,1+rand()*4,.36)
  }
 }
 // The herd stands on the verge just beyond the starting grid.
 for(let i=0;i<5;i++){
  const {g,part}=actor(),shade=i%2?0x7d777a:0x605f69
  const pose=point(93+i*24,17+i%2*4),{x,z}=pose.p
  g.position.set(x,heightAt(x,z),z);g.rotation.y=pose.angle-1.18
  g.scale.setScalar(i%2?.83:1.55)
  part(shade,0,2.34,0,2.9,2.72,4.2)
  part(shade,0,2.64,2.16,2.55,2.42,1.8)
  for(const s of flanks){
   for(const a of flanks)part(shade,s*.94,.73,a*1.4,.83,2.33,.84)
   part(0x221f23,s*.89,2.97,3.08,.24,.21,.11)
   part(0xffedcc,s*.66,1.98,3.64,.26,.26,1.65).rotation.x=-.14
   const ear=part(0x938187,s*1.65,2.79,1.96,1.65,2.44,.45)
   moves.push(t=>ear.rotation.y=s*(.24+.32*Math.sin(2*t+i)))
  }
  const trunk=part(shade,0,1.73,3.26,.78,2.65,.74),tip=part(shade,0,.53,3.53,.61,.6,1.25)
  moves.push(t=>{
   const a=.39*Math.sin(1.48*t+i)
   trunk.rotation.z=a;trunk.position.x=1.2*Math.sin(a)
   tip.position.x=2.4*Math.sin(a);tip.position.y=2.99-2.46*Math.cos(a)
   g.updateMatrixWorld()
  })
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 parts.forEach(([,color],i)=>batch.setColorAt(i,new T.Color(color)))
 batch.frustumCulled=false;scene.add(batch)
 return t=>{
  for(const move of moves)move(t)
  parts.forEach(([o],i)=>batch.setMatrixAt(i,o.matrixWorld))
  batch.instanceMatrix.needsUpdate=true
 }
}
