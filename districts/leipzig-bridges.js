import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {course,point,halfWidth,narrowing,wrap} from '../route.js'

const sides=[-1,1]
const navy=0x203758,teal=0x287a76,cream=0xf6e6c6,gold=0xffc33e,brick=0xb65a40

// Continuous, solid viaducts follow the same cross sections as the car.
// The shoulders continue over the two waterways even at the shortcut.
export default function bridges({scene,put,sign,tree,place=()=>false}){
 const vertices=[],rgb=[],tint=new T.Color()
 function quad(a,b,c,d,paint){
  tint.set(paint)
  for(const p of [a,b,c,a,c,d]){
   vertices.push(p.x,p.y,p.z)
   rgb.push(tint.r,tint.g,tint.b)
  }
 }
 const at=(d,x,y)=>{
  const {p}=point(d,x)
  p.y+=y
  return p
 }
 const width=d=>halfWidth-narrowing(d)
 for(const [center,span] of course.hills){
  const river=center===2476||center===3450
  const edge=center===2476?11.2:center===3450?11.25:0
  const arch=center===944||center===1610
  const start=center-span,end=center+span
  function section(d){
   const w=width(d),r=Math.max(edge,w+.85)
   const {p,angle}=point(d)
   return sides.map(s=>{
    const location=(x,y)=>new T.Vector3(p.x+s*x*Math.cos(angle),p.y+y,p.z-s*x*Math.sin(angle))
    const margin=arch||river||center===4030?1.34:p.y+1
    return [location(w-.1,-.04),location(r,-.04),location(r,-.35),location(r,-.59),
            location(r-.18,-.59),location(r-.18,-margin)]
   })
  }
  let prev=section(start)
  for(let d=start+1;d<=end;d++){
   const next=section(d)
   for(let i=0;i<2;i++){
    const a=prev[i],b=next[i]
    const colors=[0xbba88c,cream,arch?0x206198:teal,navy,arch?0x637687:0xa98462]
    for(let k=0;k<5;k++)quad(a[k],b[k],b[k+1],a[k+1],colors[k])
   }
   quad(prev[0][5],next[0][5],next[1][5],prev[1][5],navy)
   prev=next
  }
  for(let d=center;d<end;d+=18)for(const step of (d===center?[1]:sides)){
   const m=center+step*(d-center),{p,angle}=point(m)
   if(p.y<1.6)continue
   if(arch||river||center===4030){
    if(river&&Math.abs(m-center)<31||center===4030&&Math.abs(m-center)<25)continue
    for(const s of sides){
     const u=at(m,s*7,0)
     if(place('Elster Viaduct Bearing',u.x,-.55,u.z,angle,1,(u.y-.7)/11.39,1))continue
     put(0xac9f92,u.x,(u.y-1.6)/2,u.z,2.4,u.y,3.8,angle)
     put(cream,u.x,u.y-1.75,u.z,5.9,1,4,angle)
     put(navy,u.x,.18,u.z,3.5,1.5,4.4,angle)
    }
   }else{
    for(const s of sides){
     const u=at(m,s*(width(m)+.65),0)
     put(0x91694c,u.x,(u.y-1)/2,u.z,.96,u.y,1.28,angle)
    }
   }
  }
  if(river)continue
  for(let d=start;d<end;d+=6){
   for(const s of sides){
    const x=s*(width(d)+.44),u=at(d,x,.48)
    if(u.y<1.4)continue
    const b=at(d+6,s*(width(d+6)+.44),.88)
    const top=u.clone()
    top.y+=.4
    const v=b.clone().sub(top),r=top.lerp(b,.5)
    const yaw=Math.atan2(-v.z,v.x),tilt=Math.atan2(v.y,Math.hypot(v.x,v.z))
    const red=center===3675||center===4030
    if(red&&place('Elster Red Handrail',r.x,r.y-1.04,r.z,yaw,v.length()/6,1,1,undefined,tilt))continue
    put(navy,u.x,u.y,u.z,.18,1.18,.24)
    put(red?0xda203b:cream,r.x,r.y,r.z,v.length()+.04,.21,.21,yaw,'box',tilt)
   }
  }
 }

 // The Elster arm runs below the park jump and the tram viaduct. Each pair
 // of points is a surveyed cross section, shared with the park at z = 35.
 const banks=[
  [552,35,601,35],[544,21,597,5],[509,17,532,-31],[442,16,441,-35],
  [376,22,374,-29],[300,28,291,-24],[225,27,217,-21],[149,32,128,-13],
  [118,87,72,49],[89,160,40,120],[36,209,8,157],[-50,217,-50,163],
  [-164,213,-161,159],[-330,239,-330,172]
 ]
 const curve=side=>new T.CatmullRomCurve3(banks.map(row=>new T.Vector3(row[side],-.23,row[side+1])))
 const west=curve(0),east=curve(2)
 let a=west.getPoint(0),b=east.getPoint(0)
 const bank=(p,q,side,from,to,y,h,color)=>{
  const tangent=q.clone().sub(p).normalize()
  const shift=(v,x,r)=>new T.Vector3(v.x-side*tangent.z*x,
   v.x>253&&v.x<417?Math.min(r,-.12):r,v.z+side*tangent.x*x)
  quad(shift(p,from,y),shift(q,from,y),shift(q,to,h),shift(p,to,h),color)
 }
 for(let i=1;i<=180;i++){
  const u=west.getPoint(i/180),v=east.getPoint(i/180)
  quad(a,b,v,u,0x339fa9)
  for(const [r,t,side] of [[a,u,-1],[b,v,1]]){
   bank(r,t,side,0,1.3,-.23,-.27,0x71d2c3)
   bank(r,t,side,1.3,1.3,-.35,.2,0xa08565)
   bank(r,t,side,1.3,5,.2,.2,0xdac6a0)
   bank(r,t,side,5,5,.2,-.55,0x7d6856)
  }
  if(i%2===0){
   const k=.48+.31*Math.sin(i*12.39),pos=a.clone().lerp(b,k)
   put(0x9ae5d8,pos.x,-.2,pos.z,1.1+i%5,.025,.21,Math.atan2(a.z-u.z,u.x-a.x))
  }
  a=u;b=v
 }
 // Stay clear of the racing line when the canal crosses the launch ramp.
 for(const d of [2196,4020]){
  const h=d===2196?4:3
  for(let j=-h;j<=h;j++){
   const m=d+j*11,{p,angle}=point(m)
   if(d===2196&&place('Elster Launch Ramp Deck',p.x,-1.2,p.z,angle))continue
   if(d===2196)put(0x365966,p.x,-.66,p.z,27,1.1,11.3,angle)
   for(const s of sides){
    const r=at(m,s*13.4,0)
    put(teal,r.x,r.y+.46,r.z,.4,1.16,11.3,angle)
    put(gold,r.x,r.y+1.12,r.z,.41,.13,11.3,angle)
   }
  }
 }
 // The tram has a dedicated steel bridge across the western arm.
 if(!place('Elster Tram Crossing',-19,-1.2,190)){
  put(teal,-19,-.65,190,12,1.1,75)
  for(const x of [-24.5,-13.5])put(navy,x,.4,190,.34,1,75)
 }
 for(let z=138;z<245;z+=9)tree(112,z,10+Math.sin(z)*3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 const structure=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 structure.name='Leipzig · Elster & Viadukte'
 scene.add(structure)

 // The old brick warehouses face a timber landing at the canal bend.
 for(const x of [165,201,237]){
  if(place('Elster Brick Warehouse',x,-.4,-54))continue
  put(brick,x,8,-54,34,17,28)
  put(navy,x,19,-54,36,6,31,0,'roof')
  for(const z of [-40,-68]){
   for(const y of [3,9,14])for(let i=-12;i<=12;i+=6){
    put(navy,x+i,y,z,4,3.8,.4)
    put(cream,x+i,y-1.91,z,4.7,.32,.6)
    put(0x608c9d,x+i,y,z,.17,3.7,.55)
   }
  }
 }
 if(!place('Elsterkai Warehouse Crest',202,11,-39.2)){
  sign('ELSTERKAI',202,13,-39.55,24,4)
 }
 for(let i=0;i<13;i++){
  const x=148+i*9
  if(!place('Elsterkai Timber Landing',x,0,-21)){
   put(0x87573e,x,.45,-21,9,.56,6)
  }
  if(!place('Elster Quay Post',x,0,-18,0,1,1.68,1)){
   put(navy,x,1,-18,.4,2,.4)
   put(cream,x,2,-18,.47,.3,.47)
  }
  tree(x,-32,7+i%3)
 }
 for(let i=0;i<6;i++){
  const x=161+i*15
  if(place('Elster Canal Lighter',x,-.24,-13))continue
  put(i%2?gold:brick,x,.12,-13,11,.72,2.7)
  put(cream,x,.58,-13,10,.21,2.2)
  put(teal,x+1,1.22,-13,5,1.18,2)
 }
 for(const s of sides)for(let i=0;i<8;i++){
  const d=2120+9*i,{p,angle}=point(d,s*15)
  if(place('Elster Canal Banner',p.x,-.5,p.z,angle+.36,2,2.6,1))continue
  put(navy,p.x,4,p.z,.18,9,.18)
  put(i%2?gold:teal,p.x,6,p.z,2.2,5,.16,angle+.36)
 }
 for(let x=385;x<535;x+=12)tree(x,-42,10+Math.sin(x)*2)

 // A small passenger launch shuttles between the quays, below the tram.
 const boat=new T.Group()
 scene.add(boat)
 function hull(color,x,y,z,w,h,l){
  const obj=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshLambertMaterial({color}))
  obj.position.set(x,y,z);boat.add(obj)
 }
 if(!formaActor('leipzig',boat,'Elster Passenger Launch',0,-.19,0,0,1.6,1.45,1.7)){
  hull(navy,0,.26,0,3.6,.9,12)
  hull(cream,0,.88,0,3.8,.52,12)
  hull(0x397599,0,1.8,0,3.35,1.5,8)
  hull(cream,0,2.63,0,3.64,.25,9)
  hull(brick,0,2.98,2,1.1,.68,1.1)
 }
 return (t,d)=>{
  boat.visible=wrap(d)>3470||wrap(d)<230
  const a=t*.115
  boat.position.set(-140+89*Math.sin(a),.04*Math.sin(t*2),186+9*Math.cos(a))
  boat.rotation.y=Math.atan2(89*Math.cos(a),-9*Math.sin(a))
 }
}
