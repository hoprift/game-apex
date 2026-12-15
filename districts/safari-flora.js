import * as T from 'three'
import {point,extraWidth,length,narrowing,halfWidth,waterfront,course} from '../route.js'
import {waterDistance,waterLevel} from '../safari-terrain.js'
import {massifAt} from './safari-terrain.js'

// Each model uses the district's own instanced shapes, both in game and in
// the turntable. Radial branches have their own vertical plane.
const {sin,cos,hypot,atan2}=Math
function plant(put,name,x,y,z,size,phase){
 function part(c,a,r,h,w,l,d,t=0,kind='tree'){
  put(c,x+size*r*cos(a),y+size*h,z-size*r*sin(a),size*w,size*l,size*d,a,kind,-t)
 }
 function limb(c,a,u,v,U,V,w){
  part(c,a,(u+U)/2,(v+V)/2,w,hypot(U-u,V-v)+w*.3,w,atan2(U-u,V-v),'cylinder')
 }
 function blade(c,a,r,h,l,w,t){
  part(c,a,r+.46*l*sin(t),h+.46*l*cos(t),w*.42,l*1.17,w,t)
 }
 if(name==='acacia'){
  const bark=0x613a28
  const hue=cos(phase*6)>0?[0x395025,0x6d862b,0x9ca433]:[0x264f35,0x487937,0x81a338]
  limb(bark,phase,0,-1.3,.52,3.54,.98)
  limb(0x71412c,phase,.52,3.3,0,5.51,.79)
  for(let i=0;i<5;i++)limb(bark,phase+i*2.4,1.58,-.36,0,1.37,.57)
  for(let i=0;i<7;i++){
   const a=phase+i*2.4,r=4.94+sin(a*8.15)*1.25,top=8.2+.63*sin(a*3.1)
   limb(bark,a,0,5.05,.44*r,6.52,.48)
   limb(0x694431,a,.44*r,6.52,r,top,.29)
   limb(0x694431,a,.44*r,6.52,.61*r,top+.4,.23)
   part(hue[0],a,r*.86,top,6.75,2.1,5.42)
   part(hue[1],a,r,top+.53,6.8,1.85,5.25)
   part(i%2?hue[1]:hue[2],a+.16,r+.25,top+1.04,5.08,1.16,4.27)
   part(hue[1],a-.18,r+1.91,top+.21,3.12,1.15,2.81)
  }
  part(hue[1],phase,0,9.3,9,2.3,8.6)
  part(hue[2],phase,1.2,9.97,7.61,1.24,6.57)
 }else if(name==='aloe'){
  // Two interleaved whorls of succulent blades below the flowering candelabra.
  part(0x69412a,0,0,.29,.55,1.49,.55,0,'cylinder')
  for(let i=0;i<18;i++){
   const a=phase+i*2.4,t=1.84-i*.078
   blade(i<6?0x537543:i<12?0x488a5e:0x82ad51,a,0,.89+i*.018,1.16+.2*cos(i),.48,t)
  }
  for(let i=0;i<5;i++){
   const a=phase+i*1.56,r=i?.44:0,h=i?2.16+.12*cos(i*4):2.73
   limb(0x465b29,a,0,1.02,r,h-.28,.067)
   limb(0x657934,a,r,h-.29,r,h+.49,.076)
   part(0xf8b220,a,r,h,.212,.48,.212,0,'cylinder')
   part(0xf55c17,a,r,h+.22,.264,.51,.264,0,'cylinder')
   part(0xce3020,a,r,h+.56,.253,.28,.253,0,'cone')
  }
 }else if(name==='protea'){
  for(let j=0;j<3;j++){
   const b=phase+2.094*j,r=.51,h=1.12+.32*j
   limb(0x58432a,b,0,-.17,r,h,.11)
   const u=x+size*r*cos(b),v=z-size*r*sin(b)
   for(let i=0;i<8;i++){
    const a=phase+i*2.4
    blade(i%2?0x486642:0x71a047,a,0,.1+j*.21,.98+.17*sin(a),.51,.93)
    const t=i*.7854+b
    put(i%2?0xdc3150:0xfe6471,u+.257*size*cos(t),y+size*(h+.12),v-.257*size*sin(t),
     size*.25,size*.67,size*.29,t,'tree',-.52)
   }
   part(0xffc888,b,r,h+.24,.49,.59,.49)
   part(0xfff0ce,b,r,h+.39,.47,.29,.47)
  }
 }else if(name==='grass'||name==='reeds'){
  const wet=name==='reeds'
  for(let i=0;i<11;i++){
   const a=i*2.4+phase,t=.18+.86*(i%4)/3,l=1+.44*cos(i*6.92+phase)
   blade(wet?(i%2?0x538136:0x88aa3f):(i%2?0xb57b23:0xefd062),a,.13,-.13,l*(wet?1.44:.75),wet?.27:.22,t)
   if(i%3)continue
   const r=.49+.24*sin(a*4),h=(wet?1.84:.91)+.39*cos(a)
   limb(wet?0x53732c:0xa77521,a,r*.5,-.21,r,h,.049)
   part(wet?0x704128:0xffe691,a,r,h+.12,.104,.48,.104,wet?.06:.32,wet?'cylinder':'tree')
  }
 }
}

