import * as T from 'three'
import {length,point} from '../route.js'

export default function santorini({scene,put,heightAt,clear}){
 const white=0xfff9e9,blue=0x0957ba,navy=0x0f355f,pink=0xe53a7a,stone=0xb9a68e,wood=0x93542d
 const lime=[white,0xfffcfa,0xffdeb7,0xf7f8ff,0xe8f7ff,0xffeca3,white]
 const tau=Math.PI*2,occupied=[],rotors=[]
 function frame({x,y,z},a){
  const c=Math.cos(a),s=Math.sin(a)
  return (color,u,v,w,b,h,l,k='box',tilt=0)=>
   put(color,x+c*u+s*w,y+v,z-s*u+c*w,b,h,l,a,k,tilt)
 }
 // Elevate the whole terrace from the highest corner and bury the footing in the slope.
 function plot(p,a,r=8){
  if(!clear(p.x,p.z,r)||occupied.some(([x,z,b])=>(x-p.x)**2+(z-p.z)**2<(b+r)**2))return
  const heights=[heightAt(p.x,p.z)]
  for(let i=0;i<8;i++)heights.push(heightAt(p.x+r*Math.cos(i*tau/8),p.z+r*Math.sin(i*tau/8)))
  const high=Math.max(...heights),low=Math.min(...heights)
  if(heights[0]<-2.6||high-low>17||high< -1.7)return
  occupied.push([p.x,p.z,r])
  const center=new T.Vector3(p.x,high+.25,p.z),f=frame(center,a)
  f(stone,0,(low-high)/2-1.6,0,r*1.41,high-low+3.2,r*1.41)
  f(white,0,0,0,r*1.43,.34,r*1.43)
  return {f,center}
 }
 const domeGeo=new T.SphereGeometry(1,14,7,0,tau,0,Math.PI/2)
 const domeMat=new T.MeshLambertMaterial({color:blue,flatShading:true})
 function chapel(f,p){
  f(white,0,4.5,0,12,9,13)
  f(blue,0,9,0,12.3,.3,13.3)
  f(white,0,10,0,10,2,10,'cylinder')
  const dome=new T.Mesh(domeGeo,domeMat)
  dome.position.copy(p);dome.position.y+=11;dome.scale.set(5.5,5,5.5);scene.add(dome)
  f(white,0,17,0,.4,3.8,.4);f(white,0,17.4,0,2.1,.42,.4)
  f(blue,0,2.3,6.6,3,4.6,.25)
  for(const s of [-1,1])for(const w of [-3,0,3]){
   f(navy,s*6.05,5,w,.2,3,1.3)
   f(blue,s*6.1,3.4,w,.3,.28,1.85)
  }
 }
 function mill(f,p,a){
  f(white,0,6,0,8.5,12,8.5,'cylinder')
  f(wood,0,14,0,9.3,4.3,9.3,'cone')
  f(blue,0,1.7,4.18,1.7,3.5,.32)
  const hub=new T.Group()
  hub.rotation.y=a;hub.position.copy(p);hub.translateZ(5);hub.position.y+=10
  scene.add(hub)
  const rotor=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),17)
  const t=new T.Object3D()
  for(let i=0;i<17;i++){
   const j=i%8*tau/8,sail=i>=8
   t.rotation.z=j;t.position.set(0,0,sail?.2:0)
   t.translateY(sail?5.3:3.75)
   t.scale.set(sail?1.86:.21,sail?4.3:7.6,.2)
   if(i===16){t.position.set(0,0,.38);t.scale.set(1,1,.6)}
   t.updateMatrix();rotor.setMatrixAt(i,t.matrix);rotor.setColorAt(i,new T.Color(i===16?blue:sail?white:wood))
  }
  hub.add(rotor);rotors.push(rotor)
 }
 function house(f,i,detail=true){
  const h=4.4+i%3*3,paint=lime[i%7],trim=[blue,0x098297,0x4871bc,navy][i%4]
  f(paint,0,h/2,-.4,9,h,9)
  f(white,0,h,-.4,9.5,.46,9.5)
  f(trim,-1.7,1.7,4.15,1.85,3.3,.2)
  f(navy,1.9,2.3,4.15,1.65,1.9,.2)
  for(const s of [-1,1])f(trim,s*4.52,h-2.1,-.4,.18,2,2)
  if(i%3)f(white,.8,h+1.4,-1.5,4.8,2.8,4.8)
  if(!detail)return
  if(i%3)f(trim,.8,h+1.36,.98,1.4,1.6,.22)
  for(const s of [-1,1])f(trim,1.9+s*1.23,2.3,4.16,.68,2,.22)
  if(i%2){
   f(wood,3.5,1.8,4.6,.4,3.6,.4)
   for(let j=0;j<4;j++)f(j%3?pink:0x618838,3.7-j*1.3,3.6+Math.sin(j)*.42,4.5,2.8,2,1.7,'tree')
  }else{
   for(let j=0;j<8;j++)f(j%2?white:trim,j-.8,3.9,4.76,.48,.21,1.8)
  }
 }
 // The inner hillside is a chain of villages separated by olive groves.
 for(const d of [175,790,837,893,1160,1450,2180,2580,length-160]){
  const {p,angle}=point(d,27)
  const a=angle-Math.PI/2,lot=plot(p,a,11)
  if(!lot)continue
  if(d===790||d===837||d===893||d===2180)mill(lot.f,lot.center,a)
  else chapel(lot.f,lot.center)
 }
 // Lower passage through the bell arcade, upper passage open to the caldera.
 for(let d=892;d<=976;d+=14){
  const {p,angle}=point(d)
  const f=frame(p,angle)
  for(const s of [-1,1]){
   const x=4.75+5.88*s
   f(white,x,2.1,0,1.35,9.3,1.9)
   f(blue,x,5.6,0,1.58,.42,2.2)
   f(white,x-1.42*s,7.63,0,4.9,1.86,1.9,'box',-.78*s)
  }
  f(white,4.75,9.8,0,13.16,2.55,1.9)
  f(blue,4.75,11.1,0,13.46,.27,2)
  f(navy,4.75,10,1,1.35,1.5,.12)
  f(0xffcd48,4.75,9.9,1.15,.84,.83,.84,'cone')
 }
 for(let d=2404;d<=2530;d+=38){
  const {p,angle}=point(d)
  const f=frame(p,angle)
  for(const s of [-1,1]){
   f(white,10.65*s,2.55,0,2.15,11,3.8)
   f(white,8.35*s,7.75,0,6,2.05,3.8,'box',-.72*s)
   for(let j=0;j<5;j++)f(j%2?pink:0x567943,(10-j)*s,9.8,1.95,2,1.7,1.2,'tree')
  }
  f(white,0,10,0,23.45,3,3.8)
  f(blue,0,11.5,0,23.7,.32,4)
 }
 // Steps and blue doors face the car as the alley climbs.
 for(const d of [220,692,1055,1250,2418,2456,2494,2532]){
  const {p,angle}=point(d,21),a=angle-Math.PI/2,lot=plot(p,a,8.6)
  if(!lot)continue
  const {f}=lot
  f(white,1,2.15,-3,9,4.3,6)
  f(blue,1,1.65,.12,2,3.3,.24)
  f(white,-3.6,3,-3.4,4.7,6,5)
  f(blue,-3.6,4.25,-.78,1.4,1.6,.24)
  for(let i=0;i<14;i++){
   const h=.31*(i+1)
   f(0xffebce,-3.6,h*.5,5.56-i*.414,3.2,h,.44)
  }
 }
 for(let d=14;d<length;d+=16){
  const near=d<340||d>length-240||d>675&&d<1250||d>1530&&d<1930||d>2320&&d<2690
  for(const s of [-1,1]){
   if(s<0&&(d>450&&d<1060||d>1370&&d<2300||d>2380&&d<2560))continue
   const {p,angle}=point(d,s*(20+2*Math.cos(d)))
   if(near){
    const l=plot(p,angle-s*Math.PI/2,7.5)
    if(l)house(l.f,Math.floor(d*1.72))
   }else if(clear(p.x,p.z,3)){
    const y=heightAt(p.x,p.z)
    if(y< -1.6)continue
    const cypress=d%5<2
    put(wood,p.x,y+.6,p.z,.6,3.5,.6)
    put(cypress?0x305846:0x789354,p.x,y+(cypress?4:2.6),p.z,cypress?3:6,cypress?9:4,4,0,'tree')
   }
  }
 }
 for(const [d,n,m] of [[22,6,4],[855,8,7],[1130,5,4],[1680,5,4],[2450,7,5],[length-145,5,4]]){
  const {p,angle,right}=point(d,52)
  for(let i=-n;i<=n;i++)for(let j=0;j<m;j++){
   const h=i*17+6*Math.cos(j*2.7),v=j*16
   const pos={x:p.x+right.x*v+right.z*h,z:p.z+right.z*v-right.x*h}
   const lot=plot(pos,angle-Math.PI/2,7.5)
   if(lot)house(lot.f,(i+n)*19+j*7,false)
  }
 }
 // Dry-stone vineyards occupy the inland plateau between the villages.
 for(let x=28;x<875;x+=14)for(let z=-330;z<361;z+=17){
  const y=heightAt(x,z)
  if(y<0||!clear(x,z,24)||occupied.some(([u,v,r])=>(x-u)**2+(z-v)**2<(r+6)**2))continue
  if(Math.abs(y-heightAt(x+5,z))>2||Math.abs(y-heightAt(x-5,z))>2)continue
  if(Math.sin(x*.022)+Math.cos(z*.036)>.35){
   put(0x87744f,x,y-.82,z,13.8,2.4,1.3)
   put(0x818144,x,y+.8,z,13.2,1.8,2.2)
  }else{
   put(wood,x,y+.7,z,.95,4.4,.95)
   put(0x71824c,x,y+3,z,7,5,6,0,'tree')
  }
 }
 // A finger pier occupies the head of the caldera. The ferry leaves along the inlet.
 const quay=frame({x:354,y:0,z:0},0)
 quay(stone,0,-7,0,66,13,24)
 quay(white,0,-.55,0,66,.3,24)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)quay(navy,i*9-19,-1.7,s*12,1.8,3,1.2,'cylinder')
  quay(blue,-8,2,s*8,23,.5,6)
  for(const x of [-18,-8,2])quay(white,x,.8,s*8,.6,3,.6)
 }
 for(let i=0;i<5;i++){
  const x=454+i*24
  const f=frame({x,y:-3,z:26},0)
  const span=[63,70,76,80,81][i]
  f(wood,0,1.3,span/2-10,2.4,.4,span)
  for(let k=0;k<6;k++)f(wood,0,-4.7,k*(span-4)/5-8,.68,12,.68)
  f(i%2?blue:white,7,.2,0,6,3,19,'tree')
  f(wood,7,8,0,.32,16,.32)
  f(white,7,7,0,5,14,2,'cone')
 }
 const ferry=new T.Group()
 scene.add(ferry)
 const parts=[
  [0,0,0,50,5,17,navy],[0,2,0,51,2,17.4,blue],
  [0,5,0,46,5,16,white],[0,6,0,45,1.3,16.3,navy],
  [0,8,0,47,.6,17,white],[6,10,0,23,4,14,white],[6,11,0,24,1.2,14.4,navy],
  [-11,11,0,5,6,6,blue],[-11,14,0,5,1.4,6,navy],[10,15,0,.45,8,.45,white]
 ]
 for(const s of [-1,1])for(let i=0;i<3;i++)parts.push([i*9-11,8.9,7.2*s,7,1.6,2.3,0xff653b])
 const ship=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 const tmp=new T.Object3D()
 parts.forEach(([x,y,z,w,h,b,color],i)=>{
  tmp.position.set(x,y,z);tmp.scale.set(w,h,b);tmp.updateMatrix()
  ship.setMatrixAt(i,tmp.matrix);ship.setColorAt(i,new T.Color(color))
 })
 ferry.add(ship)
 return time=>{
  rotors.forEach((m,i)=>m.rotation.z=time*(.36+i*.04)+i)
  ferry.position.set(415+117*(1-Math.cos(time*.089)),-3+.19*Math.sin(time*1.7),-6)
  ferry.rotation.x=.021*Math.sin(time*1.1)
 }
}

