import * as T from 'three'
import {point,wrap} from './route.js'
import {islands,islandWidth} from './sole-map.js'

const cream=0xffecc4,red=0xe34f3c,teal=0x14746b,ink=0x183648,wood=0x8b5034,gold=0xffbb33
const colors=[red,teal,gold,0x459ad3,0xf18493,0x8446aa]

export function streetLife(scene,put,leaf,spire,buildings,place){
 const [piazza,cafes,flowers]=islands
 const cylinder=new T.CylinderGeometry(.5,.5,1,16)
 const {x:fx,z:fz}=point(piazza.center).p
 function tier(color,y,w,h){put(color,fx,y,fz,w,h,w,0,0,cylinder)}
 if(!place('Sole Festival Fountain',fx,0,fz)){
  tier(0xb46747,.18,18,.52)
  tier(cream,.75,16,1.1)
  tier(0x20b2d8,1.33,15,.14)
  tier(cream,3,2,6)
  tier(cream,4,8,.52)
  tier(0x38d4ee,4.32,7.6,.18)
  tier(gold,6,2.8,.55)
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16
   put(i%2?red:cream,fx+8.6*Math.sin(a),.48,fz+8.6*Math.cos(a),1.69,.34,.72,a)
   if(i%4===0)put(gold,fx+7.75*Math.sin(a),1.45,fz+7.75*Math.cos(a),.4,.4,.4,0,0,leaf)
  }
 }
 // Jets follow ballistic arcs from the upper bowl into the pool.
 const drops=new T.InstancedMesh(leaf,new T.MeshBasicMaterial({color:0x9cffff}),12*28)
 drops.frustumCulled=false
 scene.add(drops)
 const arms=[],dummy=new T.Object3D()
 function fan(x,z,yaw,i){
  const color=colors[i%6],skin=[0x955238,0xffc284,0xc17b4e][i%3]
  for(const s of [-1,1])put(ink,x+s*.14*Math.cos(yaw),.34,z-s*.14*Math.sin(yaw),.21,1,.34,yaw)
  put(color,x,1.12,z,.63,.77,.41,yaw)
  put(color,x-.36*Math.cos(yaw),1.04,z+.36*Math.sin(yaw),.18,.72,.2,yaw)
  put(skin,x,1.75,z,.51,.51,.5,yaw,0,leaf)
  put(i%3?wood:gold,x,1.96,z,.54,.16,.51,yaw)
  arms.push([x+.34*Math.cos(yaw),z-.34*Math.sin(yaw),yaw,i,color])
 }
 // Street furniture is in a local pavement frame. Positive u runs across
 // the road, positive v runs back towards approaching racers.
 function frame(d,x){
  const {p,angle}=point(d,x),c=Math.cos(angle),s=Math.sin(angle)
  const local=(u,v)=>[p.x+u*c+v*s,p.z-u*s+v*c]
  function part(color,u,y,v,w,h,l,tilt=0,geo){
   const [x,z]=local(u,v)
   put(color,x,y,z,w,h,l,angle,tilt,geo)
  }
  const prop=(name,turn=0)=>place(name,p.x,0,p.z,angle+turn)
  return {part,local,angle,p,prop}
 }
 function parasol(g,i){
  if(g.prop('Sole Cafe Set'))return
  const {part}=g
  part(wood,0,1.6,0,.12,3.2,.12)
  part(cream,0,.96,0,1.9,.15,1.9,0,cylinder)
  part(colors[i%6],0,3.13,0,4.7,1.35,4.7,0,spire)
  part(cream,0,2.48,0,4.46,.17,4.46,0,cylinder)
  for(const s of [-1,1]){
   part(wood,0,.36,s*1.35,.8,.66,.68)
   part(teal,0,.98,s*1.66,.8,.84,.14)
   part(cream,.37*s,1.19,0,.2,.3,.2,0,cylinder)
  }
 }
 function planters({part,prop},i){
  if(prop('Sole Flower Box'))return
  part(0xbf6340,0,.4,0,1.2,.93,3.7)
  part(cream,0,.87,0,1.3,.16,3.85)
  for(let j=0;j<6;j++){
   part(teal,0,1.13,j*.59-1.47,1.37,1,.95,0,leaf)
   part(colors[(i+j)%6],.2*Math.sin(j),1.55,j*.59-1.47,.72,.64,.78,0,leaf)
  }
 }
 function lamp({part,prop}){
  if(prop('Sole Piazza Lamp'))return
  part(ink,0,2.48,0,.16,5.1,.16)
  part(ink,0,.47,0,.52,1,.52)
  part(gold,0,4.86,0,.74,.15,.74)
  part(0xfff0a3,0,5.42,0,.6,1,.6)
  part(ink,0,6.17,0,1.25,.64,1.25,0,spire)
 }
 function scooter({part,prop},i){
  if(prop('Sole Scooter',Math.PI))return
  for(const v of [-.79,.79]){
   part(ink,0,.39,v,.32,.82,.82,0,leaf)
   part(cream,0,.4,v,.36,.48,.48,0,leaf)
  }
  part(colors[i%6],0,.73,0,.67,.56,1.63)
  part(ink,0,1.08,.38,.7,.2,1.1)
  part(colors[i%6],0,1.14,-.69,.74,1,.3)
  part(ink,0,1.64,-.64,1.06,.1,.13)
  part(cream,0,1.48,-.88,.35,.35,.21,0,leaf)
 }
 function bench({part,prop},side){
  if(prop('Sole Piazza Bench',side>0?Math.PI:0))return
  for(const v of [-1.25,1.25])part(ink,0,.38,v,.7,.76,.2)
  part(wood,0,.8,0,1,.18,3.4)
  for(const y of [1.1,1.46])part(wood,.48*side,y,0,.15,.26,3.4)
 }
 // Keep the entrances to the market and the sight line to the fountain open.
 for(const [a,b] of [[6,72],[205,458],[3040,3638]]){
  for(let d=a,i=0;d<b;d+=6,i++)for(const side of [-1,1]){
   if(side>0&&d>375&&d<491)continue
   const j=i+(side>0?3:0),width=islandWidth(d)
   const g=frame(d,side*(width+12.7))
   if(buildings.some(([x,z])=>Math.abs(g.p.x-x)<11&&Math.abs(g.p.z-z)<11))continue
   if(j%8===0)lamp(g)
   else if(j%8===1)bench(g,side)
   else if(j%8===2||j%8===6)planters(g,j)
   else if(j%8===3)scooter(g,i)
   else if(j%8===4&&d>205)parasol(g,i)
   else for(let k=0;k<3;k++)fan(...g.local(-side*1.48,k*1.16-1),g.angle-side*1.4,j+k)
  }
 }
 for(let i=0;i<10;i++)for(const side of [-1,1]){
  const g=frame(82+i*9,side*11.25)
  fan(...g.local(0,0),g.angle-side*1.38,i)
 }
 for(const {center,span} of islands){
  for(let t=-span+2;t<span;t+=2)for(const side of [-1,1]){
   const w=islandWidth(center+t)
   if(w<.25)continue
   const g=frame(center+t,side*(w-.17))
   g.part(t%4?cream:red,0,.15,0,.37,.38,2.45)
  }
  // Paired chevrons face the driver before the island's nose.
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const {local,angle,p}=frame(center-span-16+i*7,s*4.6)
   if(place('Sole Road Chevron',p.x,.025,p.z,angle))continue
   for(const a of [-1,1]){
    const [x,z]=local(a*.54,0)
    put(cream,x,.055,z,.28,.05,1.82,angle+a*.68)
   }
  }
 }
 // One side of the block has outdoor tables, the other a vaulted walkway.
 for(let t=-36;t<=36;t+=6){
  const d=cafes.center+t,g=frame(d,19.75)
  g.part(0xc25434,0,9,0,13,.85,8.2)
  for(const s of [-1,1]){
   g.part(cream,s*5.61,4,0,.96,8.4,.96)
   g.part(0xe4a45e,s*4.65,7,0,.72,3.7,.95,s*.7)
  }
  g.part(gold,0,8.26,0,1.1,.45,1.1,0,leaf)
  parasol(frame(d,-12.3),6+t/6)
 }
 for(let t=-32;t<=32;t+=8){
  const d=flowers.center+t,w=islandWidth(d)
  const stall=frame(d,-w+2.7)
  planters(stall,t+32)
  for(const v of [-2,2])stall.part(wood,0,1.6,v,.15,3.4,.15)
  for(let j=-2;j<=2;j++)stall.part(j%2?cream:red,0,3.25,j,4,.21,1,.18)
  const tree=frame(d,w-2.7)
  tree.part(wood,0,2.5,0,.53,5,.53)
  tree.part(teal,0,5,0,5.4,6,5.4,0,leaf)
  tree.part(0x85b940,0,6.7,0,4.7,4.1,4.7,0,leaf)
 }
 const waving=new T.InstancedMesh(new T.BoxGeometry(.19,.76,.19),new T.MeshLambertMaterial(),arms.length)
 waving.frustumCulled=false
 arms.forEach((v,i)=>waving.setColorAt(i,new T.Color(v[4])))
 scene.add(waving)
 const flock=new T.InstancedMesh(leaf,new T.MeshLambertMaterial(),14*3)
 flock.frustumCulled=false
 for(let i=0;i<flock.count;i++)flock.setColorAt(i,new T.Color(i%3?0xfff1de:0x78859b))
 scene.add(flock)
 let startled=-Infinity,near=false
 return (time,d)=>{
  const distance=piazza.center-wrap(d)
  if(distance<64&&distance>0&&!near)startled=time
  near=distance<64&&distance>0
  flock.visible=distance<175&&distance>-145
  if(flock.visible)for(let i=0;i<14;i++){
   const age=Math.max(0,time-startled-i*.035)
   const flight=age<6?6*Math.sin(age*Math.PI/6)/Math.PI:0
   const dir=i*2.4
   const r=7.6+flight*4
   const x=fx+r*Math.cos(dir),z=fz+r*Math.sin(dir)
   const y=1.56+flight*(3.6+i%4)+.09*Math.sin(time*5+i)
   const flap=flight ? .95*Math.sin(19*age+i) : -.36
   for(const s of [-1,0,1]){
    dummy.position.set(x,y,z)
    dummy.rotation.set(0,-dir-Math.PI/2,s*flap,'YXZ')
    dummy.translateX(s*(flight ? .43 : .17))
    if(s)dummy.scale.set(flight ? .95 : .3,.11,.44)
    else dummy.scale.set(.32,.33,.7)
    dummy.updateMatrix();flock.setMatrixAt(i*3+s+1,dummy.matrix)
   }
  }
  dummy.scale.setScalar(1)
  flock.instanceMatrix.needsUpdate=true
  arms.forEach(([x,z,yaw,i],j)=>{
   const a=.8*Math.sin(time*(4+i%4)+i)
   dummy.rotation.set(0,yaw,a,'YXZ')
   dummy.position.set(x,1.37,z);dummy.translateY(.34)
   dummy.updateMatrix();waving.setMatrixAt(j,dummy.matrix)
  })
  waving.instanceMatrix.needsUpdate=true
  for(let i=0;i<12;i++)for(let j=0;j<28;j++){
   const a=i*Math.PI/6,t=(j/28+time*.72)%1,r=3.55+3.46*t
   dummy.position.set(fx+r*Math.cos(a),4.34-3*t+11*t*(1-t),fz+r*Math.sin(a))
   dummy.rotation.set(0,0,0);dummy.scale.set(.24,.35,.24)
   dummy.updateMatrix();drops.setMatrixAt(i*28+j,dummy.matrix)
  }
  dummy.scale.setScalar(1)
  drops.instanceMatrix.needsUpdate=true
 }
}
