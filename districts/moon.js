import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {point} from '../route.js'

// Each terrace has a pair of pressurised stations and an enclosed freight line.
const campuses=[
 [91,47,3,0],[107,-120,3,1],[440,-244,4,0],[622,-201,3,2],
 [821,-390,3,1],[922,-212,2,2],[486,53,4,2],[553,281,3,1],
 [282,230,3,2],[358,461,3,0],[784,497,3,1],[-163,118,2,1]
]
const step=60
export function reserve(x,z){
 return campuses.some(([a,b,n])=>Math.abs(z-b)<26&&x>a-26&&x<a+(n-1)*step+26)
}

export default function moon({scene,heightAt,put,clear,place=()=>false}){
 const ink=0x192644,steel=0x687d9c,ice=0xe0ebfa,glass=0x215079
 const cyan=0x49fbff,gold=0xffad33,green=0x53c596
 const ferries=[]
 const round=(c,x,y,z,w,h)=>put(c,x,y,z,w,h,w,0,'cylinder')
 const stations=['Lunar Hydroponics','Lunar Tank Station','Lunar Solar Observatory']
 function stationFallback(px,z,kind,rail,foot){
  const h=rail-foot
  const tone=[green,gold,cyan][kind]
  // Lower decks taper into the crater wall. Floor lights mark the freight level.
  round(steel,px,foot+h/2,z,31,h)
  round(ink,px,rail+2,z,33,5)
  round(tone,px,rail+.35,z,33.2,.51)
  round(ice,px,rail+4.8,z,34,1.15)
  for(let k=0;k<10;k++){
   const a=2*Math.PI*k/10
   put(glass,px+15*Math.sin(a),rail-3,z+15*Math.cos(a),3,8,2,a)
  }
  if(!kind){
   // Stepped turquoise glazing reveals illuminated hydroponic beds at the base.
   for(let k=0;k<5;k++){
    const w=29-k*k*1.21
    round(k%2?0x65d4b8:0x47a993,px,rail+6.6+k*2.7,z,w,2.75)
    round(ice,px,rail+7.86+k*2.7,z,w+.6,.3)
   }
   for(let k=0;k<10;k++){
    const a=2*Math.PI*k/10
    put(0x9fe451,px+14.2*Math.sin(a),rail+6,z+14.2*Math.cos(a),5,1.4,1,a)
   }
  }else if(kind===1){
   for(const dx of [-7,7])for(const dz of [-6,6]){
    round(ice,px+dx,rail+13,z+dz,10,16)
    for(const y of [8,17,21])round(y===17?gold:ink,px+dx,rail+y,z+dz,10.45,1.24)
    round(steel,px+dx,rail+22,z+dz,4,1.5)
   }
  }else{
   round(ice,px,rail+16,z,14,22)
   round(ink,px,rail+28,z,23,6)
   round(cyan,px,rail+28,z,23.5,2.1)
   round(ice,px,rail+31.7,z,25,1.5)
   round(steel,px,rail+39,z,.84,15)
   round(gold,px,rail+47,z,1.55,1.63)
   for(const s of [-1,1])for(let a=-2;a<=2;a++)
    put(0x273b98,px+11*s,rail+12,z+4*a,7.8,.45,3.8,0,'box',s*.34)
  }
 }
 for(const [x,z,n,shift] of campuses){
  if(!clear(x+(n-1)*step/2,z,12))continue
  const span=(n-1)*step
  const ground=[]
  for(let u=-16;u<=span+16;u+=4){
   for(let v=-16;v<=16;v+=4)ground.push(heightAt(x+u,z+v))
  }
  const rail=Math.max(...ground)+3
  let prev=null
  for(let j=0;j<n;j++){
   const px=x+j*step,kind=(j+shift)%3
   if(!clear(px,z,21)){prev=null;continue}
   const foot=heightAt(px,z)-21
   // All three assemblies put the freight level eight metres above their base.
   if(place(stations[kind],px,rail-8,z)){
    if(foot<rail-8)round(steel,px,(foot+rail-8)/2,z,31,rail-8-foot)
   }else stationFallback(px,z,kind,rail,foot)
   if(prev!==null){
    const mx=(px+prev)/2
    const base=heightAt(mx,z)-5
    if(place('Lunar Transfer Span',mx,rail-15,z,0,29/28)){
     if(base<rail-15)put(steel,mx,(base+rail-15)/2,z,4,rail-15-base,5)
    }else{
     put(ink,mx,rail-2,z,step,4,7)
     put(ice,mx,rail,z,step,.54,7.55)
     for(const s of [-1,1])put(cyan,mx,rail-.66,z+s*3.55,step,.36,.25)
     put(steel,mx,(rail+base)/2-1,z,4,rail-base-1,5)
    }
    ferries.push([mx,rail+.35,z])
   }
   prev=px
  }
 }

 // At the turn under the inverted magnetic rail, leave the rolling ring clear.
 for(let d=987;d<=1095;d+=4){
  const {p,angle}=point(d,-4.75)
  if(place('Moon Maglev Gallery',p.x,p.y-.32,p.z,angle,1.08,1.05,.86))continue
  function local(c,x,y,w,h,l){
   put(c,p.x+Math.cos(angle)*x,p.y+y,p.z-Math.sin(angle)*x,w,h,l,angle)
  }
  local(ink,0,6.32,11,.73,5.25)
  local(steel,-5.51,2.55,.91,7.43,5.39)
  local(glass,-4.99,2.82,.22,2.8,4.92)
  local(cyan,-4.86,1.51,.18,.21,4.9)
  if((d-987)%12===0){
   local(ice,4.85,2.83,.41,6.5,1.1)
   local(ice,-4.9,2.83,.38,6.5,1.1)
   local(gold,0,5.84,10.1,.22,1.1)
  }else local(cyan,0,5.86,1,.2,3.9)
 }
 // Lighted airlocks at the two ends of the laboratory, away from both jumps.
 for(const d of [1358,1369,1594,1605]){
  const {p,angle}=point(d)
  if(place('Moon Lab Airlock',p.x,p.y,p.z,angle))continue
  put(ice,p.x,p.y+8.45,p.z,24,1.15,3.2,angle)
  put(cyan,p.x,p.y+7.82,p.z,20,.17,3.24,angle)
  for(const s of [-1,1]){
   const q=point(d,s*10.91).p
   put(steel,q.x,q.y+3.45,q.z,2.32,9,3.2,angle)
   put(gold,q.x,q.y+3.9,q.z,2.41,.63,3.35,angle)
  }
 }
 if(!ferries.length)return
 const pods=ferries.map(([x,y,z])=>formaActor('moon',scene,'Lunar Transit Pod',x,y,z))
 if(pods[0])return time=>{
  pods.forEach((pod,i)=>{pod.position.x=ferries[i][0]+9.8*Math.sin(time*.82+i*1.38)})
 }
 const parts=[[gold,0,1.12,0,5.73,2.1,3.4],[glass,0,2.57,0,4.85,.94,3.24],[ice,0,3.21,0,5.29,.35,3.43]]
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),ferries.length*parts.length)
 mesh.frustumCulled=false
 scene.add(mesh)
 const obj=new T.Object3D()
 for(let i=0;i<mesh.count;i++)mesh.setColorAt(i,new T.Color(parts[i%parts.length][0]))
 return time=>{
  ferries.forEach(([x,y,z],i)=>{
   const offset=9.8*Math.sin(time*.82+i*1.38)
   parts.forEach(([,dx,dy,dz,w,h,l],k)=>{
    obj.position.set(x+offset+dx,y+dy,z+dz)
    obj.scale.set(w,h,l);obj.updateMatrix()
    mesh.setMatrixAt(i*parts.length+k,obj.matrix)
   })
  })
  mesh.instanceMatrix.needsUpdate=true
 }
}
