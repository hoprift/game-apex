import * as T from 'three'
import {length,point,roadPoint,deckOffset} from '../route.js'

const stone=0x9b8580,pale=0xe0c7a2,dark=0x473b47,tile=0x385170,oak=0x643a2c,
 red=0xa72739,gold=0xffbc38,lit=0xffdd85,green=0x326456,pi=Math.PI,S=[-1,1]

export default function medieval({scene,put,heightAt,clear}){
 let seed=547
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const moves=[]
 function frame({p,angle},y=p.y){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (color,x,h,z,w,b,l,kind,tilt)=>put(color,p.x+x*c+z*s,y+h,p.z-x*s+z*c,w,b,l,angle,kind,tilt)
 }
 function tower(d,x,h,r=6,spire=true){
  const pose=point(d,x),a=frame(pose)
  const base=Math.min(heightAt(pose.p.x,pose.p.z)-pose.p.y-4,-6)
  a(stone,0,(h+base)/2,0,r*2,h-base,r*2,'cylinder')
  for(const k of [h-7,h-1])a(pale,0,k,0,r*2.15,1,r*2.15,'cylinder')
  for(let i=0;i<8;i++){
   const t=i*pi/4,c=Math.cos(t),s=Math.sin(t)
   a(dark,c*(r-.2),h-4,s*(r-.2),1.1,3,1.1)
   a(pale,c*r,h+.45,s*r,1.6,2,1.6)
  }
  if(spire){
   a(tile,0,h+r,0,2.4*r,2.4*r,2.4*r,'cone')
   a(gold,0,h+2*r+2,0,.24,7,.24)
   a(red,2.1,h+2*r+4,0,4.2,2,.19)
  }
 }
 // The portcullis only moves above the clearance envelope.
 function gate(d,h){
  const pose=point(d),a=frame(pose)
  for(const s of S){
   tower(d,s*17,h,6.6)
   a(red,s*15,10,6.8,3.8,9,.24)
   a(gold,s*15,11,7,2.3,2.3,.22,'box',pi/4)
   a(pale,s*10,11,0,3.5,9,7,'box',s*.68)
  }
  a(stone,0,15,0,26,6,8)
  a(pale,0,18,0,27,1,9)
  for(let i=-5;i<=5;i++)a(stone,i*2.3,19,3.4,1.25,2,1.6)
  const grille=new T.Group()
  grille.position.copy(pose.p);grille.rotation.y=pose.angle;scene.add(grille)
  for(let i=-9;i<=9;i++)part(grille,dark,i,3,0,.23,6,.29)
  for(const y of [1,3,5])part(grille,oak,0,y,0,20,.35,.42)
  moves.push(t=>grille.position.y=pose.p.y+7.7+1.9*Math.sin(t*1.25+d))
 }
 const cube=new T.BoxGeometry(),gem=new T.IcosahedronGeometry(.5),materials=new Map()
 function part(parent,col,x,y,z,w,h,l,geo=cube){
  if(!materials.has(col))materials.set(col,new T.MeshLambertMaterial({color:col,side:T.DoubleSide,flatShading:true}))
  const m=new T.Mesh(geo,materials.get(col))
  m.position.set(x,y,z);m.scale.set(w,h,l);parent.add(m);return m
 }
 // Canal, timber leaves and rising chains on the low approach.
 for(let d=729;d<=789;d++){
  const a=frame(point(d))
  a(d%4?0x9f613b:oak,0,.047,0,19,.068,.95)
  for(const s of S){
   a(0x298695,s*18,-.21,0,16,.21,1.24)
   if(d%4===0){
    a(oak,s*9.85,.44,0,.65,2.9,.65)
    a(oak,s*9.85,1.2,0,.36,.33,4.45)
   }
   if(d>=753)a(dark,s*9.85,1.4+(d-753)*.35,0,.37,.45,1.23)
  }
 }
 gate(793,23);gate(1368,33);gate(1480,26);gate(1810,23);gate(3880,18)
 // Follow both road edges, including the steep run-up to the parapet.
 for(const x of [-9.4,-.1]){
  const vertices=[],indices=[]
  for(let d=900;d<=1240;d++){
   const {p}=roadPoint(d,x)
   vertices.push(p.x,p.y-.28,p.z,p.x,point(d).p.y-4,p.z)
   const i=(d-900)*2
   if(i)indices.push(i-2,i-1,i,i-1,i+1,i)
  }
  const wall=new T.BufferGeometry()
  wall.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  wall.setIndex(indices);wall.computeVertexNormals()
  part(scene,stone,0,0,0,1,1,1,wall)
 }
 for(let d=902;d<1240;d+=3){
  const pos=roadPoint(d,-4.75),a=frame(pos),h=pos.p.y-point(d).p.y+4
  for(const s of S){
   a(pale,s*4.68,.64,0,.51,1.26,1.51)
   a(stone,s*4.68,.17,0,.42,.71,3.9)
  }
  if(d%42===20)tower(d,deckOffset(d)-17.5,h+5,5,false)
  if(d%18===2){
   const b=frame(point(d))
   b(0xceae8a,14,2,0,6,10,12)
   b(tile,14,9,0,7,5,14,'roof')
   b(oak,10.94,2,0,.27,4,2.5)
  }
 }
 for(const d of [1264,1320,1420,1450,1510,1570,1610,1650,1720,1770,1850]){
  for(const s of S)tower(d,s*(26+rand()*12),18+rand()*23,6+rand()*4)
 }
 // Daylit windows between ribs, tapestries, vault and chandeliers in the keep.
 for(let i=0;i<55;i++){
  const d=1483+i*6,a=frame(point(d))
  a(dark,0,17,0,31,3,8.7)
  a(tile,0,21,0,35,7,8.8,'roof')
  for(const s of S){
   a(stone,s*13,1,0,4,14,8.7)
   a(pale,s*11.4,7,0,1.1,1,8.7)
   a(stone,s*13,15,0,4,3.8,8.7)
   if(i%2===0){
    a(pale,s*11.5,6,0,2.12,19,2)
    a(pale,s*8,13,0,1.8,10,1.8,'box',s*.78)
    a(i%4?red:tile,s*10.35,7,0,.26,7,3)
    a(gold,s*10.19,7,0,.19,2,2)
    a(oak,s*10.27,2,0,.45,2,.45)
    a(gold,s*10.27,3.4,0,.86,1.6,.86,'tree')
   }else for(let j=-1;j<=1;j++)a(dark,s*12,10,j*1.65,.42,7,.26)
  }
  if(i%4===1){
   a(dark,0,13,0,.18,7,.18)
   a(oak,0,9.5,0,5,.31,5,'cylinder')
   for(let j=0;j<8;j++)a(lit,2*Math.cos(j*pi/4),10,2*Math.sin(j*pi/4),.35,1,.35)
  }
 }
 // Town and outlying hamlets. Foundations extend into the hillside.
 for(let d=0;d<length;d+=16){
  if(d>677&&d<1880||Math.abs(d-3880)<25)continue
  const town=d<374||d>3370,market=d<271||d>3660
  for(const s of S){
   if(s<0&&(Math.abs(d-393)<69||Math.abs(d-3020)<69))continue
   if(!town&&rand()>.42)continue
   for(let row=0;row<(town?3:1);row++){
    const pose=point(d+rand()*4,s*((market?28:20)+row*21+rand()*7))
    const {x,z}=pose.p
    if(!clear(x,z,9))continue
    const y=heightAt(x,z),a=frame(pose,y),h=5+rand()*7,w=8+rand()*4
    a([0xe5b680,0xf6d198,0xd18d68][Math.floor(rand()*3)],0,h/2-3,0,w,h+6,11)
    a(rand()<.6?0x9a422d:tile,0,h+2.5,0,w+2,6,13,'roof')
    a(stone,2,h+2,2,2,7,2)
    for(const k of [-4,0,4])a(oak,-s*w/2,h/2, k,.5,h+.3,.5)
    a(oak,-s*w/2,h*.6,0,.52,.45,11)
    for(const k of S)a(k>0?lit:dark,-s*w/2,h*.8,k*2,.4,1.8,1.6)
    a(oak,-s*w/2,1.35,2,.45,3,2)
   }
   if(market){
    const a=frame(point(d,s*14))
    a(oak,0,.2,0,4,2.2,7)
    for(const k of S)a(oak,0,1.9,k*3,.26,4,.26)
    for(let k=-4;k<=4;k++){
     a(k%2?pale:s>0?red:green,0,4,k,6,.36,1,'box',s*.18)
     if(Math.abs(k)<4)a(k%2?gold:0xb53b28,-s,1.52,k,.86,.75,.93,'tree')
    }
   }
  }
 }
 // Hay wagons on the farm road and grain stacks by the straw shortcut.
 for(const d of [2260,2480,2530,2590,2660,2750,3220]){
  const a=frame(point(d))
  for(const s of S)for(let k=0;k<3;k++)a(0xd89635,s*(14+k*2),.2,k*4,4,4+k,4,'cylinder')
 }
 for(const d of [393,3020]){
  const cart=new T.Group();scene.add(cart)
  part(cart,oak,0,1.2,0,3,.6,5)
  part(cart,0xe7ac4e,0,2.5,0,3.8,3,6,gem)
  const wheel=new T.CylinderGeometry(.88,.88,.36,10).rotateZ(pi/2)
  const wheels=[]
  for(const x of S)for(const z of S)wheels.push(part(cart,dark,x*1.55,.88,z*1.65,1,1,1,wheel))
  part(cart,oak,0,1.2,-4,.3,.3,4)
  part(cart,0x985230,0,1.8,-6,1.8,2,3.5,gem)
  part(cart,0x985230,0,2.6,-7.3,1.1,2.5,1.3,gem)
  part(cart,oak,0,3.35,-7.8,1.1,1,1.9,gem)
  const legs=[]
  for(const s of S)for(const k of S)legs.push(part(cart,oak,s*.49,.65,-6+k*.87,.27,1.58,.34))
  moves.push(t=>{
   const u=Math.sin(t*.16),v=Math.cos(t*.16),{p,angle}=point(d+u*47,-20+6*v)
   p.y=heightAt(p.x,p.z);cart.position.copy(p);cart.rotation.y=angle+Math.atan2(6*u,47*v)
   wheels.forEach(m=>m.rotation.x=-t*6.4)
   legs.forEach((m,i)=>m.rotation.x=Math.sin(t*7)*.5*(i%3?1:-1))
  })
 }
 for(let i=0;i<3400;i++){
  const x=-107+rand()*1240,z=-565+rand()*1160
  if(Math.sin(x*.057)+Math.cos(z*.051)<-.22||!clear(x,z,35))continue
  const y=heightAt(x,z),h=6+rand()*16
  put(oak,x,y+.16*h,z,.86,.56*h,.86)
  put(rand()<.4?0x214737:0x487241,x,y+.52*h,z,h*.51,h,h*.51,0,'cone')
  put(0x71934d,x,y+.79*h,z,h*.32,h*.65,h*.32,0,'cone')
 }
 // The dragon banks around the summit. Each wing has its own hinged membrane.
 const dragon=new T.Group();scene.add(dragon)
 part(dragon,green,0,0,0,10,9,25,gem)
 part(dragon,0xe6a24e,0,-2,-3,8,6,18,gem)
 part(dragon,green,0,3,-10,7,7,17,gem).rotation.x=.55
 part(dragon,green,0,7,-17,8,7,12,gem)
 const wings=[]
 for(const s of S){
  part(dragon,gold,s*2.8,8,-18,1.45,1.45,1.45,gem)
  part(dragon,pale,s*2,11,-14,1.5,8,1.5,new T.ConeGeometry(.5,1,5)).rotation.x=.7
  const wing=new T.Group();wing.position.set(2*s,2,-3);dragon.add(wing);wings.push(wing)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,12,7,-6,25,4,1,19,3,3,16,2,9,10,1,8,6,0,13,0,0,8],3))
  geo.setIndex([0,1,3,1,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);geo.computeVertexNormals()
  part(wing,0xb63b39,0,0,0,s,1,1,geo)
 }
 const tail=Array.from({length:10},(_,i)=>part(dragon,green,0,0,8+i*2.4,6-i*.5,6-i*.5,6,gem))
 moves.push(t=>{
  const u=t*.21
  dragon.position.set(556+132*Math.cos(u),140+12*Math.sin(2*u),-85+114*Math.sin(u))
  dragon.rotation.set(0,pi-u,.14*Math.cos(u))
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.52*Math.sin(3*t))
  tail.forEach((m,i)=>{m.position.x=i*.48*Math.sin(2*t-i*.4);m.position.y=i*.4})
 })
 return time=>{for(const move of moves)move(time)}
}
