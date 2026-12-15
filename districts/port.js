import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {point,stations,extraWidth,course,deckOffset,deckHeight,length,interior,inSector,gap,forked,crossingBank,halfWidth,narrowing,layout} from '../route.js'

// Keep the shipping channel and the customs buildings clear of the generic skyline.
export const reserve=(x,z)=>x>58&&x<824&&z>-286&&z<277||
 x>674&&x<866&&z>-420&&z< -293||x>696&&x<861&&z>419&&z<512

const steel=0x45526d,ink=0x1b2740,amber=0xffac2c,sky=0x56e0f9,white=0xe5e8e4
const paint=[0xd84934,0x2685b0,0x309c99,0xe99531,0x415281]

export default function port({scene,put,clear,heightAt,place=()=>false}){
 // Forma origins are at the centre of the base, even for asymmetric spans.
 function along(p,angle,name,offset,y,sx=1){
  return place(name,p.x+Math.cos(angle)*offset,p.y+y,p.z-Math.sin(angle)*offset,angle,sx)
 }
 function frame(x,y,z,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  return (t,i,j,k,w,h,d,kind='box',tilt=0)=>put(t,x+c*i+s*k,y+j,z-s*i+c*k,w,h,d,a,kind,tilt)
 }
 function quay(x,z,w,d,y=1){
  if(!clear(x,z,Math.hypot(w,d)*.5))return false
  put(steel,x,(y-6)/2,z,w,y+6,d)
  for(const s of [-1,1]){
   put(amber,x,y+.05,z+s*(d/2-1),w,.12,1.2)
   for(let j=6;j<d;j+=19){
    const edge=x+s*w/2,at=z-d/2+j
    if(!place('Quay Rubber Fender',edge+s*.3,y-3.4,at,s*Math.PI/2,2.4/.94,4/1.73,2))
     put(ink,edge,y-1.4,at,1.4,4,2.4)
   }
  }
  return true
 }
 function shed(x,y,z,w,d,h){
  if(place('Dock Cold Store',x,y,z,0,(w+2)/29,(h+.55)/13.55,(d+4)/27.16))return
  put(steel,x,y+h/2,z,w,h,d)
  put(ink,x,y+h,z,w+2,1.1,d+2)
  for(const s of [-1,1]){
   put(sky,x,y+h-2,z+s*d/2,w,.78,.26)
   for(let a=-w/2+5;a<w/2;a+=9){
    put(ink,x+a,y+3,z+s*d/2,6,6,.37)
    put(amber,x+a,y+6,z+s*(d/2+1),6,.37,2)
   }
  }
 }
 // Landward cold store. Cantilevered eaves cover only the lower quay lane.
 // The elevated lane stays in the open between the waterside gantries.
 for(let d=894;d<=966;d+=6){
  const {p,angle}=point(d)
  if(along(p,angle,'Dock Customs Bay',-15.74,-14))continue
  const f=frame(p.x,p.y,p.z,angle)
  f(steel,-21,-4,0,20,20,8)
  f(ink,-11,3,0,.4,6,5.6)
  f(amber,-10.65,3,2.8,.57,6,.37)
  f(white,-15.8,7.36,0,30.7,.56,7.3)
  f(steel,-23,10.36,0,15,5.47,8.5)
  f(sky,-15.4,10.4,0,.29,1,7.3)
  f(ink,-23,13.4,0,16,.68,8.5)
  f(sky,-5.7,7,0,6.6,.15,.52)
  f(amber,-.41,7.36,0,.44,.67,7.3)
  if(d%12===6)f(white,-24,14.4,0,3.8,1.5,3.8,'cylinder')
 }
 // Separate pier foundations follow the actual height of every crane on the water.
 for(let d=9,i=0;d<length;d+=17,i++){
  if(d<=310||i%5===2||i%3||forked(d)||interior(d)||inSector(d)||gap(d)||
   crossingBank(d)||course.rails.some(mark=>Math.abs(stations(mark)-d)<18))continue
  const {p,angle}=point(d,24+extraWidth(d))
  if(p.y<=0)continue
  const depth=p.y>4?25.9:24
  // The model's long axis is X. Match the deck surface below the bollards.
  if(!place('Dock Crane Pier',p.x,-5.5,p.z,angle+Math.PI/2,depth/25.9,(p.y+3)/9.85,1))
   put(ink,p.x,(p.y-8)/2,p.z,13.9,p.y+3,depth,angle)
 }
 // The crate shortcut passes under an outbound inspection gantry. The other
 // road stays in the open, with the old breakable crates and merge untouched.
 for(let t=12;t<=108;t+=12){
  const d=layout.cut+t,{p,angle}=point(d)
  const f=frame(p.x,p.y,p.z,angle),edge=halfWidth+.9-narrowing(d)
  // Centreline of post to warning light spans eight metres in the asset.
  const span=(edge-1.69)/8
  if(along(p,angle,'Port Inspection Arm',-edge+3.8015*span,0,span))continue
  f(steel,-edge,2.4,0,.62,9,.68)
  f(amber,-edge,2.07,0,.73,1.52,.79)
  f(ink,-(edge+1.6)/2,7.05,0,edge-1.25,.56,1.2)
  f(sky,-(edge+1.6)/2,6.7,0,edge-2.25,.12,.65)
  f(amber,-1.69,7,0,.42,.68,1.26)
 }
 // Matching foundations where the upper container road moves away from shore.
 for(let d=790;d<1105;d+=6){
  const {p,angle}=point(d,deckOffset(d)+4.75)
  const ground=heightAt(p.x,p.z)
  if(ground<p.y-1&&deckHeight(d)>1)put(ink,p.x,(p.y+ground)/2-1.2,p.z,9,p.y-ground+2.4,7,angle)
 }
 // Rail terminals cap the four elevated lines, with stepped quays below the platforms.
 for(const mark of course.rails){
  const {p,angle}=point(stations(mark),170)
  const h=p.y+14+(mark===835?10:0)
  if(!quay(p.x,p.z,47,45))continue
  if(place('Dock Rail Terminal',p.x,1,p.z,angle,1,(h+8.5)/22.5,1))continue
  const f=frame(p.x,1,p.z,angle)
  f(steel,7,h/2-1,0,29,h-1,24)
  f(ink,15,h+3,0,14,9,24)
  f(white,0,h+8,0,44,1,27)
  for(const s of [-1,1]){
   f(sky,0,h+7,s*12.9,43,.71,.37)
   f(amber,-16,h/2+3,s*10,1.35,h+7,1.35)
   for(let i=3;i<h-3;i+=4)f(sky,7,i,s*12,24,.75,.32)
  }
 }
 // Reclamation piers around the existing shoal. A marked waterway leads to the dry docks.
 for(const x of [342,450,558])for(const z of [-75,35,145])quay(x,z,108,110,5)
 for(let i=0;i<3;i++){
  const x=344+i*107
  shed(x,5,-65,78,59,13+i*4)
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const h=3+3*((i+j*3+k)%4)
   const color=paint[(i*3+j+k)%5],cx=x-34+22*j,cz=112+17*k
   if(!place('Dock Yard Freight Block',cx,5,cz,0,1,h/9.02,1,new T.Color(color).lerp(new T.Color(0xffffff),.4)))
    put(color,cx,5+h/2,cz,19,h,13)
  }
  if(place('Dock Transfer Crane',x,5,93)){
   // Extend the two 19 m rails to 148 m without doubling their centres.
   for(const s of [-1,1])for(const end of [-1,1])put(steel,x+s*36,6,93+end*41.75,6,2,64.5)
   continue
  }
  for(const s of [-1,1]){
   put(amber,x+s*36,22,93,3,34,4)
   put(steel,x+s*36,6,93,6,2,148)
  }
  put(amber,x,39,93,87,3.5,6)
  put(sky,x,38,96,81,.5,.5)
  put(ink,x,32,93,9,11,4)
  put(paint[i],x,25,93,18,4,5)
 }
 // Tank farm and pipe bridge, overlooking the southern ramp.
 if(quay(675,158,126,84,5)){
  for(const x of [643,682,720])for(const z of [138,175]){
   if(place('Dock Tank Farm',x,5,z))continue
   put(white,x,15,z,27,20,27,0,'cylinder')
   put(paint[0],x,22,z,27.3,1.65,27.3,0,'cylinder')
   put(steel,x,26,z,27,3,27,0,'cone')
  }
  if(place('Dock Pipe Trestle',628.5,5,116,0,19/19.36)){
   for(let i=1;i<6;i++)place('Dock Pipe Trestle',628.5+19*i,5,116,0,19/19.36)
  }else{
   for(const x of [621,678,730])put(amber,x,9,116,1,8,1)
   put(amber,676,13,116,114,1.1,1.1)
  }
 }
 // Pilot launch circling in the channel, always outside the freighter's swept path.
 const launch=new T.Group()
 // The bow points along +Z, while the animated frame travels along -Z.
 if(!formaActor('port',launch,'Port Pilot Launch',0,-.95,0,Math.PI,4/2.04,2,11/5.094)){
  const hull=new T.BoxGeometry()
  for(const [color,y,w,h,d] of [[white,0,4,1.9,11],[amber,1.36,3,1.7,5],[ink,2.39,2.9,.7,4.7],[white,2.9,3.5,.4,5.6]]){
   const m=new T.Mesh(hull,new T.MeshLambertMaterial({color}))
   m.position.y=y;m.scale.set(w,h,d);launch.add(m)
  }
 }
 scene.add(launch)
 return time=>{
  const a=time*.13
  launch.position.set(412+103*Math.cos(a),-1.9+.15*Math.sin(time*3),-214+41*Math.sin(a))
  launch.rotation.y=Math.atan2(103*Math.sin(a),-41*Math.cos(a))
 }
}
