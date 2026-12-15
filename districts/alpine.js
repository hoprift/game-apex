import * as T from 'three'
import {point,stations} from '../route.js'
import {formaActor} from '../sole-forma.js'

const snow=0xf3fbff,slate=0x465575,glass=0x204063,wood=0x905336,red=0xe13934,gold=0xffc15a

// Keep volunteer trees off lift lines, station platforms and village plots.
const blocks=[[787,933,-146,125,22,0],[568,742,-450,-334,21,.26],[-70,159,-449,-278,26,.1],[553,715,279,408,26,-.32]]
let liftSites
export function reserve(x,z){
 liftSites??=[125,745,1195,1810,2080].map(m=>point(stations(m)))
 return blocks.some(([a,b,c,d,step])=>x>a-10&&x<b+10&&z>c-10&&z<d+10&&
  Math.abs(x-a-step*Math.round((x-a)/step))<9&&Math.abs(z-c-step*Math.round((z-c)/step))<9)||
  liftSites.some(({p,right})=>Math.abs((x-p.x)*right.z-(z-p.z)*right.x)<13&&Math.hypot(x-p.x,z-p.z)<90)
}

export default function glacierDistricts({scene,put,heightAt,clear,place=()=>false}){
 const moves=[],plots=[]
 // Place all components of a building in a common upright local frame.
 function frame(x,y,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  const draw=(color,u,v,w,width,height,depth,kind='box',yaw=0,tilt=0)=>
   put(color,x+c*u+s*w,y+v,z-s*u+c*w,width,height,depth,a+yaw,kind,tilt)
  draw.model=(name,u,v,w,yaw=0,sx=1,sy=1,sz=1)=>
   place(name,x+c*u+s*w,y+v,z-s*u+c*w,a+yaw,sx,sy,sz)
  return draw
 }
 function reserve(x,z,r){
  if(!clear(x,z,r)||plots.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+r))return false
  plots.push({x,z,r})
  return true
 }
 // The gallery protects the glacier route. Its open wall frames the valley.
 for(let d=866;d<=938;d+=4){
  const {p,angle}=point(d,4.75),b=frame(p.x,p.y,p.z,angle)
  if(b.model('Glacier Gallery Bay',0,-.45,0,0,2,2.14,2))continue
  b(slate,0,8.35,0,13,.85,5.25)
  b(snow,0,8.93,0,13.4,.51,5.46)
  b(0xa6c4df,-5.58,3.8,0,1.35,9.3,5)
  b(red,5.96,7.97,0,.68,.42,5.42)
  if((d-866)%8===0){
   b(slate,5.73,3.48,0,.74,9.42,.84)
   b(red,5.73,2.38,0,.78,1.25,.87)
   b(0xfff0b0,0,7.85,0,5.9,.26,.56)
  }
 }
 // Two cable tracks join enclosed terminal loops. Measure the snow underneath
 // the entire span so the lowest cabin clears both the slope and the road.
 for(const marker of [125,745,1195,1810,2080]){
  const d=stations(marker),{p,angle}=point(d)
  const left=marker===1810?-76:-59,right=marker===1810?75:52
  const ground=x=>{
   const a=point(d,x).p
   return heightAt(a.x,a.z)-p.y
  }
  const slope=(ground(right)-ground(left))/(right-left)
  let y=19
  for(let x=left;x<=right;x+=2)y=Math.max(y,ground(x)+11-x*slope)
  const b=frame(p.x,p.y,p.z,angle),center=(left+right)*.5
  for(const z of [-3,3])b(glass,center,y+slope*center,z,Math.hypot(1,slope)*(right-left),.17,.17,'box',0,Math.atan(slope))
  for(const x of [left,right]){
   const h=y+slope*x,base=ground(x),dir=x<0?-1:1
   const a=point(d,x).p
   plots.push({x:a.x,z:a.z,r:13})
   // The cable enters at +16 m on the open (-X) side of the terminal.
   if(b.model('Alpine Lift Terminal',x,h-16,0,dir<0?Math.PI:0)){
    const depth=h-16-base+10.5
    if(depth>0)b(slate,x,h-16-depth/2,0,14,depth,17)
    continue
   }
   b(slate,x,(base+h-18)*.5,0,14,h-base+3,17)
   b(wood,x,h-8.6,0,15,2.7,18)
   b(snow,x,h-7.12,0,16,.39,18.3)
   for(const z of [-8,8]){
    b(glass,x,h-3,z,14,7,.54)
    for(let i=-6;i<=6;i+=3)b(snow,x+i,h-2.95,z,.4,7.1,.69)
   }
   b(red,x,h+.95,0,16,1.55,18.3)
   b(snow,x,h+1.98,0,16.5,.74,18.8)
   b(wood,x+dir*6.92,h-3,0,.78,7,16)
   b(glass,x-dir*7.2,h-9.17,0,.38,1.45,12)
   b(gold,x-dir*7.7,h+.94,0,.72,.36,13)
   for(const z of [-6.4,6.4])b(red,x-dir*7.1,h-3,z,.72,7.4,.72)
  }
  const lift=new T.Group()
  lift.position.copy(p);lift.rotation.y=angle;scene.add(lift)
  const dummy=new T.Object3D(),cars=6,parts=[
   [glass,0,-1.34,0,.18,2.89,.2],[red,0,-4.98,0,4.1,1.31,3.23],
   [glass,0,-3.65,0,4.05,1.51,3.18],[snow,0,-2.86,0,4.31,.27,3.39],
   [snow,0,-3.67,0,.18,1.54,3.26],[gold,0,-4.54,0,4.14,.19,3.29]]
  const cabin=formaActor('alpine',lift,'Alpine Lift Cabin',0,0,0,0,1.72,5.635/3.019,1.7)
  const cabins=[]
  let mesh
  if(cabin){
   cabins.push(cabin)
   while(cabins.length<cars){
    const copy=cabin.clone()
    lift.add(copy);cabins.push(copy)
   }
  }else{
   mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),cars*parts.length)
   lift.add(mesh)
   mesh.boundingSphere=new T.Sphere(new T.Vector3(center,y,0),right-left)
   for(let i=0;i<mesh.count;i++)mesh.setColorAt(i,new T.Color(parts[i%parts.length][0]))
  }
  moves.push(t=>{
   const span=right-left
   for(let j=0;j<cars;j++){
    const u=(t*8/span+j*2/cars)%2,x=left+span*(1-Math.abs(1-u))
    const z=(u<1?1:-1)*3*Math.min(1,(x-left)*.3,(right-x)*.3)
    if(cabin){
     // Keep the roller axle on the cable and the original floor clearance.
     cabins[j].position.set(x,y+slope*x-5.635,z)
     continue
    }
    parts.forEach(([,dx,dy,dz,w,h,l],k)=>{
     dummy.position.set(x+dx,y+slope*x+dy,z+dz)
     dummy.scale.set(w,h,l);dummy.updateMatrix()
     mesh.setMatrixAt(j*parts.length+k,dummy.matrix)
    })
   }
   if(mesh)mesh.instanceMatrix.needsUpdate=true
  })
 }
 // The finishing straight and the start share a village. Smaller settlements
 // on the ascent, summit and lakeside use the same local materials.
 let i=0
 for(const [a,b,c,d,step,angle] of blocks){
  for(let x=a;x<=b;x+=step)for(let z=c;z<=d;z+=step){
   i++
   if(i%5===0)continue
   const h=heightAt(x,z)
   const samples=[heightAt(x-7,z),heightAt(x+7,z),heightAt(x,z-7),heightAt(x,z+7)]
   const low=Math.min(...samples,h),high=Math.max(...samples,h)
   if(high-low>6||!reserve(x,z,10))continue
   const base=frame(x,high,z,angle)
   const floors=i%3+1,w=10+i%4,rise=floors*3.1
   base(slate,0,(low-high-3)/2,0,w,high-low+3,10)
   if(floors===2&&base.model('Glacier Timber Chalet',0,0,0,0,w/4.65,2,2.5))continue
   base([wood,0xb47c59,0xffcf9a,0x96463a][i%4],0,rise/2,0,w,rise,10)
   if(!base.model('Glacier Chalet Roof',0,rise-.375,0,0,(w+1)/12)){
    base(slate,0,rise,0,w+1,.75,11.4)
    base(snow,0,rise+.53,0,w+1.4,.48,11.8)
    base(snow,0,rise+2.55,0,w*1.52,4.1,15.8,'roof',Math.PI/4)
   }
   if(!base.model('Alpine Chalet Chimney',3,rise-.3,-2,0,1.5,2.26,1.55))
    base(slate,3,rise+2.2,-2,1.05,5,1.37)
   for(let j=0;j<floors;j++){
    const y=1.6+j*3.1
    if(base.model('Chalet Ribbon Window',0,y-.87,5.02)){
     base.model('Chalet Ribbon Window',0,y-.87,-5.02,Math.PI)
     for(const side of [-1,1])base.model('Chalet Ribbon Window',side*(w/2+.02),y-.87,0,side*Math.PI/2)
    }else{
     base(i%4===0?glass:0xffcb71,0,y,0,w+.14,1.34,6.7)
     base(i%4===1?glass:0xffd98e,0,y,0,7,1.32,10.18)
     base(wood,0,y,0,w+.27,1.74,1.2)
    }
    if(j&&!base.model('Chalet Balcony',0,y-1.46,5.78,0,2.4,1.1,1.6))
     base(wood,0,y-1.26,0,w+1.27,.39,11.43)
   }
  }
 }
 return time=>{for(const move of moves)move(time)}
}
