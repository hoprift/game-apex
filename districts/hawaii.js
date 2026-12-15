import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {point} from '../route.js'

// Each hillside neighbourhood follows its own street grid.
const blocks=[
 [-115,-32,-191,-52,25],[570,718,-454,-395,24],
 [740,846,-425,-344,24],[870,943,-353,-251,23],
 [476,557,-28,74,24],[851,940,208,353,26],
 [455,626,448,493,27],[80,176,348,413,25]
]
export function reserve(x,z){
 return blocks.some(([a,b,c,d])=>x>a-15&&x<b+15&&z>c-15&&z<d+15)
}

export default function breakers({scene,heightAt,clear,put,place=()=>false}){
 const wood=0x875032,cream=0xffeed2,sea=0x117d87,shadow=0x294650,reed=0xbe814a
 const paint=[0xf68756,0xf7cb63,0x68cec2,0xec6b63,0xffdd9d]
 function frame(x,y,z,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  return (color,u,v,w,b,h,l,kind='box',tilt=0)=>
   put(color,x+c*u+s*w,y+v,z-s*u+c*w,b,h,l,a,kind,tilt)
 }
 function cottage(x,y,z,a,i,h){
  const f=frame(x,y,z,a)
  // The cottage includes its own porch. Taller homes retain full storeys below it.
  const lower=Math.max(0,h-4.8)
  const roof=place('Hawaii Beach Cottage',x,y+lower,z,a,15.2/5.97,(h+3.2-lower)/3.812,13/5.184)
  if(roof&&!lower)return
  if(roof)h=lower
  f(paint[i%5],0,h/2,0,13,h,10)
  if(!roof){
   f(cream,0,h,0,15,.35,12)
   f([sea,reed,0xb44832][i%3],0,h+1.6,0,15.2,3.2,12.2,'roof')
  }
  for(const s of [-1,1]){
   for(let j=2.2;j<h;j+=3.8){
    f(shadow,0,j,s*5.04,11,1.58,.22)
    f(shadow,6.53*s,j,0,.24,1.58,8)
    f(cream,0,j-.94,s*5.4,13,.24,1.45)
   }
  }
  if(place('Breakers Beach Veranda',x+Math.sin(a)*6.32,y,z+Math.cos(a)*6.32,a))return
  for(const s of [-1,1])f(wood,4.8*s,1.55,6.5,.31,3.1,.31)
  f(cream,0,3.21,6,12,.3,2.7)
  f(wood,0,1.43,5.25,2.14,2.86,.19)
 }
 for(const [a,b,c,d,step] of blocks){
  for(let x=a,i=0;x<=b;x+=step,i++)for(let z=c,j=0;z<=d;z+=step,j++){
   const px=x+j%2*4,pz=z+(i%3)*2
   if(!clear(px,pz,13))continue
   const ys=[heightAt(px,pz)]
   for(const u of [-8,8])for(const w of [-8,8])ys.push(heightAt(px+u,pz+w))
   const lo=Math.min(...ys),hi=Math.max(...ys)
   if(lo< -1.6||hi-lo>10)continue
   const f=frame(px,hi,pz,c<0?0:Math.PI),k=i*7+j*3
   f(0x986c4c,0,(lo-hi)/2-1,0,18,hi-lo+2,18)
   f(0xe4b879,0,.08,0,18.3,.24,18.3)
   cottage(px,hi+.2,pz,c<0?0:Math.PI,k,4.6+3.8*(k%3))
  }
 }

 // The lower route cuts through a canoe shed beneath the exposed surf deck.
 for(let i=0;i<9;i++){
  const {p,angle}=point(996+8*i)
  const f=frame(p.x,p.y,p.z,angle)
  f(wood,4.5,-.87,0,8.9,1.8,8.35)
  const at=offset=>point(996+8*i,offset).p
  const shed=at(-1),rack=at(4.35)
  if(!place('Breakers Canoe Shed',shed.x,p.y,shed.z,angle)){
   for(const x of [-10.45,.81,8.16]){
    f(wood,x,2.94,0,.47,7.17,.47)
    f(cream,x,6.3,0,.64,.41,8.4)
   }
   f(wood,-1,6.55,0,20,.43,.63)
   for(const s of [-1,1]){
    f(sea,-1+5*s,7.88,0,10.66,.35,8.45,'box',-.24*s)
    f(cream,-1+5*s,7.65,0,10.7,.35,.46,'box',-.24*s)
   }
  }
  if(place('Breakers Canoe Rack',rack.x,p.y+.03,rack.z,angle-Math.PI/2,7.88/3.597,2.4,2.35))continue
  for(let j=0;j<3;j++){
   const y=1.2+j*1.52
   f(cream,4.35,y-.46,0,7.8,.22,.33)
   f(paint[(i+j)%5],4.35,y,0,3.22,1.06,9.3,'tree')
   f(shadow,4.35,y+.24,0,1.93,.7,6.8,'tree')
  }
 }

 // Sheltered west basin at Surf Pier. The broad walkway links both ends of the market.
 function jetty(x,z,w,l){
  if(w===18&&place('Breakers Stilt Platform',x,-7.77,z))return
  if(w!==18){
   const span=Math.max(w,l),width=Math.min(w,l),n=Math.ceil(span/12)
   // Deck boards sit 0.658 above the origin, below the mooring posts.
   for(let i=0;i<n;i++){
    const offset=span*((i+.5)/n-.5)
    if(!place('Surf Pier Finger Dock',x+(w>l?offset:0),-2.024,z+(w>l?0:offset),
     w>l?Math.PI/2:0,width/1.643,3,span/n/4))break
    if(i===n-1)return
   }
  }
  put(reed,x,-.36,z,w,.62,l)
  for(const s of [-1,1])for(let n=0;n<Math.max(w,l);n+=6){
   const u=w>l?n-w/2+.5:s*(w/2-.4),v=w>l?s*(l/2-.4):n-l/2+.5
   put(wood,x+u,-3,z+v,.53,7.2,.53)
  }
 }
 jetty(-47,101,7,188)
 for(let i=0;i<7;i++){
  const z=24+i*26
  jetty(-59,z,18,16)
  cottage(-59,0,z,Math.PI/2,i,4.8)
  jetty(-84,z,32,3)
 }
 jetty(-26,38,34,4)
 jetty(-11,170,67,4)
 // Two independently bobbing outrigger hulls per slip, moored clear of the race line.
 const boats=Array.from({length:14},(_,i)=>formaActor('hawaii',scene,'Surf Pier Outrigger',
  -77.25-14*(i%2),-2.3,31+26*Math.floor(i/2),0,1.74,1.92,1.92))
 if(boats[0])return time=>{
  boats.forEach((boat,i)=>{
   const phase=time*1.6+i*2.7
   boat.position.y=-2.3+.17*Math.sin(phase)
   boat.rotation.set(.04*Math.sin(phase),.06*Math.cos(phase),.07*Math.cos(phase))
  })
 }
 const flotilla=new T.InstancedMesh(new T.SphereGeometry(.5,8,6),new T.MeshLambertMaterial({flatShading:true}),42)
 const dummy=new T.Object3D(),sizes=[[2.1,1.42,8.6],[.51,.59,6.2],[2.65,.21,.53]]
 flotilla.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<42;i++)flotilla.setColorAt(i,new T.Color(i%3===0?paint[(i/3)%5]:cream))
 flotilla.frustumCulled=false
 scene.add(flotilla)
 return time=>{
  for(let i=0;i<14;i++){
   const phase=time*1.6+i*2.7
   for(let k=0;k<3;k++){
    dummy.position.set(-78-14*(i%2)+(k===1?2.16:k===2?1:0),-1.74+.17*Math.sin(phase)+(k===2?.29:0),31+26*Math.floor(i/2))
    dummy.rotation.set(.04*Math.sin(phase),.06*Math.cos(phase),.07*Math.cos(phase))
    dummy.scale.set(...sizes[k])
    dummy.updateMatrix();flotilla.setMatrixAt(i*3+k,dummy.matrix)
   }
  }
  flotilla.instanceMatrix.needsUpdate=true
 }
}
