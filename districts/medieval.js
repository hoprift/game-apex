import {formaActor} from '../sole-forma.js'
import * as T from 'three'
import {length,point,roadPoint,deckOffset} from '../route.js'

const stone=0x9b8580,pale=0xe0c7a2,dark=0x473b47,tile=0x385170,oak=0x643a2c,
 red=0xa72739,gold=0xffbc38,lit=0xffdd85,green=0x326456,pi=Math.PI,S=[-1,1]

export default function medieval({scene,put,heightAt,clear,place=()=>false}){
 let seed=547
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const moves=[]
 function frame({p,angle},base=p.y){
  const c=Math.cos(angle),s=Math.sin(angle)
  const drawPart=(color,x,h,z,w,b,l,kind,tilt)=>put(color,p.x+x*c+z*s,base+h,p.z-x*s+z*c,w,b,l,angle,kind,tilt)
  drawPart.place=(name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1,tint)=>
   place(name,p.x+x*c+z*s,base+y,p.z+z*c-x*s,angle+yaw,sx,sy,sz,tint)
  return drawPart
 }
 function tower(d,x,h,r=6,spire=true){
  const pose=point(d,x),a=frame(pose)
  const base=Math.min(heightAt(pose.p.x,pose.p.z)-pose.p.y-4,-6)
  a(stone,0,(h+base)/2,0,r*2,h-base,r*2,'cylinder')
  if(!a.place('Castle Battlement Crown',0,h-7.5,0,0,r/6,1,r/6)){
   for(const k of [h-7,h-1])a(pale,0,k,0,r*2.15,1,r*2.15,'cylinder')
   for(let i=0;i<8;i++){
    const t=i*pi/4,c=Math.cos(t),s=Math.sin(t)
    a(dark,c*(r-.2),h-4,s*(r-.2),1.1,3,1.1)
    a(pale,c*r,h+.45,s*r,1.6,2,1.6)
   }
  }
  if(spire){
   if(a.place('Castle Pennant Spire',0,h-1,0,0,r/6,r/6,r/6))return
   a(tile,0,h+r,0,2.4*r,2.4*r,2.4*r,'cone')
   a(gold,0,h+2*r+2,0,.24,7,.24)
   a(red,2.1,h+2*r+4,0,4.2,2,.19)
  }
 }
 // The portcullis only moves above the clearance envelope.
 function gate(d,h){
  const pose=point(d),a=frame(pose)
  const house=a.place('Keep Gatehouse')
  for(const s of S){
   tower(d,s*18.6,h,6.6)
   if(house)continue
   a(red,s*15,10,6.8,3.8,9,.24)
   a(gold,s*15,11,7,2.3,2.3,.22,'box',pi/4)
   a(pale,s*10,11,0,3.5,9,7,'box',s*.68)
  }
  if(!house){
   a(stone,0,15,0,26,6,8)
   a(pale,0,18,0,27,1,9)
   for(let i=-5;i<=5;i++)a(stone,i*2.3,19,3.4,1.25,2,1.6)
  }
  const grille=new T.Group()
  grille.position.copy(pose.p);grille.rotation.y=pose.angle;scene.add(grille)
  if(!formaActor('medieval',grille,'Keep Portcullis')){
   for(let i=-9;i<=9;i++)part(grille,dark,i,3,0,.23,6,.29)
   for(const y of [1,3,5])part(grille,oak,0,y,0,20,.35,.42)
  }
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
  const timber=a.place('Canal Timber Span',0,-.32,0,0,6.65,1,.26)
  if(!timber)a(d%4?0x9f613b:oak,0,.047,0,19,.068,.95)
  for(const s of S){
   a(0x298695,s*18,-.21,0,16,.21,1.24)
   if(!timber&&d%4===0){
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
   if(a.place('Castle Rampart',s*4.68,-.2,0,pi/2,.95,.9,.8))continue
   a(pale,s*4.68,.64,0,.51,1.26,1.51)
   a(stone,s*4.68,.17,0,.42,.71,3.9)
  }
  if(d%42===20)tower(d,deckOffset(d)-17.5,h+5,5,false)
  if(d%18===2){
   const b=frame(point(d))
   if(b.place('Rampart Store Cottage',14,0,0,-pi/2))continue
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
  const vault=i%2===0&&a.place('Keep Rib Vault')
  if(!vault){
   a(dark,0,17,0,31,3,8.7)
   a(tile,0,21,0,35,7,8.8,'roof')
  }
  for(const s of S){
   if(!vault){
    a(stone,s*13,1,0,4,14,8.7)
    a(pale,s*11.4,7,0,1.1,1,8.7)
    a(stone,s*13,15,0,4,3.8,8.7)
   }
   if(i%2===0){
    if(!vault){
     a(pale,s*11.5,6,0,2.12,19,2)
     a(pale,s*8,13,0,1.8,10,1.8,'box',s*.78)
     a(i%4?red:tile,s*10.35,7,0,.26,7,3)
     a(gold,s*10.19,7,0,.19,2,2)
    }
    if(!a.place('Keep Sconce',s*10.25,1,0,-s*pi/2,2.4,2.4,2.4)){
     a(oak,s*10.27,2,0,.45,2,.45)
     a(gold,s*10.27,3.4,0,.86,1.6,.86,'tree')
    }
   }else if(!a.place('Keep Lancet Window',s*12,7,0,-s*pi/2,2.7,2.35,1.5))for(let j=-1;j<=1;j++)a(dark,s*12,10,j*1.65,.42,7,.26)
  }
  if(i%4===1){
   a(dark,0,13,0,.18,7,.18)
   if(a.place('Keep Candle Crown',0,9.3,0,0,3,2,3))continue
   a(oak,0,9.5,0,5,.31,5,'cylinder')
   for(let j=0;j<8;j++)a(lit,2*Math.cos(j*pi/4),10,2*Math.sin(j*pi/4),.35,1,.35)
  }
 }
 // The mill race steps down the same slope as the two routes. Water is
 // contained by stone-lined channels, with rapids between the steps.
 const mill=frame(point(2870))
 if(!mill.place('River Timber Mill',1)){
  mill(pale,1,6,0,14,23,21)
  mill(0x9a422d,1,20,0,18,8,24,'roof')
  mill(stone,5,21,-4,2,11,2)
  for(const s of S){
   for(const z of [-8,-4,0,4,8]){
    mill(oak,1+s*7,8,z,.5,19,.46)
    mill(lit,1+s*7,13,z+1.6,.19,2.7,1.8)
   }
   for(const h of [6,10,16])mill(oak,1+s*7,h,0,.49,.5,21)
   for(const x of [-4,0,4]){
    mill(oak,x,7,s*10.51,.64,20,.36)
    mill(dark,x+1.8,13,s*10.5,2,2.6,.3)
   }
  }
 }
 for(let d=2780;d<=2958;d+=2){
  const a=frame(point(d))
  const x=-Math.min(10.3,1.5+(d-2780)*.24,1.5+(2958-d)*.24)
  const w=Math.min(6.5,1.4+(d-2780)*.15,1.4+(2958-d)*.15)
  if(a.place('Millrace Water Channel',x,-.3,0,0,(w+.52)/7.13,.85,.44))continue
  a(0x2a93ad,x,.35,0,w,.49,2.67)
  if(d%6===0)a(0x94e7e5,x,.636,0,w*.8,.12,.4)
  for(const s of S)a(stone,x+s*w/2,.32,0,.52,1,2.72)
 }
 const hub=new T.Group(),wheel=new T.Group()
 hub.position.copy(point(2870,-10).p);hub.rotation.y=point(2870).angle
 wheel.position.y=6.9;hub.add(wheel);scene.add(hub)
 mill(oak,-9,6.9,0,9,.97,.97)
 if(!formaActor('medieval',wheel,'Millrace Paddle Wheel',0,-7.35,0,pi/2,6,6,4.4)){
  const paddles=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:oak}),54)
  const tmp=new T.Object3D()
  for(let k=0;k<18;k++){
   const v=2*pi*k/18
   for(let i=0;i<3;i++){
    const r=i===0?6.6:i===1?3.2:5.7
    tmp.position.set(0,r*Math.cos(v),r*Math.sin(v))
    tmp.rotation.x=v
    if(i===0)tmp.scale.set(4.44,1.6,.36)
    if(i===1)tmp.scale.set(.6,6,.45)
    if(i===2)tmp.scale.set(4.12,.4,2.35)
    tmp.updateMatrix();paddles.setMatrixAt(k*3+i,tmp.matrix)
   }
  }
  wheel.add(paddles)
 }
 moves.push(t=>wheel.rotation.x=-t*.73)
 // The loading bay spans the right road, with two racks of freshly cut trunks.
 for(let d=2830;d<=2910;d+=5){
  const a=frame(point(d))
  if(!a.place('Sawmill Loading Bay',20)){
   a(oak,20,10,0,15,.8,6.2)
   a(0x893c28,20,12,0,17,5,7,'roof')
   for(const x of [13,26.8]){
    a(oak,x,3,0,.86,15,.88)
    a(pale,x,7,0,1.2,.7,1.2)
   }
   if(d%10===0){
    a(dark,20,9,0,.28,2,.28)
    a(lit,20,8,0,1,1,1)
   }
  }
  if(!a.place('Sawmill Log Rack',31.35,.5,0,0,2.45,2.6,2.1)){
   for(let k=0;k<5;k++)a(k%2?0xa95930:oak,30+k%3*1.35,1+Math.floor(k/3)*1.3,0,1.3,1.3,4.81)
  }
  a(stone,31,-2,0,8,5,6.6)
 }
 for(const d of [2800,2837,2894,2932]){
  const a=frame(point(d,41))
  if(a.place('Sawmill Timber Shed'))continue
  a(0xaa693c,0,1,0,13,16,22)
  a(tile,0,11,0,15,7,24,'roof')
  for(const s of S)a(oak,-6.5,3,s*4,.7,9,7)
 }
 // Merchants approach the town hall from the arcade, visitors from the
 // tournament field. Each face of the clock shows the same time.
 const hall=frame(point(3560))
 if(!hall.place('Guild Town Hall')){
  hall(0xcd7353,0,8,0,15,19,33)
  hall(tile,0,21,0,19,9,37,'roof')
  hall(pale,0,17,12,10,30,10)
  hall(tile,0,38,12,14,17,14,'cone')
  hall(gold,0,46,12,1.7,1.7,1.7,'tree')
  hall(dark,0,5,17,6,9,.8)
  hall(oak,0,5,17.4,4.8,8.5,.4)
  for(const s of S){
   hall(red,4*s,12,17.5,1.6,8,.35)
   for(let k=-14;k<16;k+=4){
    hall(oak,7.53*s,9,k,.4,17,.4)
    hall(lit,7.55*s,12,k+1.5,.4,3,1.8)
    hall(dark,7.55*s,5,k+1.5,.45,6,1.8)
   }
  }
 }
 const clock=new T.Group()
 clock.position.copy(point(3560).p);clock.rotation.y=point(3560).angle
 scene.add(clock)
 part(clock,gold,0,26,17.55,1,1,1,new T.CylinderGeometry(4,4,.4,20).rotateX(pi/2))
 for(let j=0;j<12;j++)hall(oak,3.37*Math.sin(j*pi/6),26+3.37*Math.cos(j*pi/6),17.83,.47,.47,.21)
 for(const speed of [.32,.32/12]){
  const hand=new T.Group(),r=speed>.1?3:2
  clock.add(hand);hand.position.set(0,26,18.05)
  part(hand,dark,0,r/2,0,.41,r,.19)
  moves.push(t=>hand.rotation.z=-t*speed)
 }
 for(let d=3528;d<=3592;d+=4){
  const a=frame(point(d))
  if(!a.place('Guild Arcade',-17,0,0,0,3.55,3.3,2.3)){
   a(stone,-17,9,0,15,1.6,4.8)
   a(0x9d3e2e,-17,11,0,17,5,5,'roof')
   for(const x of [-24.4,-10]){
    a(pale,x,3,0,.93,12,.98)
    a(oak,x,6.5,0,1.4,.51,1.49)
    a(red,x,7.5,0,.97,2,1.05)
   }
  }
  a(0xdb9657,-28,3,0,9,13,5)
  a(d%8?tile:dark,-23.48,3,0,.3,5,2.5)
  a(oak,-28,11,0,10,5,5,'roof')
  // Stepped stands, coloured tabards, and pennants on the open side.
  a(0xc59b61,31,-1,0,18,2,5)
  if(!a.place('Jousting Gallery',36,0,0,-pi/2,.96,1.3,1)){
   for(let j=0;j<3;j++){
    const x=34+j*2
    a(oak,x,j-3,0,2.4,9,4.35)
    for(const z of [-1,1]){
     a((j+d/4+z)%2?red:tile,x,j+2,z,.79,1.18,.74)
     a(0xf3b682,x,j+2.9,z,.65,.65,.65,'tree')
    }
   }
  }
  a(pale,24,1,0,.39,3,.43)
  a(oak,24,1.9,0,.3,.28,4.44)
  if(d%16===0){
   if(a.place('Jousting Pennant',24,0,1.5,pi/2,2.5,3.2,2))continue
   a(oak,24,4,0,.29,10,.29)
   a(d%32?red:tile,24,7,1.8,.26,2,3.5)
  }
 }
 // Actor geometries are private. Animate from rest coordinates at every LOD.
 function deform(actor,pose){
  for(const {object} of actor.levels){
   const attr=object.geometry.attributes.position,rest=attr.array.slice()
   attr.setUsage(T.DynamicDrawUsage)
   moves.push(t=>{
    for(let i=0;i<rest.length;i+=3)pose(rest[i],rest[i+1],rest[i+2],t,attr.array,i)
    attr.needsUpdate=true
   })
  }
 }
 function gait(actor,draft){
  deform(actor,(x,y,z,t,out,i)=>{
   const reach=Math.max(0,(draft?1.5:1.2)-y)
   out[i+(draft?0:2)]=(draft?x:z)+reach*.4*Math.sin(t*(draft?7:9))*Math.sign(x*z)
  })
 }
 const pony=new T.Group()
 scene.add(pony)
 const hooves=[],rider=formaActor('medieval',pony,'Jousting Pony Rider',0,0,0,pi)
 if(rider)gait(rider,false)
 if(!rider){
  part(pony,0x964e2c,0,1.68,0,1.84,1.94,4.5,gem)
  part(pony,oak,0,2.44,-1.7,1.14,2.74,1.37,gem).rotation.x=-.44
  part(pony,0x964e2c,0,3.38,-2.36,1.1,1.2,1.95,gem)
  part(pony,red,0,2.91,0,1.25,1.76,1.22)
  part(pony,pale,0,4.13,0,1.04,1.12,1.04,gem)
  for(const s of S)for(const z of S)hooves.push(part(pony,oak,s*.5,.92,z*1.26,.36,1.91,.37))
 }
 moves.push((t,d)=>{
  const u=t*.58,{p,angle}=point(3560+Math.sin(u)*26,28+3*Math.cos(u))
  pony.position.copy(p);pony.rotation.y=angle+Math.atan2(3*Math.sin(u),26*Math.cos(u))
  hooves.forEach((m,i)=>m.rotation.x=Math.sin(t*9+i*pi*.7)*.38)
  pony.visible=Math.abs(d%length-3560)<380
 })
 // Town and outlying hamlets. Foundations extend into the hillside.
 for(let d=0;d<length;d+=16){
  if(d>677&&d<1880||Math.abs(d-3880)<25||Math.abs(d-2870)<126)continue
  const town=d<374||d>3370,market=d<271||d>3660
  for(const s of S){
   if(s<0&&(Math.abs(d-393)<69||Math.abs(d-3070)<69))continue
   if(!town&&rand()>.42)continue
   for(let row=0;row<(town?3:1);row++){
    if(Math.abs(d-3560)<60&&row<2)continue
    const pose=point(d+rand()*4,s*((market?28:20)+row*21+rand()*7))
    const {x,z}=pose.p
    if(!clear(x,z,9))continue
    const y=heightAt(x,z),a=frame(pose,y),h=5+rand()*7,w=8+rand()*4
    const plaster=rand(),roof=rand()
    if(a.place('Hamlet Cottage',0,0,0,-s*pi/2,3.1,(h+5.5)/4.47,(w+2)/4.18)){
     a(stone,0,-3,0,w,6,11)
     continue
    }
    a([0xe5b680,0xf6d198,0xd18d68][Math.floor(plaster*3)],0,h/2-3,0,w,h+6,11)
    a(roof<.6?0x9a422d:tile,0,h+2.5,0,w+2,6,13,'roof')
    a(stone,2,h+2,2,2,7,2)
    for(const k of [-4,0,4])a(oak,-s*w/2,h/2, k,.5,h+.3,.5)
    a(oak,-s*w/2,h*.6,0,.52,.45,11)
    for(const k of S)a(k>0?lit:dark,-s*w/2,h*.8,k*2,.4,1.8,1.6)
    a(oak,-s*w/2,1.35,2,.45,3,2)
   }
   if(market){
    const a=frame(point(d,s*15.25))
    if(a.place('Old Town Apple Booth',0,0,0,-s*pi/2))continue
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
  for(const s of S)for(let k=0;k<3;k++){
   if(!a.place('Harvest Sheaves',s*(14+k*2),0,k*4,0,2.6,2+k*.4,2.6))
    a(0xd89635,s*(14+k*2),.2,k*4,4,4+k,4,'cylinder')
  }
 }
 for(const d of [393,3070]){
  const cart=new T.Group();scene.add(cart)
  const wheels=[],legs=[]
  const wagon=formaActor('medieval',cart,'Village Hay Wagon',0,0,-1.45,0,2.4,2.5,2.5)
  if(wagon)deform(wagon,(x,y,z,t,out,i)=>{
   if(Math.abs(x)<.61||y>.71)return
   const hub=z<.6?-.01:1.23,c=Math.cos(t*6.4),s=Math.sin(t*6.4)
   out[i+1]=.35+(y-.35)*c+(z-hub)*s
   out[i+2]=hub+(z-hub)*c-(y-.35)*s
  })
  if(!wagon){
   part(cart,oak,0,1.2,0,3,.6,5)
   part(cart,0xe7ac4e,0,2.5,0,3.8,3,6,gem)
   const wheel=new T.CylinderGeometry(.88,.88,.36,10).rotateZ(pi/2)
   for(const x of S)for(const z of S)wheels.push(part(cart,dark,x*1.55,.88,z*1.65,1,1,1,wheel))
   part(cart,oak,0,1.2,-4,.3,.3,4)
  }
  const horse=formaActor('medieval',cart,'Castle Draft Horse',0,0,-6.5,pi/2)
  if(horse)gait(horse,true)
  if(!horse){
   part(cart,0x985230,0,1.8,-6,1.8,2,3.5,gem)
   part(cart,0x985230,0,2.6,-7.3,1.1,2.5,1.3,gem)
   part(cart,oak,0,3.35,-7.8,1.1,1,1.9,gem)
   for(const s of S)for(const k of S)legs.push(part(cart,oak,s*.49,.65,-6+k*.87,.27,1.58,.34))
  }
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
  const shade=rand(),scale=h/12
  if(place('Castle Woodland Spruce',x,y-.25,z,shade*6,scale,scale,scale))continue
  put(oak,x,y+.16*h,z,.86,.56*h,.86)
  put(shade<.4?0x214737:0x487241,x,y+.52*h,z,h*.51,h,h*.51,0,'cone')
  put(0x71934d,x,y+.79*h,z,h*.32,h*.65,h*.32,0,'cone')
 }
 // The dragon banks around the summit. Each wing has its own hinged membrane.
 const dragon=new T.Group();scene.add(dragon)
 const wings=[],tail=[],model=formaActor('medieval',dragon,'Summit Dragon',0,-5,0,pi,9,9,9)
 if(model)deform(model,(x,y,z,t,out,i)=>{
  const span=Math.max(0,Math.abs(x)-.48),angle=.52*Math.sin(3*t)
  out[i]=x+Math.sign(x)*span*(Math.cos(angle)-1)
  out[i+1]=y+span*Math.sin(angle)
  if(z< -1.35)out[i]+=.27*(-z-1.35)*Math.sin(2*t+z*1.6)
 })
 if(!model){
  part(dragon,green,0,0,0,10,9,25,gem)
  part(dragon,0xe6a24e,0,-2,-3,8,6,18,gem)
  part(dragon,green,0,3,-10,7,7,17,gem).rotation.x=.55
  part(dragon,green,0,7,-17,8,7,12,gem)
  for(const s of S){
   part(dragon,gold,s*2.8,8,-18,1.45,1.45,1.45,gem)
   part(dragon,pale,s*2,11,-14,1.5,8,1.5,new T.ConeGeometry(.5,1,5)).rotation.x=.7
   const wing=new T.Group();wing.position.set(2*s,2,-3);dragon.add(wing);wings.push(wing)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,12,7,-6,25,4,1,19,3,3,16,2,9,10,1,8,6,0,13,0,0,8],3))
   geo.setIndex([0,1,3,1,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);geo.computeVertexNormals()
   part(wing,0xb63b39,0,0,0,s,1,1,geo)
  }
  tail.push(...Array.from({length:10},(_,i)=>part(dragon,green,0,0,8+i*2.4,6-i*.5,6-i*.5,6,gem)))
 }
 moves.push(t=>{
  const u=t*.21
  dragon.position.set(556+132*Math.cos(u),140+12*Math.sin(2*u),-85+114*Math.sin(u))
  dragon.rotation.set(0,pi-u,.14*Math.cos(u))
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.52*Math.sin(3*t))
  tail.forEach((m,i)=>{m.position.x=i*.48*Math.sin(2*t-i*.4);m.position.y=i*.4})
 })
 return (time,d=0)=>{for(const move of moves)move(time,d)}
}
