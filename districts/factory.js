import * as T from 'three'
import {point,roadPoint} from '../route.js'

const steel=0x48566a,blue=0x163248,dark=0x152330,white=0xe6edf2,amber=0xffac20,
 orange=0xf4581b,glass=0x337598,aqua=0x79faff,red=0xe43338
const paints=[0x02bbd6,0xf44439,0xffbb33,0x5965e4]
const sides=[-1,1]

export default function factory({scene,put,heightAt,clear}){
 // Static modules use the road's heading, with foundations sunk below the slope.
 function frame({p,angle},draw=put){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (color,x,y,z,w,h,l,kind,tilt)=>draw(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,l,angle,kind,tilt)
 }
 const local=(d,x=0)=>frame(point(d,x))
 // Shipping sheds, banks of sawtooth skylights and utility stacks.
 for(let i=0,x=-180;x<1180;x+=79)for(let z=-610;z<632;z+=78,i++){
  if(!clear(x,z,48)||x<12&&x> -95&&Math.abs(z)<420)continue
  const base=heightAt(x,z),h=10+(i*13)%18
  if(i%5===1){
   for(const a of sides)for(const b of sides){
    const X=x+a*13,Z=z+b*13
    put(white,X,base+8,Z,21,32,21,0,'cylinder')
    put(steel,X,base+24,Z,21,5,21,0,'cone')
    put(orange,X,base+19,Z,21.2,2,21.2,0,'cylinder')
   }
   continue
  }
  const w=i%3?58:42
  put(i%2?0x899aa7:0xb0bec6,x,base+(h-26)/2,z,w,h+26,60)
  for(const a of sides){
   put(glass,x,base+h-3,z+30*a,w+.2,3,.6)
   put(glass,x+w*.5*a,base+h-3,z,.6,3,60)
   put(i%3?amber:red,x,base+h-5,z+30*a,w,.64,.8)
   for(let j=-1;j<2;j++)put(blue,x+w*.5*a,base+1,z+j*16,.85,10,9)
  }
  for(let j=-2;j<3;j++){
   put(steel,x+w*j/5,base+h+1,z,w*.204,.75,60,0,'box',.24)
   put(glass,x+w*(j+.45)/5,base+h,z,.8,4,59)
  }
  if(i%6===0)for(let j=0;j<2;j++){
   const H=46+14*j
   for(let k=0;k<6;k++)put(k%2?white:red,x+j*12,base+h+(k+.5)*H/6,z,6-k*.45,H/6,6-k*.45,0,'cylinder')
  }
 }
 // Two-level car carrier on the line outside the west gate.
 const bed=4.5
 for(const x of [-36,-32])put(blue,x,bed+.38,-55,.34,.46,660)
 put(steel,-34,bed-1,-55,8,2,660)
 for(let z=-380;z<274;z+=3)put(dark,-34,bed+.1,z,6,.22,1)
 for(let z=-355;z<=250;z+=42){
  put(steel,-34,bed-7,z,5,12,4)
  put(steel,-40,5,z,.5,16,.5)
  put(steel,-37,13,z,7,.38,.38)
  put(dark,-34,12,z,.1,.1,42)
 }
 for(const end of [-363,256]){
  for(const s of sides)put(steel,-34+8*s,3,end,1,18,40)
  put(blue,-34,13,end,18,3,41)
  put(dark,-34,5,end+(end>0?17:-17),17,14,2)
  put(amber,-34,12,end+(end>0?-20:20),16,1,1)
 }
 // Transfer galleries spanning the road between production buildings.
 for(const d of [244,376,621,704,1152,1216,1770,2020,2553,2730,3172,3370]){
  const f=local(d)
  for(const a of sides){
   f(steel,a*15,-2,0,1.5,26,2)
   f(amber,a*15,3,0,1.6,2,2.1)
   f(orange,a*24,11,0,29,1,1)
  }
  f(blue,0,12,0,62,5.5,7)
  for(const s of sides){
   f(glass,0,12,3.5*s,61,3,.16)
   for(let x=-30;x<=30;x+=4)f(white,x,12,3.64*s,.26,3,.18)
   f(amber,0,9.5,3.64*s,61,.38,.22)
  }
 }
 const robots=[],belts=[]
 for(let d=760;d<=1136;d+=8){
  const f=local(d)
  for(const s of sides){
   f(blue,23*s,7,0,1.6,42,1.6)
   f(glass,23*s,16,0,.4,18,10)
   f(steel,23*s,1,0,.7,12,10)
   f(steel,14*s,.15,0,8,1,9.6)
   f(amber,11*s,.65,0,.24,.21,10)
   if(d%32===0)robots.push([point(d),s,d%5])
  }
  f(steel,0,26,0,48,1,9)
  f(orange,0,24,0,47,1.5,.7)
  f(aqua,0,23,0,30,.23,.7)
 }
 for(const [a,b,x,upper] of [[810,1090,-4.75,true],[2220,2380,-4.64,false]]){
  const width=upper?7.8:4
  for(let d=a+1;d<b;d+=2){
   const pose=roadPoint(d,x,upper),f=frame(pose)
   for(const s of sides)f(amber,width*.5*s,.12,0,.16,.12,2.2)
   belts.push([pose,width,d])
  }
 }
 // Sealed spray chambers with translucent colour curtains and inspection strips.
 for(let d=1290;d<=1670;d+=5){
  const f=local(d),i=Math.floor((d-1290)/95)%4,paint=paints[i]
  for(const s of sides){
   f(white,s*12,2,0,1.2,16,8)
   f(blue,s*11.3,4,0,.3,5,8)
   f(paint,s*11,1,0,.24,1,8)
   f(glass,s*11,4.2,0,.44,3.8,4.7)
   f(aqua,s*10.86,7,0,.46,.39,8)
   f(white,s*10.9,4,0,.45,6,.25)
   if(d%15===0){
    f(steel,s*10.9,5,0,.8,9,1)
    f(paint,s*10,3.8,0,1.6,1.2,1.5)
   }
  }
  f(steel,0,10,0,26,1,7)
  f(paint,0,9,0,22,.55,.88)
  for(const s of sides)f(white,5*s,9.33,0,1,.28,6)
  if((d-1290)%95===0){
   const mist=new T.Mesh(new T.PlaneGeometry(21,8),new T.MeshBasicMaterial({color:paint,side:T.DoubleSide,transparent:true,opacity:.14,depthWrite:false}))
   const pose=point(d)
   mist.position.copy(pose.p);mist.position.y+=4;mist.rotation.y=pose.angle;scene.add(mist)
   f(paint,0,8,0,22,1.5,2)
   for(const s of sides)f(paint,10.5*s,4,0,1,8,2)
  }
 }
 for(let d=2190;d<=2410;d+=10){
  const f=local(d)
  for(const s of sides){
   f(steel,s*13,1,0,1.6,18,1.6)
   f(orange,s*13,6,0,1.8,2,2)
  }
  f(amber,0,10,0,29,1.6,2)
  f(blue,0,9,0,25,.7,1)
 }
 // Paint sequence repeats in the outbound vehicle yard.
 function car(f,x,y,z,color){
  f(color,x,y+1,z,2.8,1.1,5.9)
  f(blue,x,y+1.86,z,2.5,.83,3.45)
  f(color,x,y+2.32,z,2.48,.21,3.29)
  for(const a of sides)for(const b of sides)f(dark,x+1.3*a,y+.58,z+b*1.9,.45,1.16,1.18)
 }
 for(let d=2830;d<3150;d+=10)for(const s of sides){
  const f=local(d)
  f(steel,s*15,-1,0,10,2,13)
  car(f,s*15,0,0,paints[(d/10+(s+1))%4])
 }
 const moving=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),950)
 moving.frustumCulled=false
 scene.add(moving)
 const obj=new T.Object3D(),color=new T.Color()
 let count
 function draw(tint,x,y,z,w,h,l,yaw=0,kind,tilt=0){
  obj.position.set(x,y,z);obj.rotation.set(0,yaw,tilt,'YXZ');obj.scale.set(w,h,l);obj.updateMatrix()
  moving.setMatrixAt(count,obj.matrix);moving.setColorAt(count++,color.setHex(tint))
 }
 return t=>{
  count=0
  for(const [pose,w,d] of belts){
   const f=frame(pose,draw)
   f((d+Math.floor(t*16)*2)%8===0?aqua:blue,0,.11,0,w,.08,.28)
  }
  for(const [pose,s,i] of robots){
   const f=frame(pose,draw),phase=t*2.1+i
   car(f,s*13.9,.65,0,paints[i%4])
   const a=.48+.31*Math.sin(phase),b=.8+.24*Math.cos(phase)
   const x=19-5*Math.sin(a),y=2+5*Math.cos(a),end=x-3.4*Math.cos(b),v=y-3.4*Math.sin(b)
   f(blue,s*19,.7,0,3,3,3)
   f(orange,s*(19+x)/2,(y+2)/2,0,1.1,5,1.2,'box',s*a)
   f(dark,x*s,y,0,1.5,1.5,1.6)
   f(amber,s*(x+end)/2,(y+v)/2,0,3.4,.85,1,'box',s*b)
   f(steel,end*s,v,0,.7,1.2,.7)
   if(Math.sin(phase*18)>.1)f(aqua,end*s,v-.65,0,.43,.43,.43)
  }
  for(let i=0;i<9;i++){
   const z=-363+(t*13+i*19)%619
   const f=frame({p:{x:-34,y:bed+.76,z},angle:0},draw)
   f(blue,0,0,0,6,.72,18.6)
   f(amber,0,3.45,0,6,.32,18.6)
   for(const s of sides){
    f(steel,0,3,s*8,6,6,.35)
    for(let k=0;k<2;k++)car(f,0,k*3.3+.38,4*s,paints[(i+k)%4])
   }
  }
  moving.count=count;moving.instanceMatrix.needsUpdate=moving.instanceColor.needsUpdate=true
 }
}
