import * as T from 'three'
import {point,layout,deckOffset,halfWidth,narrowing,wrap} from '../route.js'

// Landward blocks share a grid between the outward and return trips.
// The inner bay and the sight line to the yacht remain open.
const blocks=[
 [-126,-32,-235,45,26,0],
 [360,618,-339,-194,30,1],
 [780,922,-371,-175,29,2],
 [309,526,-78,0,29,3],
 [780,910,52,268,31,0],
 [227,568,391,502,31,3]
]
export const reserve=(x,z)=>(x>634&&x<702&&z>7&&z<60)||blocks.some(([a,b,c,d])=>x>a-15&&x<b+15&&z>c-15&&z<d+15)

const pearl=0xffe6c6,mint=0x40f3cf,rose=0xff467d,ink=0x24243e,lagoon=0x159da9
const cladding=[0x4c427f,0x346789,0x2a7084,0x824071,0x273c64]
export default function coast({scene,heightAt,clear,put}){
 // Stagger the skyline, leaving a continuous gap through each block for a service street.
 for(const [a,b,c,d,step,style] of blocks){
  for(let i=0,x=a;x<=b;i++,x+=step)for(let j=0,z=c;z<=d;j++,z+=step){
   if(j===2&&d-c>120||i===3&&b-a>210)continue
   const k=i*7+j*11+style,px=x+(j%2)*4,pz=z+(i%3)*1.6
   const w=15+k%5,l=14+k%7
   if(!clear(px,pz,Math.hypot(w,l)/2+12))continue
   const levels=3+((k*13+style*7+j*3)%11)
   const heights=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>heightAt(px+u*w*.5,pz+v*l*.5))
   const base=Math.min(...heights)-2,ground=Math.max(...heights)
   if(base< -4||ground-base>15)continue
   const h=ground+levels*3.25,trim=k%3?mint:rose
   const round=k%5===1?'cylinder':'box'
   put(cladding[k%5],px,(h+base)/2,pz,w,h-base,l,0,round)
   put(pearl,px,ground+.45,pz,w+2,1.1,l+2,0,round)
   for(let floor=1;floor<levels;floor+=levels>8?2:1){
    put(floor%3?pearl:trim,px,ground+3.25*floor,pz,w+.76,.43,l+.76,0,round)
   }
   put(trim,px,h,pz,w+1,.65,l+1,0,round)
   if(k%2===0){
    put(pearl,px,h+1.5,pz,w*.6,2.7,l*.59)
    put(ink,px,h+3,pz,w*.64,.42,l*.63)
   }else{
    put(pearl,px,h+.41,pz,w*.77,.26,l*.7)
    put(lagoon,px,h+.58,pz,w*.66,.14,l*.57)
   }
  }
 }

 // Stacked pool club on the natural ledge behind the club exit. Its south
 // terrace is visible across the bay from the roof at the gravel shortcut.
 if(clear(665,36,25)){
  put(ink,665,0,36,44,13,26)
  put(pearl,665,6.53,36,45,.64,27)
  put(lagoon,665,6.9,40,35,.17,12)
  put(rose,665,6.56,49.58,45,.44,.28)
  put(cladding[0],665,12,27,42,10.5,8)
  for(let i=0;i<3;i++){
   put(mint,665,8.6+3*i,31,40,1.63,.32)
   put(pearl,665,9.6+3*i,31,44,.34,2)
  }
  for(let j=-3;j<=3;j++){
   const x=665+j*5.45
   put(pearl,x,7.18,32.97,2.77,.67,1.44)
   put(ink,x,8.92,32.97,.11,3.8,.11)
   put(j%2?rose:pearl,x,10.86,32.97,4.52,1.1,4.52,0,'cone')
  }
 }

 function at(d,offset){
  const {p,angle}=point(d,offset),cos=Math.cos(angle),sin=Math.sin(angle)
  return (color,x,y,z,w,h,l,kind='box')=>put(color,p.x+x*cos+z*sin,p.y+y,p.z-x*sin+z*cos,w,h,l,angle,kind)
 }
 // The void within the rising hotel ramp becomes an illuminated water garden.
 const jets=[]
 for(let t=70;t<246;t+=3){
  const d=layout.fork+t,dx=deckOffset(d),a=at(d,dx*.5)
  a(pearl,0,.24,0,dx-.35,.4,3.55)
  a(lagoon,0,.48,0,dx-1.11,.1,3.34)
  if((t-70)%9===0){
   a(mint,0,.58,0,.91,.16,.91,'cylinder')
   jets.push(point(d,dx*.5).p)
  }
 }
 const fountain=new T.InstancedMesh(new T.CylinderGeometry(.036,.15,1,7),new T.MeshBasicMaterial({color:0x9ffff9}),jets.length)
 fountain.frustumCulled=false
 scene.add(fountain)
 const m=new T.Object3D()
 // The lower promenade passes between two hotel entrances and pool decks.
 for(const d of [866,915,960,1009,1057]){
  const a=at(d,-20)
  a(pearl,0,-1.85,0,12,4,19)
  a(ink,0,.16,0,11.3,.12,18)
  a(0x20dbd4,0,.24,0,7,.16,17)
  for(const z of [-6,-2,2,6]){
   a(pearl,4.36,.62,z,1.18,.74,2.36)
   a(z<0?rose:mint,4.36,1,z,1.17,.09,2.18)
   a(ink,-4.55,1.73,z,.12,3,.12)
   a(z<0?rose:pearl,-4.55,3.21,z,3.5,.95,3.5,'cone')
  }
 }
 // The lobby is the ground floor of a hotel with receding upper storeys.
 for(let d=1686;d<1840;d+=14){
  const a=at(d,0)
  for(let i=0;i<5;i++){
   const w=37-4*i
   a(cladding[1],0,13.7+3.4*i,0,w,3.55,18)
   a(i===4?rose:pearl,0,15.46+3.4*i,0,w+1,.44,18.3)
  }
 }
 // Hotel forecourt and cantilevered entrance canopy before the lobby.
 for(const side of [-1,1]){
  const a=at(1669,side*12.1)
  a(ink,0,3,0,1.42,12,1.42)
  a(rose,0,7,0,1.62,1,1.62)
 }
 const entrance=at(1673,0)
 entrance(ink,0,9.12,0,27,1.06,14)
 entrance(rose,0,8.65,7,27,.29,.45)
 for(let i=-5;i<=5;i++)entrance(pearl,i*2.35,8.56,0,.38,.16,12)
 // The gravel shortcut is the service side of the beach club. A roof follows
 // the left lane while the right lane stays open through to the merge.
 for(let d=layout.cut+12;d<layout.cut+140;d+=6){
  const left=-halfWidth+narrowing(d),a=at(d,left)
  const w=-1.6-left
  a(ink,-.57,2.53,0,.33,7.44,.33)
  a(pearl,w*.5-.55,6.45,0,w+1.18,.46,7)
  a(rose,w-.1,6.4,0,.28,.59,7)
  a(mint,w*.5,6.18,0,.48,.12,4)
  a(ink,-2.14,-1.26,0,3.6,3.52,6.35)
  a((d-layout.cut)%12?rose:lagoon,-2.05,1.31,0,2.31,1.6,4.74)
  for(const z of [-1.52,1.52])a(pearl,-.87,1.31,z,.14,1.67,.18)
 }
 return (time,d)=>{
  const u=wrap(d)
  fountain.visible=u>575&&u<1290
  if(!fountain.visible)return
  jets.forEach((v,i)=>{
   const h=.7+1.7*(1+Math.sin(time*3.7-i*.59))
   m.position.copy(v);m.position.y+=.62+h/2
   m.scale.set(1,h,1);m.updateMatrix();fountain.setMatrixAt(i,m.matrix)
  })
  fountain.instanceMatrix.needsUpdate=true
 }
}
