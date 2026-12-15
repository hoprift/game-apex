import * as T from 'three'
import {point,extraWidth,islandWidth} from '../route.js'
import {channel} from '../rio-river.js'

// Shadow, blossom and sunlit tip. Different crown shapes stay legible in fog.
const blooms={
 ipe:[0xe78810,0xffc900,0xffef63],
 quaresmeira:[0x7436a9,0xc45de9,0xff9ffa],
 flamboyant:[0xba292d,0xff4630,0xff8840]
}
const species=Object.keys(blooms)

const flowers={ipe:'Rio Golden Ipe',quaresmeira:'Rio Quaresmeira',flamboyant:'Rio Flamboyant',heliconia:'Rio Heliconia'}
function plant(put,name,x,y,z,scale,phase,place){
 const k=scale*(name==='heliconia'?1:name==='flamboyant'?1.72:1.55)
 if(place?.(flowers[name],x,y-.15*scale,z,phase,k,k,k))return
 function part(color,r,a,h,w,l,d,tilt=0,kind='tree'){
  put(color,x+r*scale*Math.cos(a),y+h*scale,z-r*scale*Math.sin(a),w*scale,l*scale,d*scale,a,kind,tilt)
 }
 if(name==='heliconia'){
  // Folded leaves around upright red spikes with alternating yellow bracts.
  for(let i=0;i<9;i++){
   const a=phase+i*2.4,t=.36+.065*i,reach=1.2+.22*Math.sin(i*3.1)
   part([0x007757,0x269449,0x6abf37][i%3],reach*Math.sin(t),a,reach*Math.cos(t),.27,reach*2.42,.69,-t)
  }
  for(let i=0;i<3;i++){
   const a=phase+i*2.094,r=i*.26,h=2.78-i*.29
   part(0x467c32,r,a,h*.5,.084,h+.36,.084,0,'cylinder')
   for(let j=0;j<5;j++){
    const s=j%2?1:-1,q=h+j*.21-.59
    part(j%2?0xf32532:0xf85b17,r+.15*s,a,q,.25,.58,.18,-s*1.04)
    part(0xffda28,r+.34*s,a,q+.14,.105,.23,.124,-s*.81)
   }
  }
  return
 }
 const red=name==='flamboyant',purple=name==='quaresmeira'
 const [dark,mid,light]=blooms[name],joint=red?2.45:purple?2.1:3.3
 const bark=red?0x70412f:0x684039
 part(bark,0,0,joint*.5-.55,.66,joint+1.5,.67,0,'cylinder')
 if(purple)part(0x14653b,0,0,4.41,5.25,4.98,5.18)
 for(let i=0;i<7;i++){
  const a=phase+2.4*i,r=(red?4.13:purple?2.78:3.15)*(1-i*.135)
  const rise=(red?2.86:purple?2.05:2.83)+i*(red?.18:purple?.59:.39)+.31*Math.sin(a*4)
  const h=joint+rise,w=red?4.7:purple?3.5:3.12
  part(i%2?bark:0x80503b,r*.5,a,joint+rise*.5,.27,Math.hypot(r,rise)+.24,.27,-Math.atan2(r,rise),'cylinder')
  part(i%2?0x237742:0x398a39,r*.88,a,h-.42,w,red?1.64:2.21,w*.86)
  part(i%3?mid:dark,r,a,h+.31,w*.94,red?1.26:2.24,w*.88)
  part(i%2?mid:light,r+.42,a+.17,h+.91,w*.62,red?.84:1.55,w*.53)
  for(const s of [-1,1])part(s>0?light:mid,r+1.07,a+.24*s,h+.54,.89,.75,.93)
 }
}

export function floraProp(name){
 const model=new T.Group()
 const geometry={tree:new T.IcosahedronGeometry(.5),cylinder:new T.CylinderGeometry(.5,.5,1,10)}
 function put(color,x,y,z,w,h,d,yaw,kind,tilt){
  const mesh=new T.Mesh(geometry[kind],new T.MeshLambertMaterial({color,flatShading:true}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
  mesh.rotation.set(0,yaw,tilt,'YXZ');model.add(mesh)
 }
 plant(put,name,0,0,0,1,.76)
 return model
}

export default function flora({put,heightAt,clear,place}){
 let seed=19281
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const flower=(x,z)=>species[Math.floor(9+Math.sin(.017*x+.019*z)*1.61+Math.cos(.037*z)*1.27)%3]
 const mountain=(x,z)=>x>392&&x<1250&&Math.abs(z)<655&&!channel(x,z,6)
  &&(z<-556||z>-56||x>759||x<442)
  &&Math.hypot(x-790,z+230)>54
  &&(z<295||x>554||z>490)

 // Above the road, flower colour follows patches in world space. Keep the
 // high crowns visible over the existing understory, leave granite exposed.
 for(let row=0;row<46;row++)for(let col=0;col<30;col++){
  const x=401+col*28+rand()*22,z=-650+row*28+rand()*23
  if(!mountain(x,z)||Math.sin(.046*x+z*.018)+Math.cos(.052*z)<-.26)continue
  const y=heightAt(x,z)
  if(y<16||Math.hypot(heightAt(x+4,z)-y,heightAt(x,z+4)-y)>6.4||!clear(x,z,24))continue
  const h=12+rand()*12,a=rand()*6.28,spread=.55+rand()*.32
  const [shadow,mid,tip]=blooms[flower(x,z)]
  put(0x205d45,x,y+h*.32,z,h*.72,h,h*.76,a,'tree')
  put(shadow,x,y+h*.74,z,h*spread,h*.42,h*.68,a,'tree')
  put(mid,x+2,y+h*.87,z+1,h*spread*.93,h*.35,h*.62,a+.32,'tree')
  put(tip,x-2,y+h*.96,z-1,h*.46,h*.28,h*.4,a,'tree')
 }

 // Stagger the road-facing specimens and the smaller bracts on the verge.
 for(const [from,to] of [[995,1525],[2770,3910]])for(const side of [-1,1]){
  for(let d=from+rand()*18;d<to;d+=12+rand()*21){
   const offset=side*(islandWidth(d)+22+rand()*10)+(side>0?extraWidth(d):0)
   const {p:{x,z}}=point(d,offset)
   const size=.84+rand()*.69
   if(mountain(x,z)&&clear(x,z,7*size)){
    const y=heightAt(x,z)
    plant(put,flower(x,z),x,y,z,size,d,place)
    for(let i=0;i<3;i++){
     const a=d+i*2.094,u=x+2*Math.cos(a),v=z+2*Math.sin(a)
     put(i?0x27924d:0x74bc2d,u,heightAt(u,v)+.61,v,4.2,2.4,3.54,a,'tree')
    }
   }
   if(rand()<.3)continue
   const p=point(d+6,side*(16.8+rand()*3)+(side>0?extraWidth(d+6):0)).p
   if(mountain(p.x,p.z)&&clear(p.x,p.z,2.8)){
    plant(put,'heliconia',p.x,heightAt(p.x,p.z),p.z,.71+rand()*.51,d,place)
   }
  }
 }
}
