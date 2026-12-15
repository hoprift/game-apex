import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {length,point,roadPoint,wrap} from '../route.js'

const gold=0xffc549,stone=0x635846,carving=0xb18b58,wood=0x71391d,bamboo=0xb09139,moss=0x427134
const flanks=[-1,1],leaves=[0x14704e,0x297445,0x448832,0x609627,0x13573b]
export default function jungle({scene,put,heightAt,clear,place=()=>false}){
 let seed=93413
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const moves=[]
 // Leave the entire basin free, including the opposite bank and the back alleys.
 const settlements=[]
 for(const [a,b,r] of [[1300,1410,58],[2830,3010,70],[2270,2440,34],[180,305,34],[742,1090,48]]){
  for(let d=a;d<=b;d+=16)settlements.push([point(d).p,r])
 }
 const built=p=>settlements.some(([o,r])=>(p.x-o.x)**2+(p.z-o.z)**2<r*r)
 const frame=({p,angle},y=p.y)=>(c,x,h,z,w,b,l,shape,tilt)=>{
  const u=Math.cos(angle),v=Math.sin(angle)
  put(c,p.x+u*x+v*z,y+h,p.z-v*x+u*z,w,b,l,angle,shape,tilt)
 }
 function prop({p,angle},name,x,y,z=0,yaw=0,sx=1,sy=1,sz=1){
  const c=Math.cos(angle),s=Math.sin(angle)
  return place(name,p.x+c*x+s*z,p.y+y,p.z-s*x+c*z,angle+yaw,sx,sy,sz)
 }
 // Clumps of layered canopy, hanging lianas and heliconias below the crowns.
 for(let i=0;i<2150;i++){
  const d=rand()*length,s=i%2?1:-1,r=15+rand()**1.5*175
  if(d>720&&d<1110&&s<0&&r<50||d>1440&&d<1830&&r<48||d>65&&d<225&&s>0&&r<30)continue
  const {p}=point(d,s*r)
  if(p.x< -300||p.z< -680||p.z>680||built(p)||!clear(p.x,p.z,14))continue
  const y=heightAt(p.x,p.z),h=10+rand()*22,w=8+rand()*13
  const a=rand()*6.28
  if(!place('River Banyan',p.x,y-.65,p.z,a,w/3.97,(h+w*.24)/4.01,w/3.75)){
   put(0x503221,p.x,y+h*.32,p.z,h*.069,h*1.23,h*.069,a)
   put(leaves[i%5],p.x,y+h*.89,p.z,w,w*.69,w,a,'tree')
   if(r>86)continue
   put(leaves[(i+2)%5],p.x-3,y+h,p.z,w*.76,w*.47,w*.68,a,'tree')
   put(0x123f32,p.x+3,y+h*.7,p.z,w*.68,w*.59,w*.6,a,'tree')
  }
  if(r>86)continue
  if(r<42){
   const vines=place('Hanging Jungle Vines',p.x+1,y+h*.34,p.z+2,a,2,h*.45/2.03,2)
   const plant=place('Canal Lobster Claw Plant',p.x,y-.15,p.z,a)
   for(let j=0;j<3;j++){
    const b=2+rand()*h*.46
    if(!vines)put(0x467425,p.x+j,y+h*.79-b/2,p.z+2,.2,b,.2,a)
    if(!plant)put(leaves[j],p.x,y+1,p.z,2,6,2,a+j*2,'tree',.97)
   }
   if(!plant&&i%4===0)put(0xff5523,p.x+.45,y+2,p.z,.8,2,.8,a,'cone',-.5)
  }
 }
 // Karst spires beyond the valley, rooted in the terrain.
 for(let i=0;i<71;i++){
  const {p}=point(i*length/71,(i%2?1:-1)*(116+rand()*90))
  if(built(p)||!clear(p.x,p.z,37)||p.x< -300||p.z< -680||p.z>680)continue
  const y=heightAt(p.x,p.z),h=40+rand()*100
  if(place('Karst Moss Spire',p.x,y-9,p.z,i,56/2.07,(h*1.26+9)/2.78,57/1.41))continue
  put(0x475a4a,p.x,y+h*.34,p.z,56,h*1.7,57,i,'tree')
  put(0x81915d,p.x,y+h*.79,p.z,39,h*.84,34,i,'tree')
  put(moss,p.x,y+h*1.1,p.z,34,h*.32,35,i,'tree')
 }
 // Canal behind a laterite quay. The bank retains the water through the bend.
 for(let d=742;d<=1090;d+=2){
  const f=frame(point(d),0)
  f(0x21a89a,-27,.37,0,31,.6,3.8)
  for(const x of [-12.1,-42.7])f(stone,x,-1,0,1.3,4,3.9)
  if(d%4===0)f(0x94efcc,-13-rand()*10,.684,0,.17,.025,1+rand()*3)
 }
 for(const d of [742,1090])frame(point(d),0)(stone,-27,-1,0,32,4,2)
 const cloth=[0xf65a29,0xffcf48,0xce235d,0x15989a]
 for(let i=0;i<21;i++){
  const stall=point(755+i*16,-31),f=frame(stall,.69)
  const base=.69-stall.p.y
  if(!prop(stall,'Floating Market Canopy',0,base-.75,0,Math.PI/2)){
   f(wood,0,.15,0,8,.6,13)
   for(const s of flanks)for(const t of flanks)f(bamboo,3*s,1.6,5*t,.28,4.7,.28)
   f(cloth[i%4],0,4.8,0,10,2.1,14,'roof')
  }
  if(!prop(stall,'Canal Fruit Display',2.7,base+.42,0,Math.PI/2)){
   f(wood,2.7,.92,0,1.8,1,10)
   for(let j=0;j<7;j++)f(j%2?gold:0xa8cf45,2.7,1.65,j*1.36-4,1.4,.95,1.25,'tree')
  }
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
  if(!formaActor('jungle',g,'Canal Produce Canoe',0,-.25,0,0,2.4,2,2.4)){
   part(wood,0,.09,0,2.4,.68,9)
   for(const s of flanks){
    part(0xf6a844,s*1.14,.42,0,.22,.46,9)
    part(wood,0,.52,s*4.85,1.65,.57,1.7).rotation.x=-s*.48
   }
   if(!formaActor('jungle',g,'Canal Lime Cargo',0,.43,1.7))part(0x99cc32,0,.85,1.7,1.93,.84,3.9)
  }
  if(!formaActor('jungle',g,'Floating Market Vendor',0,.335,-2)){
   part(cloth[i%4],0,1.16,-2,1.16,1.65,.8)
   part(0xb7673f,0,2.08,-2,.78,.76,.8)
   part(0xffcf75,0,2.56,-2,1.8,.22,1.8)
   part(0xffcf75,0,2.81,-2,.97,.4,.97)
  }
  if(g.children.some(o=>o.isLOD))scene.add(g)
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
   if(!prop(pose,'Bamboo Bridge Post',side*.35,-h,0,Math.PI/2,2.2,(h+4)/2.12,2)){
    for(let j=-1;j<2;j++)f(j?bamboo:0x96a241,side*.35,2-h/2,j*.43,.42,h+4,.42,'cylinder')
    for(const y of [0,2.2,3.7])f(wood,side*.35,y,0,.62,.31,1.48)
   }
   if(d%40===0)f(gold,side*.35,4.36,0,1,1.5,1,'tree')
  }
 }
 // Terraced sanctuaries and giant guardian masks.
 function tower(pose,k){
  const y=heightAt(pose.p.x,pose.p.z),f=frame(pose,y)
  if(!place('Angkor Sanctuary',pose.p.x,y-2.42,pose.p.z,pose.angle)){
   f(stone,0,-6,0,18,18,18)
   for(let j=0;j<6;j++){
    const w=17-j*2
    f(j%2?carving:stone,0,3+j*3,0,w,3.7,w)
    f(j%2?moss:gold,0,4.45+j*3,0,w+.55,.46,w+.55)
   }
   f(gold,0,25,0,6,11,6,'cone')
  }
  if(k%2===0)for(const s of flanks){
   if(prop(pose,'Temple Guardian Mask',0,y-pose.p.y+5,7*s,s<0?Math.PI:0,6,6.7,4))continue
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
   if(clear(pose.p.x,pose.p.z,14))tower(pose,k)
  }
  for(let d=1490;d<=1790;d+=6){
   const pose=point(d,side*12.7),f=frame(pose)
   if(!prop(pose,'Angkor Processional Pier',0,-.4,0,0,1,1.04,1)){
    f(stone,0,-1,0,5,5,8)
    f(carving,0,5.3,0,3.1,10.6,3.1)
    for(const h of [1.46,8.2,9.2])f(h===8.2?gold:stone,0,h,0,4.6,.66,4.6)
    f(moss,0,10.7,0,5,1.9,8)
   }
   if(d%12===2&&!prop(pose,'Canal Torch',-2*side,2,0,-side*Math.PI/2)){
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
   if(prop(point(d),'Angkor Vine Lintel',0,6.55,0,0,1,1,hall?1:.5))continue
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
  const elephant=formaActor('jungle',g,'Jungle Elephant',0,-.12,.8,0,2,2,2)
  if(elephant){
   scene.add(g)
   moves.push(t=>{
    elephant.rotation.y=.09*Math.sin(1.48*t+i)
    elephant.scale.y=2+.035*Math.sin(2*t+i)
   })
   continue
  }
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
 // A banyan splits the climb. Its aerial roots form a second trunk outside the bend.
 const trunk=frame(point(1360))
 for(const [x,r] of [[0,12],[-28,8]]){
  if(prop(point(1360),'River Banyan',x,-3,0,0,r*.68,11,r*.68))continue
  trunk(0x533621,x,8,0,r,37,r,'cylinder')
  for(let i=0;i<9;i++){
   const a=i*2.39
   trunk(i%2?wood:0x633f27,x+r*.47*Math.cos(a),8,r*.47*Math.sin(a),2.6,32,2.4,'cylinder',Math.cos(a)*.13)
   trunk(leaves[i%5],x+13*Math.cos(a),26+i%4*3,14*Math.sin(a),23,16,24,'tree')
  }
 }
 if(!prop(point(1360),'Banyan Living Arch',-14,-1,0,0,1,1.06)){
  for(let i=0;i<=12;i++){
   const u=i/12
   const h=7+8*Math.sin(Math.PI*u)
   trunk(i%3?wood:0x573319,-28*u,h,0,5.3,5.8,9,'tree')
   trunk(moss,-28*u,h+2,-1,6,3,9,'tree')
   const hang=1+rand()*3
   trunk(0x648228,-28*u,h-hang/2,4,.26,hang,.3)
  }
 }
 // Spring fed by a rocky saddle above the east bank. The spray falls into
 // a walled pool, far enough beyond the outside lane to keep its sightline clear.
 const spring=point(1353),rocks=frame(spring)
 for(let i=-4;i<=4;i++){
  const x=44+rand()*5,y=32+Math.abs(i)*3+rand()*3
  rocks(0x41554d,x,3,i*9,28,2*y,25,'tree')
  rocks(0x788764,x-1,y-6,i*9,20,17,18,'tree')
  rocks(moss,x-1,y,i*9,21,6,19,'tree')
 }
 if(!prop(spring,'Tropical Spring Falls',29,-.7,0,-Math.PI/2)){
  rocks(stone,32,16,0,11,34,19)
  rocks(0x2cb6b4,31,33.2,0,12,.8,13)
  rocks(0x2cb6b4,26.8,17,0,3.8,33,13)
  rocks(0x23a2a3,30,.6,0,17,1.3,24)
  for(const s of flanks)rocks(stone,31,-2,s*12,17,8,2)
  rocks(stone,22.5,-2,0,1.3,8,25)
  for(let i=0;i<14;i++){
   rocks(i%3?0x75eddb:0x419cb0,25.4,17,i-6.5,1.4+rand(),33,1)
   rocks(0xe5ffff,24,1.45,i-6.5,3,1+rand()*2,3,'tree')
  }
 }
 const spray=actor()
 spray.g.position.copy(spring.p);spray.g.rotation.y=spring.angle
 for(let i=0;i<46;i++){
  const a=rand(),drop=spray.part(i%3?0xe1ffff:0x71eeff,0,0,rand()*12-6,.33,.9+rand()*2,.28)
  moves.push(t=>{
   const k=(a+t*.42)%1
   drop.position.setX(25-2.25*k)
   drop.position.y=32-30*k*k
  })
 }
 moves.push(()=>spray.g.updateMatrixWorld())
 // Raised houses are grouped on terraces around the canal and the two
 // lower trading posts. Deep pilings tie the floors to the actual valley.
 function house(d,x,k){
  const pose=point(d,x),{p}=pose
  if(!clear(p.x,p.z,11))return
  const deck=heightAt(p.x,p.z)+3.6,f=frame(pose,deck)
  if(place('Canal Stilt House',p.x,deck-3.6,p.z,pose.angle-Math.sign(x)*Math.PI/2))return
  for(const a of flanks)for(const b of flanks)f(wood,a*5,-5,b*5,.7,17,.7)
  f(bamboo,0,0,0,13,.7,13)
  f(k%2?wood:0x985732,Math.sign(x)*1.5,3,0,9,6,11)
  f(0x281e28,-Math.sign(x)*3.1,2.2,0,.4,4,2.4)
  for(const s of flanks){
   f(gold,-Math.sign(x)*3.1,3,s*3.5,.4,2,2)
   f(bamboo,-Math.sign(x)*5.8,2.9,s*5,.32,6,.32)
  }
  f(k%3?0xa66029:0x895134,0,7.8,0,16,5.2,16,'roof')
  f(cloth[k%4],0,6,0,15,.35,15)
 }
 for(let i=0;i<8;i++){
  house(2843+i*22,-47,i)
  house(2833+i*22,-73,i+1)
  house(2833+i*22,66,i+2)
  house(2261+i*23,26,i)
  if(i<6)house(186+i*22,-23,i)
 }
 // The road passes through one wing of the covered fruit exchange.
 for(let i=0;i<11;i++){
  const d=2880+i*8,f=frame(point(d))
  if(!prop(point(d),'Jungle Fruit Exchange',-20.75,-.53,0,0,1,1.04)){
   f(wood,-20.75,8.7,0,20,.8,9.3)
   f(i%2?0xb46c28:0xbb7933,-20.75,10,0,21,4.2,12,'roof')
   for(const x of [-29.5,-13.1]){
    f(wood,x,2,0,.8,14,.8)
    f(gold,x,5,0,1,.6,1)
    f(cloth[i%4],x,4.3,3.7,4,.35,7.5)
    f(bamboo,x,.55,3.7,2.8,1.4,6.6)
    for(let j=0;j<4;j++)f([gold,0xe56429,0x71a840][(i+j)%3],x,1.72,j*1.35+1.6,2.1,1.32,1.6,'tree')
   }
   if(!prop(point(d),'Fruit Exchange Lamp',-20.75,6,0,0,2.8,2.7,2.8)){
    f(wood,-20.75,7.7,0,.16,2,.16)
    f(i%2?gold:0xff8549,-20.75,6.9,0,1.4,1.7,1.4,'tree')
   }
  }
  if(i%2===0&&!prop(point(d),'Exchange Store Hut',0,-.58)){
   f(wood,0,-1.7,0,16,4,14)
   f(0x945730,0,3,0,10,6,11)
   for(const a of flanks)f(0x281e28,a*5,3,0,.35,3.2,3)
   f(bamboo,0,7,0,15,4,16,'roof')
   f(cloth[i%4],0,5.4,0,15,.3,16)
  }
 }
 // Mill races step down with the hillside. Spillways link the pools.
 const level=d=>d<2874?31:d<2907?35:d<2937?39:41
 for(let d=2850;d<=2988;d+=3){
  const f=frame(point(d),level(d))
  f(0x199c99,37.75,-.46,0,18.5,1,5.5)
  for(const x of [28.5,47])f(0x735d45,x,-7,0,1.6,15,5.5)
  f(0x9fe5cd,29+rand()*7,.08,0,.22,.07,2)
 }
 for(const d of [2850,2988])frame(point(d),level(d))(stone,37,-7,0,20,15,2)
 for(const d of [2874,2907,2937]){
  const f=frame(point(d),level(d)),h=level(d)-level(d-1)
  if(prop(point(d),'Canal Mill Spillway',37.75,level(d)-point(d).p.y-h-.5,1.8,0,1,(h+1)/4.99))continue
  f(0x74e0d9,37.75,-h/2,1.8,18.5,h,2)
  for(let i=0;i<9;i++)f(0xdfffff,29+2*i,-h,3.3,3,1+rand(),2,'tree')
 }
 for(let i=0;i<3;i++){
  const d=2890+i*32,mill=actor(),pose=point(d,30)
  // The wheel turns around local Z. Its fixed supports sit outside the paddles.
  const wheel=formaActor('jungle',scene,'Canal Bamboo Wheel',pose.p.x,level(d)-2,pose.p.z,pose.angle+Math.PI/2)
  if(wheel){
   for(const {object} of wheel.levels){
    const geometry=object.geometry,index=geometry.index.array
    const moving=[],fixed=[]
    for(let j=0;j<index.length;j+=3){
     const target=Math.abs(geometry.attributes.position.getZ(index[j]))<=1.51?moving:fixed
     target.push(index[j],index[j+1],index[j+2])
    }
    const rotor=new T.Mesh(geometry.clone().translate(0,-4.7,0).setIndex(moving),object.material)
    geometry.setIndex(fixed)
    rotor.position.y=4.7
    object.add(rotor)
    moves.push(t=>rotor.rotation.z=-t*.88)
   }
   continue
  }
  const f=frame(pose,level(d))
  for(const s of flanks)f(wood,s*2.1,1,0,.6,6,.68)
  f(wood,0,2.7,0,6,.7,.7)
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5
   mill.part(wood,0,1.8*Math.cos(a),1.8*Math.sin(a),.45,3.6,.33).rotation.x=a
   mill.part(bamboo,0,3.4*Math.cos(a),3.4*Math.sin(a),3,.25,1.52).rotation.x=a
  }
  mill.g.position.set(pose.p.x,level(d)+2.7,pose.p.z)
  moves.push(t=>{
   mill.g.rotation.set(-t*.88,pose.angle,0,'YXZ')
   mill.g.updateMatrixWorld()
  })
 }
 // Macaws lift off from the verge when the race approaches.
 for(const d of [366,1960,2530,3130])for(let i=0;i<6;i++){
  const bird=actor(),pose=point(d+i*4,-13)
  const macaw=formaActor('jungle',bird.g,'Canal Scarlet Macaw',0,-.26,0,Math.PI,1.7,1.7,1.7)
  if(macaw)scene.add(bird.g)
  // Bind the open wing pose once, then flex the flight feathers about the body.
  const feathers=[]
  if(macaw)for(const {object} of macaw.levels){
   const position=object.geometry.attributes.position
   const rest=position.array.slice()
   feathers.push(angle=>{
    const c=Math.cos(angle),s=Math.sin(angle)
    for(let j=0;j<position.count;j++){
     const x=rest[3*j],span=Math.abs(x)-.13
     if(span<=0)continue
     position.setX(j,Math.sign(x)*(.13+c*span))
     position.setY(j,rest[3*j+1]+s*span)
    }
    position.needsUpdate=true
   })
  }
  if(!macaw){
   bird.part(0xe84024,0,0,0,.65,.55,1.55)
   bird.part(gold,0,.16,-.77,.49,.5,.5)
  }
  const wings=macaw?[]:flanks.map(s=>bird.part(i%2?0x188cbe:0xf9aa25,s*.68,0,0,1.3,.14,.77))
  const y=heightAt(pose.p.x,pose.p.z)
  moves.push((t,distance)=>{
   const delta=wrap(distance-d+length*.5)-length*.5-i*2
   const u=T.MathUtils.smoothstep(delta,-106,42)
   const lift=u*(1-T.MathUtils.smoothstep(delta,130,320))
   bird.g.position.copy(pose.p).addScaledVector(pose.right,-lift*17)
   bird.g.position.y=y+1.4+lift*(18+i*2)
   bird.g.rotation.y=pose.angle+1
   if(macaw){
    const flap=.9*Math.sin(t*16+i)*lift
    if(lift||macaw.userData.flying)for(const flex of feathers)flex(flap)
    macaw.userData.flying=lift>0
   }
   wings.forEach((w,k)=>w.rotation.z=flanks[k]*(.3+.9*Math.sin(t*16+i)*lift))
   bird.g.updateMatrixWorld()
  })
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 parts.forEach(([,color],i)=>batch.setColorAt(i,new T.Color(color)))
 batch.frustumCulled=false;scene.add(batch)
 return (t,distance=0)=>{
  for(const move of moves)move(t,distance)
  parts.forEach(([o],i)=>batch.setMatrixAt(i,o.matrixWorld))
  batch.instanceMatrix.needsUpdate=true
 }
}
