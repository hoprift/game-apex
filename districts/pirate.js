import {formaActor} from '../sole-forma.js'
import * as T from 'three'
import {length,point,roadPoint,layout,halfWidth,narrowing,wrap} from '../route.js'
import {tide} from '../expansion.js'

export default function pirate({scene,put,heightAt,clear,place=()=>false}){
 const oak=0x6a3220,tar=0x281b26,plank=0xc48242,cream=0xffe6af,red=0xc9362c,gold=0xffbe24,lagoon=0x108487
 let seed=719
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const plots=[]
 function frame({p,angle}){
  const c=Math.cos(angle),s=Math.sin(angle)
  const drawPart=(color,x,y,z,w,h,b,kind='box',tilt=0)=>put(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,b,angle,kind,tilt)
  drawPart.place=(name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1,tint)=>
   place(name,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,angle+yaw,sx,sy,sz,tint)
  return drawPart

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
 for(const d of [345,1320,2870]){
  const pose=site(d,-25,9)
  if(!pose)continue
  const f=frame(pose)
  f(0x756052,0,-1,0,17,14,17,'tree')
  if(f.place('Headland Lighthouse',0,3.5,0,0,4.7,4.9,4.7))continue
  for(let i=0;i<5;i++)f(i%2?red:cream,0,6+5*i,0,10-i,5.1,10-i,'cylinder')
  f(tar,0,29,0,9,1,9,'cylinder')
  f(0xffdf39,0,31,0,5,4,5,'cylinder')
  f(red,0,35,0,9,5,9,'cone')
 }
 // Painted timber shopfronts and canvas awnings along the two quays.
 for(const x of [23,-20,42,61,83])for(let d=0;d<length;d+=17+rand()*6){
  if(d>320&&d<3130&&!(d>670&&d<850)&&!(d>1110&&d<1260)&&!(d>2500&&d<2670))continue
  if(d>2590&&d<2810||d>3130&&d<3410&&x<80)continue
  const pose=site(d,x,9)
  if(!pose)continue
  const f=frame(pose),side=-Math.sign(x),h=6+Math.floor(rand()*3)*3.6
  const paint=[red,lagoon,0xffaa44,0xd99076,0x658856][Math.floor(rand()*5)]
  f(oak,0,-3,0,12,9,13)
  if(f.place('Quay Merchant House',0,0,0,side*Math.PI/2,1,(h+5.5)/15.44,1))continue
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
 // The shipyard climbs from the beach to the headland. Build the keel on
 // blocks, leaving the western drive under the working timber gantries.
 const limestone=0xecbd82,brick=0xad6342,slate=0x594654
 const yard=frame(point(2700))
 yard(oak,0,-1,0,15,4,50)
 for(let i=-6;i<=6;i++){
  const w=12-.22*i*i,z=i*3.4
  if(yard.place('Shipyard Keel Cradle',0,1,z,0,(w+3)/3.38,5,2))continue
  yard(tar,0,2,z,w*.67,3,3.55)
  for(const s of [-1,1]){
   yard(oak,s*w*.42,4.8,z,1.3,5,3.55,'box',-.33*s)
   yard(plank,s*(w*.42+1.35),7,z,.68,9,.67,'box',-.24*s)
   yard(cream,s*(w*.42+1.1),6.8,z,.29,.45,3.6)
  }
 }
 for(let d=2650;d<=2750;d+=10){
  const f=frame(roadPoint(d,-5.55))
  if(!f.place('Quay Timber Hoist',0,0,0,0,3.6,3,2)){
   for(const s of [-1,1]){
    f(oak,s*6.6,-1,0,1.3,24,1.35)
    f(plank,s*5,9.3,0,.78,5,1.22,'box',s*.69)
    f(gold,s*6.6,2.1,0,1.39,.54,1.43)
    f(oak,s*6.6,11,0,1,1.25,10.6)
   }
   f(oak,0,11.8,0,14,1.27,1.5)
  }
  if(d%20===0)f(red,0,12.7,0,14,.32,9)
 }
 // Anchor moving models and their fallback batch to the same road frame.
 function rig(d){
  const root=new T.Group(),{p,angle}=point(d)
  root.position.copy(p);root.rotation.y=angle;scene.add(root)
  return root
 }
 const moving=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),160)
 moving.frustumCulled=false
 scene.add(moving)
 const obj=new T.Object3D(),tint=new T.Color(),machines=[]
 let count=0
 function machinery(d,x,animate){
  const {p,angle}=point(d,x),s=Math.sin(angle),c=Math.cos(angle)
  function draw(color,u,y,z,w,h,b,roll=0){
   obj.position.set(p.x+u*c+z*s,p.y+y,p.z+z*c-u*s)
   obj.rotation.set(0,angle,roll,'YXZ');obj.scale.set(w,h,b);obj.updateMatrix()
   moving.setMatrixAt(count,obj.matrix);moving.setColorAt(count++,tint.setHex(color))
  }
  machines.push((time,a)=>animate(draw,time,wrap(d-a+length/2)-length/2))
 }
 for(const d of [2685,2715]){
  const f=frame(point(d))
  for(const x of [-36,-8]){
   f(oak,x,0,0,2,43,2)
   f(plank,x,17,0,2.5,1.55,2.5)
  }
  f(oak,-22,21,0,33,1.8,2)
  f(plank,-22,22,0,33,.52,2.2)
  const root=rig(d),hoist=formaActor('pirate',root,'Quay Hoist Carriage',0,18)
  const load=formaActor('pirate',root,'Dockside Sling Load',0,0,0,0,3,2,3)
  machinery(d,0,(b,t)=>{
   const x=-22+10*Math.sin(t*.68+d),h=1.5+3*(.5+.5*Math.cos(t*1.36+d*2))
   if(hoist)hoist.position.x=x
   else b(tar,x,20,0,3.1,1.6,2.5)
   for(const z of [-1,1])b(cream,x,19.5-h/2,z,.17,h,.17)
   if(!load){
    b(plank,x,18.3-h,0,3.5,2.8,3.4)
    for(const z of [-1,1])b(tar,x,18.3-h,z,3.58,2.89,.3)
   }else load.position.set(x,16.9-h,0)
  })
 }
 for(let d=2648;d<2760;d+=8){
  const f=frame(roadPoint(d,6.7)),paint=[red,lagoon,0xf59a23][(d/8)%3]
  f(brick,10,-4,0,10,8.5,9)
  if(!f.place('Quay Fruit Counter',9,.25,0,-Math.PI/2)){
   f(plank,9,.9,0,4,1.3,6.6)
   for(const z of [-3,3])f(oak,9,2.5,z,.3,5,.3)
   for(let k=0;k<8;k++){
    f(k%2?paint:cream,9,4.67,k-3.5,7,.35,1,'box',.2)
    f(k%3?gold:red,8,1.9,k*.76-2.7,.8,.82,1,'tree')
   }
  }
  if(f.place('Quay Trader',11.5,.25,0,-Math.PI/2,1.3,1.3,1.3))continue
  f(cream,11.5,2.2,0,1,1.8,1)
  f(oak,11.5,3.3,0,.82,.82,.82,'tree')
  f(paint,11.5,3.75,0,1.5,.4,1.5,'cone')
 }
 // Terraces of warehouses with transverse stairs between the yards.
 for(let d=2590;d<=3020;d+=31){
  for(const x of [54,89]){
   const pose=site(d+(x===89?12:0),x,14)
   if(!pose)continue
   const f=frame(pose),h=9+rand()*8
   if(f.place('Wharf Goods Warehouse',0,0,0,-Math.PI/2,1,(h+6.5)/19.91,1)){
    f(limestone,0,-5,0,21,10,23)
    continue
   }
   f(limestone,0,h/2-5,0,21,h+10,23)
   f(d%2?red:slate,0,h+3,0,24,7,26,'roof')
   for(const z of [-7,0,7]){
    f(oak,-10.65,3,z,.5,6,5)
    f(tar,-10.65,7.8,z,.6,2,3.3)
   }
  }
 }
 for(let d=2820;d<=3000;d+=45){
  const f=frame(point(d))
  const steps=f.place('Warehouse Wharf Steps',18.4,0,0,-Math.PI/2,3.85,1.72,5.2)
  if(steps)f.place('Warehouse Wharf Steps',32.2,2.24,0,-Math.PI/2,3.85,1.72,5.2)
  else for(let k=0;k<14;k++){
   const x=12.8+k*2
   f(limestone,x,k*.34-2.99,0,2.12,6,8)
   if(k%2===1)for(const z of [-4,4])f(oak,x,k*.34,z,.32,2.8,.32)
  }
  f(brick,41,.43,0,6,8,11)
  f(plank,41,4.52,0,6,.22,11)
  if(!steps)for(const z of [-4,4])f(oak,25,3.39,z,28,.26,.26,'box',.168)
  f(oak,43.8,5.25,0,.35,1.3,11)
 }
 // The fort sits on a sea wall with two gates and an open muster court.
 function bastion(d,x,h,r){
  const f=frame(point(d,x))
  f(brick,0,-4,0,2*r+2,11,2*r+2,'cylinder')
  const scale=(2*r+2.4)/18.5
  if(f.place('Headland Round Tower',0,0,0,0,scale,(h+9)/33.27,scale))return
  f(limestone,0,h/2,0,2*r,h,2*r,'cylinder')
  f(brick,0,h,0,2*r+1,2.2,2*r+1,'cylinder')
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   f(limestone,Math.sin(a)*r,h+1.9,Math.cos(a)*r,2.5,2,2.5)
   f(slate,Math.sin(a)*(r-.12),h-3,Math.cos(a)*(r-.12),1.25,2.1,1.25)
  }
  f(oak,0,h+4,0,.35,10,.35)
  f(red,2.6,h+7,0,5.2,3,.18)
  f(gold,2.1,h+7,.12,1,1,.22,'box',.78)
 }
 for(const d of [3232,3308]){
  bastion(d,0,24,8)
  bastion(d,36,19,7)
  const f=frame(point(d))
  if(!f.place('Headland Court Gate',20.75)){
   f(limestone,20.75,12.8,0,30,8,10)
   f(brick,20.75,16.9,0,30,1,10.2)
   for(let i=0;i<7;i++)f(limestone,8+i*4.3,18.3,0,2.3,2,9)
   for(const x of [10.3,31.2])f(brick,x,4,0,2,10,9.5)
  }
  machinery(d,0,(b,t,a)=>{
   const open=1-T.MathUtils.smoothstep(Math.abs(a-25),15,56)
   for(let j=0;j<12;j++)b(tar,12.6+j*1.45,9+open*2.7,4.8,.22,6,.25)
   b(oak,20.6,7+open*2.7,4.8,17,.5,.5)
  })
 }
 for(let d=3230;d<=3310;d+=4){
  const f=frame(point(d))
  f(limestone,0,4.4,0,9,11.6,4.5)
  f(brick,0,10.4,0,10,.9,4.5)
  f(limestone,0,11.5,0,10,1.5,2.2)
  if(!f.place('Muster Court Wall',35,0,0,-Math.PI/2,.98,.9,.88)){
   f(limestone,36,2,0,9,17,4.6)
   f(oak,30,8,0,.5,5,.5)
   f(red,29.3,7,0,1.4,3,.32)
  }
 }
 for(let d=3170;d<=3370;d+=4){
  const f=frame(roadPoint(d,-6.7))
  if(f.place('Fort Sea Wall',-7,-8.8,0,Math.PI/2))continue
  f(brick,-7,-4.3,0,4,9,4.65)
  f(limestone,-7,.45,0,4,.65,4.65)
  if(d%12===2)f(oak,-6,1.2,0,.88,2,.88,'cylinder')
 }
 // Gulls lift from the quay as the pack comes around the headland.
 for(const d of [180,782,2250,2550,3210]){
  const root=rig(d)
  const gulls=Array.from({length:7},()=>formaActor('pirate',root,'Harbour Gull',0,0,0,0,2,2,2))
  machinery(d,0,(b,t,a)=>{
   const flight=1-T.MathUtils.smoothstep(Math.abs(a+32),28,105)
   for(let j=0;j<7;j++){
    const wing=.7*Math.sin(t*7+j)
    const x=(d===3210?-32:-15)-j*.9+flight*(19+8*Math.sin(t+j)),y=1.4+flight*(18+5*Math.sin(j))+Math.cos(t*2+j)*.5
    if(gulls[j]){
     const gull=gulls[j]
     gull.position.set(x,y,j*2.8)
     gull.scale.x=2*Math.cos(wing);gull.rotation.z=wing*.25
     continue
    }
    for(const s of [-1,1])b(cream,x+s*.73,y,j*2.8,1.75,.2,.6,s*wing)
   }
  })
 }
 // The elevated lane forms the deck. Follow its tangent for each hull section.
 for(let t=56;t<=246;t+=3){
  const f=frame(roadPoint(layout.fork+t,4.75))
  const taper=Math.min(1,(t-53)/30,(251-t)/30)
  const hull=f.place('Galleon Keel Section',0,-9.05*taper,0,0,1,taper,1)
  for(const s of [-1,1]){
   if(!hull)f(oak,s*5.25,-2,0,1.25,4,3.8)
   if(!f.place('Galleon Bulwark',s*5.15,0,0,Math.PI/2,1.13,1.35,1.7)){
    f(plank,s*5.15,.62,0,.7,1.5,3.6)
    f(gold,s*5.15,1.46,0,.73,.22,3.7)
   }
   if(hull)continue
   f(tar,s*4.65,-4.4,0,1.25,4,3.65,'box',-s*.27)
   if(t%6===2)f(tar,s*5.94,-1.65,0,.3,1.4,1.55)
  }
  if(!hull)f(oak,0,-6,0,9,6*taper,3.7)
 }
 for(const t of [96,153,208]){
  const f=frame(roadPoint(layout.fork+t,4.75)),h=t===153?39:31
  f(oak,5.2,h/2,0,1.05,h,1.05,'cylinder')
  if(!f.place('Galleon Lookout Basket',5.2,h-6)){
   f(plank,5.2,h-5,0,4,2,4,'cylinder')
  }
  f(tar,1.6,h-1.5,0,7,4,.2)
  f(cream,1.6,h-1.5,.14,2.2,2.3,.15,'tree')
  for(const a of [-1,1]){
   f(tar,1.6+a*.4,h-1.35,.24,.52,.62,.1)
   f(cream,1.6+a*2.15,h-1.5,.15,1.9,.26,.12,'box',a*.7)
  }
  for(let k=0;k<2;k++){
   const y=8+k*(h-15)/2,H=(h-15)/2,w=23-k*6
   if(f.place('Red Stripe Topsail',4,y,0,0,(w+3)/4.24,H/2.71,3))continue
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
   const x=s*(6+rand()*5),h=5+rand()*3
   if(!f.place('Grotto Stalactites',x,roof-4-h/2,0,0,2,h/1.78,3))
    f(0x917573,x,roof-4,0,3,h,3,'cone',Math.PI)
   f(0x6e4a36,s*13.6,-.75,0,7,2,6)
   if(d%15===2){
    if(!f.place('Grotto Doubloon Chest',s*11.4,.25,0,-s*Math.PI/2,2.4,2.5,2.4)){
     f(oak,s*11,1.3,0,1.9,1.7,3)
     f(oak,s*12,2.8,0,.34,1.6,3,'box',-s*.25)
     for(let i=0;i<14;i++)f(i%3?gold:0xffe869,s*(10+rand()*2),2+rand()*.65,rand()*3-1.5,.55,.44,.55,'tree')
     for(const z of [-1,1])f(gold,s*11,1.4,z,2,1.85,.18)
    }
   }else{
    const cluster=d%3?f.place('Grotto Crystal Outcrop',s*11.65,.25,0,d,.94,.7,.94):
     f.place('Cove Prism Cluster',s*11.65,.25,0,d,2,2.6,2)
    if(!cluster)for(let j=0;j<3;j++)
     f(j?0x42dbcb:0x9980ed,s*(11+rand()),2,j*.76,1,3+rand()*4,1,'cone',s*rand()*.24)
   }
  }
 }
 // Ships anchored outside the surf rock with the swell. Some are broken hulks.
 const flotilla=[]
 for(const d of [46,166,610,820,1135,1240,2240,2430,2660,3010,3240,3460]){
  const {p,angle}=point(d,-66),wreck=d%3===0
  if(!clear(p.x,p.z,24)||heightAt(p.x,p.z)>-6)continue
  const ship=new T.Group()
  const vessel=wreck?formaActor('pirate',ship,'Shipwreck Rib Hull',0,-2):
   formaActor('pirate',ship,'Lagoon Merchant Ship',0,-2,0,0,5,5.4,6)
  if(!vessel){
   const parts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),45)
   const obj=new T.Object3D()
   let n=0
   function part(col,x,y,z,w,h,b,rot=0){
    obj.position.set(x,y,z);obj.rotation.set(0,0,rot);obj.scale.set(w,h,b);obj.updateMatrix()
    parts.setMatrixAt(n,obj.matrix);parts.setColorAt(n++,new T.Color(col))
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
   parts.count=n;ship.add(parts)
  }
  ship.position.copy(p);ship.rotation.order='YXZ';ship.rotation.y=angle+.35
  flotilla.push({ship,d,wreck});scene.add(ship)
 }
 for(let d=0;d<length;d+=6)for(const x of [-18,17+rand()*9,35+rand()*85,85+rand()*70]){
  if(d>1410&&d<1770||d>870&&d<1172&&x>0&&x<34)continue
  if(d>2580&&d<3020&&x<95||d>3130&&d<3410&&x<70)continue
  const pose=site(d,x,5)
  if(!pose)continue
  const f=frame(pose),h=6+rand()*12
  if(f.place('Cove Bush Palm',0,-.6,0,d,1,(h+1.5)/12.61,1))continue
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
  for(const x of [-halfWidth+narrowing(d),-1.74])pos.push(...point(d,x).p.toArray())
  const j=i*2
  if(i)idx.push(j-2,j-1,j,j-1,j,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 const surf=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x25dadd,transparent:true,opacity:.64,side:T.DoubleSide}))
 scene.add(surf)
 return (time,distance=0)=>{
  count=0
  for(const run of machines)run(time,distance)
  moving.count=count
  moving.instanceMatrix.needsUpdate=moving.instanceColor.needsUpdate=true
  surf.position.y=tide(time)*.78-.23
  for(const {ship,d,wreck} of flotilla){
   ship.position.y=(wreck?-5:-3)+.35*Math.sin(time+d)
   ship.rotation.z=(wreck?.68:0)+.075*Math.sin(time*1.4+d)
   ship.rotation.x=.06*Math.cos(time*.85+d)
  }
 }
}
