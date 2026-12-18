import quay from './dubai-quay.js'
import skyline from './dubai-skyline.js'
import shopping from './dubai-shopping.js'
import airport from './dubai-airport.js'
import corniche from './dubai-corniche.js'
import palm from './dubai-palm.js'
import landmarks,{reserveLandmarks} from './dubai-landmarks.js'
import street from './dubai-street.js'
import waterfront from './dubai-life.js'
import * as T from 'three'
import {point} from '../route.js'
import {formaActor} from '../sole-forma.js'

// City blocks are shared by the final boulevard and the starting grid.
const steel=0x65738a
const blocks=[
 [-162,-60,-228,112,0],
 [110,432,506,616,0],
 [736,984,36,260,1],
 [970,1095,-326,10,1],
 [553,909,-548,-454,1]
]
export function reserve(x,z){
 return reserveLandmarks(x,z)||blocks.some(([a,b,c,d])=>x>a-22&&x<b+22&&z>c-22&&z<d+22)||
   (x>455&&x<750&&z>92&&z<349)
}

export default function dubai({scene,put,clear,heightAt,place=()=>false}){
 const quarter=Math.PI/2
 const tints=[0xc9dcff,0xb4fff3,0xffc2cb,0xe5ccff].map(c=>new T.Color(c))
 const ivory=0xffe6b5,bronze=0xad6840,stone=0xd99466,teal=0x16878c,gold=0xffbe47,glass=0x245273
 const palette=[0x476988,0x337880,0x824e66,0x82749a]
 const sides=[-1,1]
 function frame(d){
  const {p,angle}=point(d),c=Math.cos(angle),s=Math.sin(angle)
  const draw=(color,x,y,z,w,h,l,kind='box',tilt=0)=>put(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,l,angle,kind,tilt)
  draw.model=(name,x,y,z,yaw=0,...scale)=>place(name,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,angle+yaw,...scale)
  return draw
 }
 // Wind towers and enclosed courtyards on the low shore. Taller, terraced
 // offices beyond the airport and the shopping arcade share the same grid.
 for(const [x0,x1,z0,z1,towers] of blocks){
  for(let i=0,x=x0;x<=x1;i++,x+=34)for(let j=0,z=z0;z<=z1;j++,z+=32){
   const k=i*7+3*j,X=x+(j%2)*6,Z=z+(i%3)*3
   if(k%11===5||!clear(X,Z,21))continue
   const heights=sides.flatMap(a=>sides.map(b=>heightAt(X+13*a,Z+13*b)))
   const y=Math.max(...heights),lo=Math.min(...heights)
   if(lo< -3||y-lo>13)continue
   const lot=(c,u,v,w,b,h,l,kind)=>put(c,X+u,y+v,Z+w,b,h,l,0,kind)
   lot(stone,0,(lo-y)/2-1,0,28,y-lo+2,26)
   if(towers){
    const h=21+(k*17)%64
    if(place('Dubai Office Crown',X,y,Z,0,1,(h+(k%3?8:22))/74.43,1,tints[k%4]))continue
    lot(0xc39a80,0,4,0,27,8,25)
    lot(palette[k%4],0,h*.5,0,20,h,18)
    for(let n=9;n<h;n+=8)lot(ivory,0,n,0,21,.58,19)
    lot(gold,0,h,0,21,.86,19)
    lot(glass,2,h+4,0,11,8,12)
    if(k%3===0)lot(ivory,2,h+13,0,.49,18,.49)
   }else{
    const h=6+3*(k%3)
    if(place('Creek Courtyard Villa',X,y,Z,quarter,1,(h+5.68)/14.68,1))continue
    lot(ivory,-6,h/2,0,13,h,24)
    for(const s of sides){
     lot(k%2?stone:ivory,6,h*.41,s*8,12,h*.82,7)
     lot(bronze,6,h*.82,s*8,13,.44,8)
     lot(glass,12.1,h*.5,s*8,.18,2,5)
    }
    lot(teal,5,.15,0,8,.35,6)
    lot(bronze,-6,h,0,14,.4,25)
    lot(stone,-7,h+2,-6,5,4,5)
    lot(glass,-7,h+4,-6,4.6,2.4,4.6)
    lot(ivory,-7,h+5.4,-6,5.5,.56,5.5)
    for(let n=-1;n<=1;n++)lot(ivory,-4.55,h+4,-6+1.85*n,.41,2.5,.26)
   }
  }
 }

 // The existing elevated train crosses the road at 413 m, then reaches
 // an island terminal. Platforms stay outside its swept envelope.
 const rail=frame(413),station=87
 rail(0x5c6983,station,-31,0,76,11,34)
 for(const s of sides){
  // Modules include the upper columns. Continue their outer legs down to the island.
  const yaw=s<0?Math.PI:0
  const platform=x=>rail.model('Creek Island Platform',x,6.41,s*6.5275,yaw,23/20,1,1)
  if(platform(station)){
   for(const x of [station-23,station,station+23]){
    if(x!==station)platform(x)
    rail(ivory,x-s*9*23/20,-12.795,s*8,1.55*23/20,38.41,1.55)
   }
   continue
  }
  rail(ivory,station,11,s*6,68,1.3,6.2)
  rail(glass,station,8.48,s*8,62,4,2)
  rail(gold,station,11.7,s*3,68,.14,.4)
  for(let n=-3;n<=3;n++){
   rail(ivory,station+n*10,-6,s*8,1.55,52,1.55)
   rail(teal,station+n*10,19.5,s*4.5,2,.8,11)
  }
  rail(ivory,station,19,s*5,69,1,11)
  rail(gold,station,18.86,s*10.4,69,1.32,.42)
 }
 const ferry=new T.Group()
 const anchor=point(413,station)
 const axis=new T.Vector3(0,1,0)
 scene.add(ferry)
 function part(color,x,y,z,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
  m.position.set(x,y,z);ferry.add(m)
 }
 if(!formaActor('dubai',ferry,'Dubai Creek Ferry',0,-.65,0,quarter,4.5/2.568,4/1.986,12/6.689)){
  part(teal,0,.2,0,12,1.7,4.5)
  part(glass,0,2,0,9,2,3.8)
  part(ivory,0,3.16,0,10,.39,4.2)
  for(let i=-3;i<=3;i++)part(ivory,i*1.35,2,0,.14,2,4)
 }
 // The shaded boulevard stays visibly distinct from the open skyline deck.
 // Cantilevers clear both the existing palm rows and the central viaduct.
 for(let d=835;d<=911;d+=4){
  const b=frame(d)
  if(b.model('Dubai Boulevard Shade',-5.7,-.3,0,0,10.5/4.82,7.42/3.175,4/2.674))continue
  b(ivory,-5.7,6.94,0,10.5,.35,3.72)
  b(teal,-1.05,6.7,0,.43,.58,4.4)
  b(gold,-8,6.69,0,.5,.16,3.7)
  if((d-835)%12===0){
   b(steel,-10.51,2.71,0,.67,8,.63)
   b(bronze,-8.92,5.61,0,4.45,.42,.49,'box',.53)
  }
 }
 // An arrivals concourse along the landside of the runway.
 for(let d=1544;d<=1632;d+=8){
  const t=frame(d)
  t(0x4e5e70,-34,-10,0,28,20,11)
  if(!t.model('Dubai Arrivals Concourse',-34,0,0,quarter,8/10.4,1,1)){
   t(glass,-34,5.4,0,27,11,10.4)
   t(ivory,-34,11,0,29,.7,10.6)
   t(gold,-20.4,6.4,0,.42,.69,9.5)
   t(ivory,-20.36,5.5,0,.42,11,.72)
  }
  if(d%24===8&&!t.model('Dubai Boarding Bridge',-18,0,0,0,9/4.724,5.4/2.9625,4.3/2.276)){
   t(steel,-18,4,0,8,2.8,3.88)
   t(teal,-14.5,2.5,0,2,5,4.3)
  }
 }
 const runway=frame(1750)
 for(let i=0;i<11;i++){
  const x=22+12*i
  if(runway.model('Dubai Runway Bent',x,-78.5,0))continue
  runway(steel,x,-40,0,1.56,77,13)
  for(const s of sides)runway(gold,x,0,s*8.6,.69,.38,.44)
 }
 // Dune-side canvas market marks the faster breakaway line. Its roof
 // finishes well before the merge so the outside lane is visible again.
 for(let d=2570;d<=2666;d+=8){
  const m=frame(d)
  if(!m.model('Dune Souk Canvas Roof',-5.64,5.1,0,0,1,1,8/8.965,(d-2570)%16?tints[2]:tints[0])){
   m((d-2570)%16?bronze:ivory,-5.64,6,0,7.56,1.38,8.8,'roof')
   m(gold,-2,5.28,0,.18,.16,8.5)
  }
  m(bronze,-9,2.18,0,.32,6.42,.34)
  if(m.model('Dune Souk Spice Counter',-9.6,-.05,0,quarter))continue
  m(teal,-9.6,1.15,0,1.52,2.4,6)
  for(let j=-1;j<=1;j++)m([stone,gold,ivory][j+1],-9.16,2.65,j*1.6,1.07,.75,1.48,'tree')
 }
 palm({place})
 landmarks({place})
 const animate=[street,waterfront,quay,skyline,shopping,airport,corniche].map(build=>build({scene,place}))
 return time=>{
  for(const update of animate)update(time)
  const t=time*.031*2*Math.PI
  ferry.position.set(43*Math.cos(t),0,-34-9*Math.sin(t)).applyAxisAngle(axis,anchor.angle).add(anchor.p)
  ferry.position.y=-2.05+.14*Math.sin(time*2)
  ferry.rotation.y=anchor.angle+Math.atan2(9*Math.cos(t),-43*Math.sin(t))
 }
}