export function plantProp(name){
 const model=new T.Group()
 const shapes={tree:new T.IcosahedronGeometry(.5),cone:new T.ConeGeometry(.5,1,8),
  cylinder:new T.CylinderGeometry(.5,.5,1,10)}
 plant((color,x,y,z,w,h,d,yaw,kind,tilt)=>{
  const mesh=new T.Mesh(shapes[kind],new T.MeshLambertMaterial({color,flatShading:true}))
  mesh.position.set(x,y,z);mesh.rotation.set(0,yaw,tilt,'YXZ');mesh.scale.set(w,h,d)
  model.add(mesh)
 },name,0,0,0,1,.42)
 return model
}

const plants={acacia:'Savanna Acacia',grass:'Safari Golden Grass',aloe:'Safari Aloe',protea:'Safari King Protea',reeds:'Safari River Reeds'}
export default function flora({put,heightAt,clear,reserve,place:asset=()=>false}){
 let seed=341709
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const [enter,exit]=course.tube.map(d=>length-d)
 const used=[]
 function place(name,x,z,radius,scale,ground=-Infinity){
  const y=heightAt(x,z),phase=rand()*6.28
  if(!Number.isFinite(y)||y<waterLevel-.2||!clear(x,z,radius)||reserve?.(x,z))return
  if(name!=='reeds'&&waterDistance(x,z)<radius+3)return
  if(massifAt(x,z,radius*.35))return
  if(used.some(([u,v,r])=>(x-u)**2+(z-v)**2<(radius+r)**2*.52))return
  if(name==='acacia'&&(waterDistance(x,z)<9||hypot(heightAt(x+4,z)-y,heightAt(x,z+4)-y)>3.4))return
  used.push([x,z,radius])
  const h=Math.max(y,ground),tree=name==='acacia',w=tree?scale*2.55:scale
  if(asset(plants[name],x,h-(tree?.48:.07)*scale,z,phase,w,tree?scale*2.06:scale,w))return
  plant(put,name,x,Math.max(y,ground),z,scale,phase)
 }
 // Keep a clear view of the herds, the rangers and the wet crossing.
 function open(d,s){
  if(d>enter-24&&d<exit+24||d>1900&&d<2300)return true
  if(s<0&&(d<235||d>323&&d<512||d>663&&d<763||d>2428&&d<2492||d>4110&&d<4180))return true
  return s>0&&(d>744&&d<852||d>1198&&d<1284||waterfront(d))
 }
 for(const side of [-1,1]){
  for(let d=15+rand()*39;d<length;d+=38+rand()*46){
   if(open(d,side)||d>3090&&d<3500||d>2600&&d<2810)continue
   const offset=side*(27+rand()*12)+(side>0?extraWidth(d):0)
   const {p}=point(d,offset),scale=.87+rand()*.63
   place('acacia',p.x,p.z,10*scale,scale)
  }
  // The shoulder extends above the ground grid. Root small specimens in
  // that same banked surface to keep the flower heads clear of the verge.
  for(let d=12+rand()*17;d<length;d+=12+rand()*21){
   if(open(d,side))continue
   const species=rand()<.52?'grass':rand()<.44?'aloe':'protea'
   const edge=halfWidth-narrowing(d)+(side>0?extraWidth(d):0)
   const n=1+Math.floor(rand()*2.75)
   for(let j=0;j<n;j++){
    const gap=4.8+rand()*4.6
    const {p}=point(d+2.6*j,side*(edge+gap))
    const ground=p.y-.14-Math.max(0,gap-7)*.127
    const scale=.75+rand()*.65
    place(j?'grass':species,p.x,p.z,1.63*scale,scale,ground)
   }
  }
 }
 // Irregular reed beds only in the thin band around the high-water mark.
 for(const [x,z,w,h] of [[645,110,162,100],[-184,-155,132,221],[-65,53,112,103]]){
  for(let i=0;i<42;i++){
   const a=i*.1496
   if(sin(a*6)+cos(a*13)<.4)continue
   for(let k=0;k<4;k++){
    const b=a+k*.018
    for(let r=.81;r<1.12;r+=.009){
     const u=x+w*r*cos(b),v=z+h*r*sin(b)
     if(waterDistance(u,v)>9)break
     if(heightAt(u,v)<waterLevel-.12)continue
     if(heightAt(u,v)<waterLevel+.85)place('reeds',u,v,1.82,.8+.36*rand())
     break
    }
   }
  }
 }
}
