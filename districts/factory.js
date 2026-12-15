import {formaActor} from '../sole-forma.js'
import * as T from 'three'
import {point,roadPoint,wrap} from '../route.js'

const steel=0x48566a,blue=0x163248,dark=0x152330,white=0xe6edf2,amber=0xffac20,
 orange=0xf4581b,glass=0x337598,aqua=0x79faff,red=0xe43338
const paints=[0x02bbd6,0xf44439,0xffbb33,0x5965e4]
const sides=[-1,1]

export default function factory({scene,put,heightAt,clear,place=()=>false}){
 // Static modules use the road's heading, with foundations sunk below the slope.
 function frame({p,angle},draw=put){
  const c=Math.cos(angle),s=Math.sin(angle)
  const drawPart=(color,x,y,z,w,h,l,kind,tilt)=>draw(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,l,angle,kind,tilt)
  if(draw===put)drawPart.place=(name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1,tint)=>
   place(name,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,angle+yaw,sx,sy,sz,tint)
  return drawPart
 }
 const local=(d,x=0)=>frame(point(d,x))
 // Shipping sheds, banks of sawtooth skylights and utility stacks.
 for(let i=0,x=-180;x<1180;x+=79)for(let z=-610;z<632;z+=78,i++){
  if(!clear(x,z,48)||x<12&&x> -95&&Math.abs(z)<420)continue
  if(z>90&&z<480&&(x<213||x>285&&x<490))continue
  const base=heightAt(x,z),h=10+(i*13)%18
  if(i%5===1){
   for(const a of sides)for(const b of sides){
    const X=x+a*13,Z=z+b*13
    if(place('Factory Powder Silo',X,base,Z))continue
    put(white,X,base+8,Z,21,32,21,0,'cylinder')
    put(steel,X,base+24,Z,21,5,21,0,'cone')
    put(orange,X,base+19,Z,21.2,2,21.2,0,'cylinder')
   }
   continue
  }
  const w=i%3?58:42
  if(place('Factory Sawtooth Works',x,base,z,0,w/58,(h+2)/21.3,1)){
   put(steel,x,base-13,z,w,26,60)
  }else{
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
  }
  if(i%6===0)for(let j=0;j<2;j++){
   const H=46+14*j
   if(place('Factory Striped Stack',x+j*12,base+h,z,0,1,H/46.24,1))continue
   for(let k=0;k<6;k++)put(k%2?white:red,x+j*12,base+h+(k+.5)*H/6,z,6-k*.45,H/6,6-k*.45,0,'cylinder')
  }
 }
 // Two-level car carrier on the line outside the west gate.
 const bed=4.5
 if(!place('Factory Carrier Track',-34,bed-1.86,-376)){
  for(const x of [-36,-32])put(blue,x,bed+.38,-55,.34,.46,660)
  put(steel,-34,bed-1,-55,8,2,660)
  for(let z=-380;z<274;z+=3)put(dark,-34,bed+.1,z,6,.22,1)
 }else{
  for(let z=-358;z<274;z+=18)place('Factory Carrier Track',-34,bed-1.86,z)
 }
 for(let z=-355;z<=250;z+=42){
  if(!place('Carrier Line Viaduct Pier',-34,bed-14.48,z)){
   put(steel,-34,bed-7,z,5,12,4)
  }
  if(!place('Factory Catenary Mast',-37,-3,z)){
   put(steel,-40,5,z,.5,16,.5)
   put(steel,-37,13,z,7,.38,.38)
  }
  put(dark,-34,12,z,.1,.1,42)
 }
 for(const end of [-363,256]){
  if(place('Factory West Rail Shed',-34,-6,end,end>0?Math.PI:0))continue
  for(const s of sides)put(steel,-34+8*s,3,end,1,18,40)
  put(blue,-34,13,end,18,3,41)
  put(dark,-34,5,end+(end>0?17:-17),17,14,2)
  put(amber,-34,12,end+(end>0?-20:20),16,1,1)
 }
 // Transfer galleries spanning the road between production buildings.
 for(const d of [244,376,621,704,1152,1216,1770,2020,2730,3370]){
  const f=local(d)
  const bridge=f.place('Factory Transfer Skywalk')
  for(const a of sides){
   if(!bridge){
    f(steel,a*15,-2,0,1.5,26,2)
    f(amber,a*15,3,0,1.6,2,2.1)
    f(orange,a*24,11,0,29,1,1)
   }
   // Machine rooms receive the transfer galleries at both ends.
   const q=point(d,37*a).p
   if(clear(q.x,q.z,13)){
    if(f.place('Factory Machine Room',a*37,0,0,a>0?Math.PI:0))continue
    f(steel,a*37,1,0,17,26,18)
    f(glass,a*37,10,0,17.4,4,18.3)
    f(blue,a*37,14,0,18,1,19)
    f(white,a*37,15,0,10,1.8,4)
    for(let k=-1;k<=1;k++)f(amber,a*28.3,7.6,k*5,.4,.6,4)
   }
  }
  if(bridge)continue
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
  const bay=f.place('Factory Assembly Hall Bay')
  for(const s of sides){
   if(!bay){
    f(blue,23*s,7,0,1.6,42,1.6)
    f(glass,23*s,16,0,.4,18,10)
    f(steel,23*s,1,0,.7,12,10)
    f(steel,14*s,.15,0,8,1,9.6)
    f(amber,11*s,.65,0,.24,.21,10)
   }
   if(d%32===0){
    const pose=point(d,s*19),pivot=new T.Group()
    pivot.position.copy(pose.p);pivot.position.y+=.65
    pivot.rotation.y=pose.angle+(s>0?Math.PI:0)
    const arm=formaActor('factory',pivot,'Paint Cell Robot',2.55,0,0,0,3,3,3)
    if(arm)scene.add(pivot)
    car(f,s*13.9,.65,0,paints[d%5%4])
    robots.push([point(d),s,d%5,arm?pivot:null])
   }
  }
  if(bay)continue
  f(steel,0,26,0,48,1,9)
  f(orange,0,24,0,47,1.5,.7)
  f(aqua,0,23,0,30,.23,.7)
 }
 for(const [a,b,x,upper] of [[810,1090,-4.75,true],[2220,2380,-4.64,false]]){
  const width=upper?7.8:4
  for(let d=a+1;d<b;d+=2){
   const pose=roadPoint(d,x,upper),f=frame(pose)
   f.place('Factory Roller Belt',0,-.76,0,0,width/1.37,1,2/2.43)
   for(const s of sides)f(amber,width*.5*s,.12,0,.16,.12,2.2)
   belts.push([pose,width,d])
  }
 }
 // Sealed spray chambers with translucent colour curtains and inspection strips.
 for(let d=1290;d<=1670;d+=5){
  const f=local(d),i=Math.floor((d-1290)/95)%4,paint=paints[i]
  for(const s of sides){
   if(f.place('Factory Spray Booth Wall',s*11.4,0,0,-s*Math.PI/2,.63,1,1))continue
   f(white,s*12,2,0,1.2,16,8)
   f(blue,s*11.3,4,0,.3,5,8)
   f(paint,s*11,1,0,.24,1,8)
   f(glass,s*11,4.2,0,.44,3.8,4.7)
   f(aqua,s*10.86,7,0,.46,.39,8)
   f(white,s*10.9,4,0,.45,6,.25)
   if(d%15===0){
    f(steel,s*10.9,5,0,.8,9,1)
    f(paint,s*10.54,3.8,0,1.6,1.2,1.5)
   }
  }
  const curtain=(d-1290)%95===0&&f.place('Factory Paint Curtain Gate')
  if(!(curtain||f.place('Paint Cell Ceiling Rail'))){
   f(steel,0,10,0,26,1,7)
   f(paint,0,9,0,22,.55,.88)
   for(const s of sides)f(white,5*s,9.33,0,1,.28,6)
  }
  if((d-1290)%95===0){
   const mist=new T.Mesh(new T.PlaneGeometry(21,8),new T.MeshBasicMaterial({color:paint,side:T.DoubleSide,transparent:true,opacity:.14,depthWrite:false}))
   const pose=point(d)
   mist.position.copy(pose.p);mist.position.y+=4;mist.rotation.y=pose.angle;scene.add(mist)
   if(curtain)continue
   f(paint,0,8,0,22,1.5,2)
   for(const s of sides)f(paint,10.5*s,4,0,1,8,2)
  }
 }
 for(let d=2190;d<=2410;d+=10){
  const f=local(d)
  if(f.place('Press Line Crossbeam'))continue
  for(const s of sides){
   f(steel,s*13,1,0,1.6,18,1.6)
   f(orange,s*13,6,0,1.8,2,2)
  }
  f(amber,0,10,0,29,1.6,2)
  f(blue,0,9,0,25,.7,1)
 }
 // Paint sequence repeats in the outbound vehicle yard.
 function car(f,x,y,z,color){
  if(f.place?.('Assembly Line Coupe',x,y,z,0,1.35,1.65,1.42,new T.Color(color)))return
  f(color,x,y+1,z,2.8,1.1,5.9)
  f(blue,x,y+1.86,z,2.5,.83,3.45)
  f(color,x,y+2.32,z,2.48,.21,3.29)
  for(const a of sides)for(const b of sides)f(dark,x+1.3*a,y+.58,z+b*1.9,.45,1.16,1.18)
 }
 for(let d=2830;d<3015;d+=10)for(const s of sides){
  const f=local(d)
  f(steel,s*15,-1,0,10,2,13)
  car(f,s*15,0,0,paints[(d/10+(s+1))%4])
 }
 // The press line steps downhill with the bend. Its open left gallery
 // lets the driver see the dies closing against the billets on the island.
 const presses=[],bins=[0x34758a,0xd4662b,0x758697,0x2c586e]
 for(let d=2560;d<=2660;d+=5){
  const f=local(d)
  if(!f.place('Factory Press Gallery',-13)){
   f(blue,-13,15,0,29,1.2,6.8)
   f(glass,-25,6,0,1.2,17,6.2)
   f(steel,-25,-2,0,1.6,11,6.3)
   f(steel,-25,12,0,1.6,5,6.3)
   f(orange,-14,14,0,27,1.2,.6)
   f(white,-15,13.3,0,7,.28,.7)
   if(d%10===0){
    for(const x of [-24,-6]){
     f(steel,x,5,0,1,20,1)
     for(const y of [1,2.4,3.8])f(amber,x,y,0,1.1,.68,1.1)
    }
   }
  }
  if(d%20===10){
   const pose=point(d),die=formaActor('factory',scene,'Press Moving Die',pose.p.x,pose.p.y,pose.p.z,pose.angle)
   presses.push({pose,die})
   const platen=f.place('Press Lower Platen')
   if(!platen){
    f(dark,0,1,0,10,2,12)
   }
   f(orange,0,12,0,10,4,12)
   for(const z of [-5,5])for(const x of [-4,4])f(white,x,6,z,.82,10,.82,'cylinder')
   f(blue,0,8.7,0,4.6,2.7,4.6,'cylinder')
   if(!platen){
    f(amber,0,2.35,0,8,.7,9)
    f(steel,0,2.86,0,6,.35,8)
   }
  }
 }
 // The outdoor yard follows the opposite kerb, with an aisle for the forklift.
 for(let d=2545;d<=2675;d+=5){
  const f=local(d)
  f(steel,37,-4,0,28,8,7.6)
  f(amber,23,.09,0,.24,.14,6)
  f(white,31,.1,0,.22,.12,3)
  if(d%10===0){
   const n=d/10
   for(let j=0;j<2+n%3;j++){
    const h=1.6+3.2*j
    if(f.place('Factory Yard Bin',39,h-1.5,0,-Math.PI/2,.97,3/3.18,.97))continue
    f(bins[(n+j)%4],39,h,0,12,3,9)
    for(const s of sides)f(dark,32.95,h,s*2,.24,2.8,.22)
    f(white,32.92,h+.4,0,.28,.7,2)
   }
  }
 }
 for(const d of [2570,2630]){
  const f=local(d)
  if(f.place('Factory Yard Bridge Crane',36))continue
  for(const s of [24,48]){
   for(const z of [-4,4])f(amber,s,6,z,.9,18,.9)
   f(orange,s,15,0,2,2,12)
  }
  for(const z of [-3,3])f(amber,36,16,z,30,1.5,1.2)
  f(blue,35,15,0,5,1,8)
  f(glass,35,13.4,3,2.8,2.6,2.7)
 }
 // The outbound depot shares a level apron with the loaded rail siding.
 // The opposite road runs through a succession of optical inspection hoops.
 const lift=local(3150)
 if(!lift.place('Factory Outbound Lift Hall')){
  lift(blue,0,1,0,19,2,49)
  for(const s of sides){
   lift(steel,s*9,8,0,1.5,14,48)
   lift(glass,s*9.8,10,0,.24,4,48)
   lift(orange,s*10,8,0,.3,.5,48)
   for(let i=-22;i<=22;i+=4)lift(white,s*10,10,i,.4,4,.32)
   lift(blue,0,9,s*23,18,15,2)
  }
  lift(white,0,15,0,21,1,50)
  for(const x of [-5,5])for(const z of [-18,-6,6,18]){
   lift(dark,x,15.6,z,6,.9,6)
   lift(steel,x,16.3,z,5,1.4,5,'cylinder')
  }
 }
 const sensors=[]
 for(let d=3090;d<=3210;d+=6){
  const f=local(d)
  f(steel,31,-1,0,9,2,7)
  if(!f.place('Factory Inspection Hoop',20.3)){
   for(const x of [13,27.6]){
    f(blue,x,4,0,.95,9,1.6)
    f(aqua,x,4,0,1.03,5,1.74)
    f(amber,x,1,0,1.15,1.8,1.8)
   }
   f(steel,19.75,9,0,15,.9,1.6)
  }
  const pose=point(d),head=formaActor('factory',scene,'Optical Inspection Rail',0,0,0,pose.angle)
  sensors.push([pose,d,head])
  if(d%12===6){
   const pallet=f.place('Factory Vehicle Pallet',31)
   if(!pallet)f(steel,31,.35,0,5,.7,8)
   car(f,31,pallet ? .77 : .7,0,paints[(d-3090)/12%4])
   if(!pallet)for(const z of [-3,3])f(orange,31,.8,z,4.6,.6,.4)
  }
 }
 const rail=local(3150)
 rail(steel,-33,-.74,0,14,1.5,155)
 for(const x of [-35,-31])rail(white,x,.17,0,.3,.34,155)
 for(let z=-76;z<76;z+=3)rail(dark,-33,.055,z,6,.1,.7)
 for(let z=-60;z<=60;z+=15){
  const carrier=rail.place('Factory Auto Carrier',-33,.34,z,0,1,.91,.97)
  if(!carrier){
   rail(blue,-33,1,z,7,1.2,14.7)
   rail(amber,-33,4.6,z,7,.41,14.7)
  }
  for(const s of sides){
   if(!carrier){
    rail(steel,-33,4.1,z+s*7,7,7,.35)
   }
   for(let i=0;i<2;i++)car(rail,-33,1.6+i*3.2,z+s*3.4,paints[(z+60)/15%4])
  }
 }
 for(const z of [-47,47]){
  if(rail.place('Factory Siding Gantry',-26,0,z))continue
  for(const x of [-40,-12])rail(amber,x,5,z,1.4,13,1.4)
  rail(orange,-26,11.8,z,31,2,2)
  rail(white,-20,10.6,z,8,.4,1)
 }
 // Freight connection back to the carrier line visible on the start grid.
 // An enclosed warehouse joins the short siding to the loading terminal.
 for(const [x,z,w,l] of [[48,313,117,61],[152,382,76,108],[301,334,72,93],[364,235,32,55]]){
  if(!clear(x,z,Math.hypot(w,l)/2))continue
  const y=heightAt(x,z)
  if(place('Factory Freight Terminal',x,y,z,0,(w+1)/33,1,(l+1)/57.18))continue
  put(steel,x,y+4,z,w,22,l)
  put(blue,x,y+15,z,w+1,1,l+1)
  for(const s of sides){
   put(glass,x,y+10,z+s*l/2,w,5,.25)
   put(amber,x,y+7,z+s*l/2,w,1,.28)
   put(glass,x+s*w/2,y+10,z,.25,5,l)
   put(amber,x+s*w/2,y+7,z,.28,1,l)
  }
 }
 const train=Array.from({length:9},()=>formaActor('factory',scene,'West Gate Loaded Carrier',-34,bed+.61))
 const truck=new T.Group()
 scene.add(truck)
 const body=formaActor('factory',truck,'Factory Lift Truck',0,0,-1.5,Math.PI,2.2,2,2.1)
 const load=formaActor('factory',truck,'Lift Truck Pallet Load',0,0,-4.1)
 const moving=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),1100)
 moving.frustumCulled=false
 scene.add(moving)
 const obj=new T.Object3D(),color=new T.Color()
 let count
 function draw(tint,x,y,z,w,h,l,yaw=0,kind,tilt=0){
  obj.position.set(x,y,z);obj.rotation.set(0,yaw,tilt,'YXZ');obj.scale.set(w,h,l);obj.updateMatrix()
  moving.setMatrixAt(count,obj.matrix);moving.setColorAt(count++,color.setHex(tint))
 }
 return (t,distance=0)=>{
  count=0
  const a=wrap(distance)
  const inYard=a>2120&&a<2960
  truck.visible=inYard
  for(const {die} of presses)if(die)die.visible=inYard
  if(inYard){
   presses.forEach(({pose,die},i)=>{
    const f=frame(pose,draw),y=3.72+3.2*Math.abs(Math.sin(t*1.65-i*.54))
    if(!die){
     f(white,0,(y+10)/2,0,2,10-y,2)
     f(orange,0,y,0,9,1.35,9)
     f(y<4.2?amber:dark,0,y-.67,0,7.6,.25,8)
    }else die.position.y=pose.p.y+y-.7
    if(y<4.2)for(let k=-3;k<=3;k++)f(amber,-4.8,3.1+Math.cos(t*25+k)*.5,k,.6,.17,.13)
   })
   const pose=point(2605+43*Math.sin(t*.38),27),fork=frame(pose,draw)
   truck.position.copy(pose.p);truck.rotation.y=pose.angle
   if(!body){
    fork(amber,0,.92,0,3.6,1.5,5)
    fork(blue,0,2.5,0,3,2.2,2.5)
    fork(glass,0,2.75,0,3.1,1.2,2.6)
    fork(amber,0,3.8,0,3.5,.4,3.3)
    for(const s of sides){
     fork(dark,s*1.2,2.4,-2.5,.34,5,.47)
     for(const z of [-1.7,1.7])fork(dark,s*1.72,.74,z,.56,1.5,1.42)
    }
   }
   if(load)load.position.y=.95+.9*Math.cos(t*.76)
   else fork(white,0,1.9+.9*Math.cos(t*.76),-4.1,3.8,1.9,3)
  }
  const inspecting=a>2670||a<120
  for(const [pose,d,head] of sensors){
    if(head)head.visible=inspecting
    if(!inspecting)continue
    const f=frame(pose,draw),active=Math.abs(d-a-10)<14
    f(active?0x57ff86:aqua,19.75,8.36,0,12,.42,1)
    const x=19.75+4*Math.sin(t*2.7+d*.09)
    if(head)head.position.set(pose.p.x+x*Math.cos(pose.angle),pose.p.y+7.55,pose.p.z-x*Math.sin(pose.angle))
    else f(active?white:blue,x,8,0,2,.61,1.2)
  }
  for(const [pose,w,d] of belts){
   const f=frame(pose,draw)
   f((d+Math.floor(t*16)*2)%8===0?aqua:blue,0,.11,0,w,.08,.28)
  }
  for(const [pose,s,i,pivot] of robots){
   const f=frame(pose,draw),phase=t*2.1+i
   const a=.48+.31*Math.sin(phase),b=.8+.24*Math.cos(phase)
   const x=19-5*Math.sin(a),y=2+5*Math.cos(a),end=x-3.4*Math.cos(b),v=y-3.4*Math.sin(b)
   if(pivot){
    // Pivot below the shoulder. Aim the nozzle at the moving paint spot.
    pivot.rotation.z=Math.atan2(v-.65,19-end)-Math.atan2(3.15,5.7)
    pivot.scale.setScalar(Math.hypot(v-.65,19-end)/Math.hypot(3.15,5.7))
   }else{
    f(blue,s*19,.7,0,3,3,3)
    f(orange,s*(19+x)/2,(y+2)/2,0,1.1,5,1.2,'box',s*a)
    f(dark,x*s,y,0,1.5,1.5,1.6)
    f(amber,s*(x+end)/2,(y+v)/2,0,3.4,.85,1,'box',s*b)
    f(steel,end*s,v,0,.7,1.2,.7)
   }
   if(Math.sin(phase*18)>.1)f(aqua,end*s,v-.65,0,.43,.43,.43)
  }
  for(let i=0;i<9;i++){
   const z=-363+(t*13+i*19)%619
   if(train[i]){train[i].position.z=z;continue}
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
