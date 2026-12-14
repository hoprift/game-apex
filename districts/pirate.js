import * as T from 'three'
import {length,point,roadPoint,layout,narrowing} from '../route.js'
import {tide} from '../expansion.js'

export default function pirate({scene,put,heightAt,clear}){
 const oak=0x6a3220,tar=0x281b26,plank=0xc48242,cream=0xffe6af,red=0xc9362c,gold=0xffbe24,lagoon=0x108487
 let seed=719
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const plots=[]
 function frame({p,angle}){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (color,x,y,z,w,h,b,kind='box',tilt=0)=>
   put(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,b,angle,kind,tilt)
 }
 function site(d,x,r){
  const pose=point(d,x),{p}=pose
  if(!clear(p.x,p.z,r)||plots.some(([a,b,v])=>Math.hypot(p.x-a,p.z-b)<r+v))return
  p.y=heightAt(p.x,p.z)
  if(!Number.isFinite(p.y)||p.y< -2.7)return
  plots.push([p.x,p.z,r])
  return pose
 }
 // White lime beacon towers set on the rocky headlands.
 for(const d of [345,1320,2810]){
  const pose=site(d,-21,8)
  if(!pose)continue
  const f=frame(pose)
  f(0x756052,0,-1,0,17,14,17,'tree')
  for(let i=0;i<5;i++)f(i%2?red:cream,0,6+5*i,0,10-i,5.1,10-i,'cylinder')
  f(tar,0,29,0,9,1,9,'cylinder')
  f(0xffdf39,0,31,0,5,4,5,'cylinder')
  f(red,0,35,0,9,5,9,'cone')
 }
 // Painted timber shopfronts and canvas awnings along the two quays.
 for(const x of [23,-20,42,61,83])for(let d=0;d<length;d+=17+rand()*6){
  if(d>320&&d<3130&&!(d>670&&d<850)&&!(d>1110&&d<1260)&&!(d>2500&&d<2670))continue
  const pose=site(d,x,9)
  if(!pose)continue
  const f=frame(pose),side=-Math.sign(x),h=6+Math.floor(rand()*3)*3.6
  const paint=[red,lagoon,0xffaa44,0xd99076,0x658856][Math.floor(rand()*5)]
  f(oak,0,-3,0,12,9,13)
  f(cream,0,h*.5+1,0,11,h,12)
  f(paint,0,h+3,0,14,5,15,'roof')
  for(const z of [-6,0,6])f(oak,5.6*side,h*.5+1,z,.35,h,.4)
  for(let y=4;y<h+1;y+=3.6){
   f(oak,0,y-1.6,0,11.5,.4,12.5)
   for(const z of [-3,3]){
    f(tar,5.6*side,y,z,.22,2,2.4)
    for(const a of [-1,1])f(paint,5.76*side,y,z+a*1.65,.21,2.2,.9)
   }
  }
  if(Math.abs(x)<30){
   for(let j=0;j<10;j++)f(j%2?paint:cream,side*7.1,4.2,j-4.5,3.8,.18,1,'box',-.28*side)
   for(const z of [-4.7,4.7])f(oak,side*8.6,1,z,.22,6,.22)
   f(plank,side*7.2,1.1,0,2.5,1.3,9)
   for(let j=0;j<10;j++)f(j%2?0xf97314:gold,side*7.6,1.9,j*.75-3.4,.74,.68,.75,'tree')
  }
 }
 // The elevated lane forms the deck. Follow its tangent for each hull section.
 for(let t=56;t<=246;t+=3){
  const f=frame(roadPoint(layout.fork+t,4.75))
  const taper=Math.min(1,(t-53)/30,(251-t)/30)
  for(const s of [-1,1]){
   f(oak,s*5.25,-2,0,1.25,4,3.8)
   f(plank,s*5.15,.62,0,.7,1.5,3.6)
   f(gold,s*5.15,1.46,0,.73,.22,3.7)
   f(tar,s*4.65,-4.4,0,1.25,4,3.65,'box',-s*.27)
   if(t%6===2)f(tar,s*5.94,-1.65,0,.3,1.4,1.55)
  }
  f(oak,0,-6,0,9,6*taper,3.7)
 }
 for(const t of [96,153,208]){
  const f=frame(roadPoint(layout.fork+t,4.75)),h=t===153?39:31
  f(oak,5.2,h/2,0,1.05,h,1.05,'cylinder')
  f(plank,5.2,h-5,0,4,2,4,'cylinder')
  f(tar,1.6,h-1.5,0,7,4,.2)
  f(cream,1.6,h-1.5,.14,2.2,2.3,.15,'tree')
  for(const a of [-1,1]){
   f(tar,1.6+a*.4,h-1.35,.24,.52,.62,.1)
   f(cream,1.6+a*2.15,h-1.5,.15,1.9,.26,.12,'box',a*.7)
  }
  for(let k=0;k<2;k++){
   const y=8+k*(h-15)/2,H=(h-15)/2,w=23-k*6
   f(oak,4,y+H,0,w+3,.52,.6)
   for(let j=0;j<9;j++){
    const u=j/8
    f(j===0||j===8?red:cream,4,y+H*u,-1.6*Math.sin(Math.PI*u),w,H/8+.15,.52)
   }
   f(red,4,y+H*.5,-1.26,1,H*.7,.2)
  }
 }
 // Tall grotto vaulted with basalt, hanging crystals and coin caches.
 for(let d=1437;d<=1744;d+=5){
  const f=frame(point(d)),roof=17+4*Math.sin(d*.06)
  f(0x54424a,0,roof+3,0,44,15,16,'tree')
  for(const s of [-1,1]){
   f(d%2?0x594049:0x705349,s*22,4,0,19,roof*2,16,'tree')
   f(d%2?0x4e3843:0x594049,s*16,roof+4,0,27,17,20,'tree')
   f(0x917573,s*(6+rand()*5),roof-4,0,3,5+rand()*3,3,'cone',Math.PI)
   f(0x6e4a36,s*13,-.75,0,7,2,6)
   if(d%15===2){
    f(oak,s*11,1.3,0,1.9,1.7,3)
    f(oak,s*12,2.8,0,.34,1.6,3,'box',-s*.25)
    for(let i=0;i<14;i++)f(i%3?gold:0xffe869,s*(10+rand()*2),2+rand()*.65,rand()*3-1.5,.55,.44,.55,'tree')
    for(const z of [-1,1])f(gold,s*11,1.4,z,2,1.85,.18)
   }else for(let j=0;j<3;j++)f(j?0x42dbcb:0x9980ed,s*(11+rand()),2,j*.76,1,3+rand()*4,1,'cone',s*rand()*.24)
  }
 }
 // Ships anchored outside the surf rock with the swell. Some are broken hulks.
 const flotilla=[]
 for(const d of [46,166,610,820,1135,1240,2240,2430,2660,3010,3240,3460]){
  const {p,angle}=point(d,-66),wreck=d%3===0
  if(!clear(p.x,p.z,24)||heightAt(p.x,p.z)>-6)continue
  const ship=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),45)
  const obj=new T.Object3D()
  let n=0
  function part(col,x,y,z,w,h,b,rot=0){
   obj.position.set(x,y,z);obj.rotation.set(0,0,rot);obj.scale.set(w,h,b);obj.updateMatrix()
   ship.setMatrixAt(n,obj.matrix);ship.setColorAt(n++,new T.Color(col))
  }
  part(tar,0,0,0,8,4,29)
  for(let j=-5;j<=5;j++){
   const w=10-j*j*.23
   part(plank,0,2,j*3,w,1.8,3)
   for(const s of [-1,1])part(oak,s*w/2,3,j*3,.5,wreck?3+rand()*6:2, wreck?.6:3,-s*.2)
  }
  for(const z of [-6,6]){
   part(oak,0,11,z,.58,20,.62,wreck?.34:0)
   if(!wreck){
    part(cream,0,12,z,14,11,.4)
    part(red,0,12,z,2,11,.52)
    part(oak,0,17.4,z,16,.6,.65)
    part(red,2,20,z,4,2,.34)
   }
  }
  ship.count=n;ship.position.copy(p);ship.rotation.order='YXZ';ship.rotation.y=angle+.35
  flotilla.push({ship,d,wreck});scene.add(ship)
 }
 for(let d=0;d<length;d+=6)for(const x of [-18,17+rand()*9,35+rand()*85,85+rand()*70]){
  if(d>1410&&d<1770||d>870&&d<1172&&x>0&&x<34)continue
  const pose=site(d,x,5)
  if(!pose)continue
  const f=frame(pose),h=6+rand()*12
  f(0x84502e,0,h*.45,0,.78,h*1.2,.78,'cylinder')
  for(let i=0;i<7;i++){
   const a=i*.898
   put(i%2?0x498231:0x1e7452,pose.p.x+Math.cos(a)*2.5,pose.p.y+h,pose.p.z-Math.sin(a)*2.5,7,1.6,2.9,a,'tree',-.27)
  }
  f(0x438542,0,0,0,6,5,6,'tree')
 }
 const pos=[],idx=[]
 for(let i=0;i<=160;i++){
  const d=layout.cut+i
  for(const x of [-9.5+narrowing(d),-1.74])pos.push(...point(d,x).p.toArray())
  const j=i*2
  if(i)idx.push(j-2,j-1,j,j-1,j,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 const surf=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x25dadd,transparent:true,opacity:.64,side:T.DoubleSide}))
 scene.add(surf)
 return time=>{
  surf.position.y=tide(time)*.78-.23
  for(const {ship,d,wreck} of flotilla){
   ship.position.y=(wreck?-5:-3)+.35*Math.sin(time+d)
   ship.rotation.z=(wreck?.68:0)+.075*Math.sin(time*1.4+d)
   ship.rotation.x=.06*Math.cos(time*.85+d)
  }
 }
}
