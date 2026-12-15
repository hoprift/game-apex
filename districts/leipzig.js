import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {withCityShadows} from './leipzig-light.js'
import {point,length,islandWidth,blocks,forked,widening} from '../route.js'
import bridges from './leipzig-bridges.js'
import streets from './leipzig-streets.js'

const ivory=0xffedc4,slate=0x354455,glass=0x244863,red=0xb74228,copper=0x35827b,gold=0xffc12e
const sides=[-1,1]
import arena from './leipzig-arena.js'
import monument from './leipzig-monument.js'
import centre from './leipzig-centre.js'
import park from './leipzig-park.js'

export default function leipzig({put,scene,clear,place=()=>false}){
 place=withCityShadows(scene,place)
 let seed=1989
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function sign(text,x,y,z,w,h,yaw=0,bg='#15436b'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=192
  const c=canvas.getContext('2d')
  c.fillStyle=bg;c.fillRect(0,0,1024,192)
  if(text!=='mdr'){c.fillStyle='#ffcf32';c.fillRect(0,174,1024,18)}
  c.fillStyle='white';c.font='bold 124px sans-serif';c.textAlign='center'
  if(text==='mdr')c.scale(2.4,1)
  c.fillText(text,text==='mdr'?512/2.4:512,132,960)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;scene.add(mesh)
 }
 // Paved city blocks give way to a continuous lawn south of the centre.
 for(let i=0;i<20;i++)for(let j=0;j<10;j++){
  if(j===9&&i>=5&&i<=11)continue
  put(0xc8b7a3,-270.5+i*79,-.42,-613.5+j*67,79,.65,67)
 }
 put(0xb9ad9f,-60,-.38,72,232,.65,100)
 for(let x=-90;x<1200;x+=140)put(0x83818a,x,-.14,-344,13,.22,592)
 for(let z=-560;z<-32;z+=112)put(0x83818a,500,-.15,z,1500,.23,13)

 // Altes Rathaus, the offset clock tower and gabled market frontage.
 const frontage=place('Old Town Hall Frontage',47,-.25,-228,-Math.PI/2,1.08)
 if(frontage)for(let i=1;i<6;i++)place('Old Town Hall Frontage',47,-.25,-228+i*16,-Math.PI/2,1.08)
 if(!frontage){
  put(0xffcb76,47,8,-188,24,17,93)
  put(red,47,22,-188,28,12,98,0,'roof')
  for(let z=-231;z<-141;z+=5){
   put(glass,34.9,3,z,.3,6,3.8)
   for(const y of [9,13])put(glass,34.8,y,z,.5,2.4,1.65)
   if((z+231)%15===0){
    put(ivory,36,17,z,5,4,7)
    put(red,36,21,z,8,5,8,0,'roof')
    put(glass,33.4,17,z,.3,2,2)
   }
  }
  for(const y of [6.8,15.8])put(ivory,34.5,y,-188,1.5,.7,95)
 }
 if(!place('Old Town Hall Clocktower',33,0,-204,-Math.PI/2)){
  put(0xffce79,33,15,-204,11,31,11)
  for(const y of [22,30,39])put(copper,33,y,-204,13,1.5,13)
  put(copper,33,34,-204,8,9,8,0,'cylinder')
  put(copper,33,45,-204,12,15,12,0,'cone')
  put(gold,33,53,-204,2,2,2,0,'tree')
  for(const [x,color,size] of [[27.3,gold,6],[27,slate,5.3]])put(color,x,26,-204,size,.4,size,0,'cylinder',Math.PI/2)
  put(ivory,26.7,27,-204,.2,2,.25)
  put(ivory,26.7,26,-203.3,.2,.26,1.5)
 }
 sign('ALTES RATHAUS',27.3,9,-204,10,1.8,-Math.PI/2)

 // Gründerzeit streets with shops, cornices and rear courtyards.
 function house(x,z,h,w,detail){
  const tint=[0xffdfa5,0xf5b292,0xe9caac,0xe8a573,0xe6e1bb,0xacc5bf][Math.floor(random()*6)]
  if(place('Leipzig Wilhelminian Block',x,-.2,z,0,w/20,(h+6)/22.26,w/20,new T.Color(tint).lerp(new T.Color(0xffffff),.54))){
   random() // Preserve the seeded roof and shop colour sequence.
   if(detail)random()
   return
  }
  put(tint,x,h/2-.4,z,w,h+1,w)
  put(slate,x,h,z,w+1,.65,w+1)
  put(random()<.5?red:0x5d5558,x,h+3,z,w+1,6,w+1,0,'roof')
  if(!detail){
   for(let y=3;y<h;y+=4)put(0x695f61,x,y,z,w+.15,1.4,w+.15)
   return
  }
  put(ivory,x,4.6,z,w+.5,.6,w+.5)
  for(const s of sides)for(let k=-6;k<=6;k+=4){
   for(let y=2;y<h-1;y+=4){
    const a=y===2?3:1.75
    put(glass,x+k,y,z+s*w/2,a,2.4,.22)
    put(glass,x+s*w/2,y,z+k,.22,2.4,a)
   }
  }
  put(random()<.5?copper:red,x,3.8,z,w+2,.36,w+2)
 }
 for(let x=-250;x<1250;x+=28)for(let z=-616;z<615;z+=28){
  if(x<151&&z>100&&z<244||x>100&&x<650&&z>-53&&z<38)continue
  if(Math.abs(x-525)<33&&z<-190||x>585&&x<815&&z<-312)continue
  if(Math.hypot(x-82,z+305)<30)continue
  if(x>110&&z>0&&z<590&&x<1040)continue
  if(x>-50&&x<199&&z>230&&z<510||x>322&&x<492&&z>580)continue
  if(x>230&&x<483&&z>-175&&z<30&&!clear(x,z,48))continue
  if(x>-40&&x<30||x<115&&x>0&&z<-105&&z>-305)continue
  if(x>130&&x<508&&z>-446&&z<-245||x>738&&x<1040&&z>-380&&z<135)continue
  if(x>405&&x<740&&z>-350&&z<-.5*(740-x)-72)continue
  if(Math.abs(x%140)<12||Math.abs((z+560)%112)<12||!clear(x,z,17))continue
  house(x,z,16+4*Math.floor(random()*5),20+random()*3,!clear(x,z,58))
 }
 function tree(x,z,h){
  if(place('Leipzig Street Lime',x,-.3,z,h,h/12,h/12,h/12)){random();random();return}
  put(0x714939,x,h*.26-.3,z,.72,h*.58,.72)
  put(random()<.5?0x31804a:0x4c913a,x,h*.65,z,h*.72,h*.78,h*.69,h,'tree')
  put(random()<.5?0x89bd39:0x72b74a,x+1,h*.87,z,h*.56,h*.54,h*.53,-h,'tree')
 }
 const [market]=blocks()
 // Market stalls on the right, a covered passage on the left.
 for(let i=-4;i<=4;i++){
  const d=market.center+i*7
  const local=(x,y,color,w,h,l,kind)=>{
   const {p,angle}=point(d,x)
   put(color,p.x,y,p.z,w,h,l,angle,kind)
  }
  const arcade=point(d,-islandWidth(d)-6),stall=point(d,6)
  if(!place('Leipzig Market Arcade',arcade.p.x,0,arcade.p.z,arcade.angle)){
   for(const x of [-islandWidth(d)+.8,-islandWidth(d)-13.2])local(x,4,ivory,.82,8,.82)
   local(-islandWidth(d)-6,8,red,15.8,1,8)
   local(-islandWidth(d)-6,7.4,gold,11,.25,.6)
  }
  if(!place('Leipzig Fruit Kiosk',stall.p.x,0,stall.p.z,stall.angle)){
   local(6,1,0xa35e37,5,1.6,5)
   local(6,2.5,slate,.3,3,.3)
   local(6,4,i%2?red:copper,7,2,7,'roof')
   for(let j=0;j<4;j++)local(8,2,[gold,red,0x93ca33,0xff7922][j],1,.9,1,'tree')
  }
 }
 // Street lamps are kept below the two skyline views.
 for(let d=0;d<length;d+=22){
  if(forked(d)||islandWidth(d)||d>1130&&d<1530||d>1930&&d<4135)continue
  for(const s of sides){
   if(s>0&&d>255&&d<713)continue
   const {p,angle}=point(d,s*(13.8+widening(d)))
   if(p.x<0||!clear(p.x,p.z,.5))continue
   if(place('Leipzig Street Lantern',p.x,p.y-.25,p.z,angle))continue
   put(slate,p.x,p.y+3,p.z,.2,7,.2)
   put(ivory,p.x,p.y+6.6,p.z,.9,1.4,.9)
   put(slate,p.x,p.y+7.6,p.z,1.4,.7,1.4,angle,'roof')
  }
 }
 const modules=[arena,monument,centre,park,bridges,streets]
 const animations=modules.map(build=>build({scene,put,sign,clear,tree,place})).filter(Boolean)
 const trams=tramLine(scene,put,place)
 const life=cityLife(scene,put,sign,clear,random,place)
 return (t,d)=>{trams(t);life(t);for(const move of animations)move(t,d)}
}

function tramLine(scene,put,place){
 const blue=0x16458b,black=0x172b42
 const parts=[]
 function panel(color,x,y,z,w,h,l,tilt=0){
  const m=new T.Matrix4().makeRotationZ(tilt)
  m.scale(new T.Vector3(w,h,l)).setPosition(x,y,z)
  parts.push([m,new T.Color(color)])
 }
 for(const z of [-10,0,10]){
  panel(blue,0,.54,z,2.85,.85,9.85)
  panel(gold,0,2,z,2.87,2.4,9.85)
  panel(black,0,2.18,z,2.92,1.58,9.9)
  panel(ivory,0,3.35,z,2.8,.32,9.7)
  for(const s of sides){
   panel(gold,0,2.15,z+s*4.5,2.96,2.25,.25)
   panel(blue,0,1.7,z+s*2.7,2.96,2.9,1.6)
   panel(black,0,2.14,z+s*2.7,3,1.5,1.28)
   panel(slate,0,.32,z+s*3,2.97,.65,1.48)
   panel(ivory,s*.95,.96,s*4.95+z,.52,.24,.1)
  }
  panel(gold,0,2.8,z,2.95,.11,.12)
 }
 for(const s of sides)panel(slate,s*.47,4.52,0,.11,2.36,.1,s*.45)
 panel(slate,0,5.6,0,2.3,.12,.12)
 const fleet=[]
 for(const s of sides){
  const x=-19+s*2.5
  if(place('Leipzig Inlaid Tramway',x,-.22,-654)){
   for(let z=-642;z<660;z+=12)place('Leipzig Inlaid Tramway',x,-.22,z)
  }else{
   put(0x706c6a,x,-.1,0,4,.16,1320)
   for(const r of sides)put(slate,x+r*.78,.02,0,.16,.11,1320)
  }
  put(slate,x,5.65,0,.06,.06,1320)
  for(let i=0;i<4;i++){
   const model=formaActor('leipzig',scene,'Leipzig Articulated Tram')
   if(model){fleet.push({tram:model,x,s,start:i*300+s*147});continue}
   const tram=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
   parts.forEach(([m,c],j)=>{tram.setMatrixAt(j,m);tram.setColorAt(j,c)})
   tram.name='Leipzig · Tram'
   scene.add(tram)
   fleet.push({tram,x,s,start:i*300+s*147})
  }
 }
 for(let z=-640;z<=640;z+=32){
  put(slate,-24,3,z,.21,7,.21)
  put(slate,-20,5.8,z,9,.16,.16)
 }
 return t=>{
  for(const {tram,x,s,start} of fleet)tram.position.set(x,0,T.MathUtils.euclideanModulo(start+s*t*13+600,1200)-600)
 }
}

// Moving scenery shares one draw call. Recompute the transforms from
// race time so seeking in the preview also resets every moving object.
function cityLife(scene,put,sign,clear,random,place){
 const shirts=[0xf65444,0x2975b4,gold,0x19bca6,0xdf5592,ivory]
 const skin=[0xf4ba87,0x945039,0xde8b53]
 const paint=()=>shirts[Math.floor(random()*shirts.length)]
 const updates=[]
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),1024)
 mesh.name='Leipzig · Stadtleben'
 mesh.frustumCulled=false
 scene.add(mesh)
 const tmp=new T.Object3D()
 let count=0
 function moving(color,x,y,z,w,h,l,yaw=0,roll=0){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,l)
  tmp.rotation.set(0,yaw,roll,'YXZ');tmp.updateMatrix()
  mesh.setMatrixAt(count,tmp.matrix);mesh.setColorAt(count++,new T.Color(color))
 }
 function person(x,z,y=0,cheer=false){
  const shirt=paint(),tone=skin[Math.floor(random()*3)]
  if(!cheer&&place('Messe Cheering Visitor',x,y,z,shirt%6)){random();return}
  put(slate,x,y+.44,z,.52,.9,.42)
  put(shirt,x,y+1.23,z,.78,.85,.51)
  put(tone,x,y+1.95,z,.58,.61,.58,0,'tree')
  put(random()<.7?0x533527:shirt,x,y+2.17,z,.62,.2,.6)
  if(cheer){
   const phase=random()*6
   updates.push(t=>moving(shirt,x+.56,y+1.8,z,.23,1,.26,0,-.55+.53*Math.sin(5*t+phase)))
  }
 }
 function cafe(x,z,color){
  const pair=place('Leipzig Cafe Pair',x,-.15,z)
  if(!pair){
   put(slate,x,1.8,z,.14,3.8,.14)
   put(color,x,4,z,6,1.5,6,0,'cone')
   put(ivory,x,3.27,z,6,.22,6,0,'cylinder')
   put(ivory,x,1.15,z,2.4,.22,2.4,0,'cylinder')
  }
  for(const s of sides){
   if(!pair){
    put(0x875238,x+1.6*s,.55,z,.8,1,.86)
    put(0x875238,x+2*s,1.1,z,.16,1.4,.86)
   }
   person(x+s*1.6,z,-.19)
  }
 }
 for(let z=-222;z<=-145;z+=9)cafe(21,z,z%2?red:copper)
 // Tram platforms and shelters on the finishing boulevard.
 for(const z of [-55,65,157,243]){
  put(ivory,-27,.25,z,5,.64,42)
  if(!place('Leipzig Tram Shelter',-27,.35,z,Math.PI/2)){
   put(copper,-27,4,z,6,.45,18)
   for(const s of sides)put(slate,-29,2,z+s*8,.28,4,.28)
   put(glass,-29,2,z,.24,3,16)
  }
  if(!place('Leipzig Tram Stop Sign',-25,0,z-11,1.1)){
   put(gold,-25,2.5,z-11,.17,5,.17)
   sign('H',-25,5,z-11,1.8,1.8,1.1,'#29794e')
  }
  for(let i=0;i<12;i++)person(-27+random(),z+random()*28-14,.5)
 }
 for(let d=0;d<length;d+=13){
  if(d>704&&d<4145||d>255&&d%2)continue
  const side=d%2?1:-1
  const {p,angle}=point(d,side*18)
  if(p.x<12||!clear(p.x,p.z,3)||d<160)continue
  const body=paint()
  if(place('Leipzig Boulevard Compact',p.x,0,p.z,angle,1,1,1,new T.Color(body).lerp(new T.Color(0xffffff),.5)))continue
  put(slate,p.x,.36,p.z,2.3,.7,4.92,angle)
  put(body,p.x,.82,p.z,2.4,.74,5.2,angle)
  put(glass,p.x,1.48,p.z,2.14,.72,3.2,angle)
  put(body,p.x,1.88,p.z,2.18,.18,3.22,angle)
  for(const s of sides)put(ivory,p.x-2.6*Math.sin(angle)+s*.8*Math.cos(angle),.9,p.z-2.6*Math.cos(angle)-s*.8*Math.sin(angle),.49,.27,.12,angle)
 }
 function fountain(x,z,r){
  put(ivory,x,.38,z,r*2,.95,r*2,0,'cylinder')
  put(0x29b6d2,x,.89,z,r*1.88,.15,r*1.88,0,'cylinder')
  put(copper,x,2.5,z,1.8,5,1.8,0,'cylinder')
  put(copper,x,5,z,r*.84,.55,r*.84,0,'cylinder')
  updates.push(t=>{
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,h=3+2*Math.sin(t*2+a*3)
    const u=x+Math.sin(a)*r*.69,v=z+Math.cos(a)*r*.69
    moving(0x86eaff,u,1+h/2,v,.24,h,.24)
    moving(ivory,u,1.2+h,v,.36,.38,.36)
   }
   const jet=6+3*Math.sin(t*2)
   moving(0x95edff,x,5+jet/2,z,.62,jet,.62)
  })
 }
 fountain(82,-305,9)
 // Regional railway crosses above both lanes before the panorama bridge.
 const railX=525
 put(0x485266,railX,11,-415,11,2,422)
 for(const s of sides){
  put(copper,railX+s*5,12.4,-415,.6,1.1,422)
  put(slate,railX+s*1,12,-415,.18,.3,422)
 }
 for(let z=-610;z<-210;z+=22){
  if(clear(railX,z,4))put(0xaca89e,railX,5,z,6,11,4)
 }
 for(const z of [-560,-266]){
  if(place('Leipzig Central Train Hall',railX,0,z))continue
  put(0xb86440,railX,6,z,34,12,120)
  for(const s of sides)for(let k=-55;k<=55;k+=10)put(glass,railX+s*16,17,z+k,1,11,9)
  put(slate,railX,23,z,36,2,120)
  put(copper,railX,28,z,37,9,119,0,'roof')
 }
 if(!place('Leipzig HBF Rail Sign',railX-5.8,9.5,-402,-Math.PI/2)){
  sign('LEIPZIG  HBF',railX-5.6,11,-402,20,2.2,-Math.PI/2)
 }
 const coaches=Array.from({length:5},()=>formaActor('leipzig',scene,'Leipzig Regional Coach',0,0,0,0,1,1,.95))
 updates.push(t=>{
  const mid=-411+118*Math.sin(t*.25)
  for(let i=-2;i<=2;i++){
   const z=mid+i*19
   if(coaches[i+2]){coaches[i+2].position.set(railX,12,z);continue}
   moving(0xe13f2e,railX,14,z,3.9,3.7,18.75)
   moving(ivory,railX,15.95,z,4,.32,18.85)
   moving(ivory,railX,12.9,z,4,.29,18.85)
   for(let k=-3;k<=3;k++)moving(glass,railX,14.6,z+k*2.36,4,1.46,2.12)
  }
 })
 // Exhibition concourse and the double M at the elevated branch.
 for(const s of sides){
  const z=s===1?-519:-361
  const hall=place('Messe Glass Hall',624,0,z,s===1?0:Math.PI,.92)
  if(hall)for(let i=1;i<5;i++)place('Messe Glass Hall',624+33*i,0,z,s===1?0:Math.PI,.92)
  if(!hall){
   put(glass,690,11,z,164,23,48)
   for(let x=612;x<=768;x+=6)put(ivory,x,11,z,1,23,49)
   put(slate,690,24,z,169,3,54)
   for(let i=0;i<5;i++)put(0x80b9cb,690,26+i*1.4,z,164,2,50-i*7)
  }
  sign('LEIPZIGER MESSE',690,18,z+(hall?27.2:25)*s,62,7,s===1?0:Math.PI)
  for(let i=0;i<12;i++){
   const x=620+i*13,front=z+34*s
   if(!clear(x,front,6))continue
   if(!place('Messe Entrance Bay',x,0,z+30*s,s===1?0:Math.PI)){
    put(slate,x,6,front,.18,12,.18)
    put(i%2?0x158ed3:gold,x,8,front,2.7,7,.14,-.65)
    put(ivory,x,3.8,z+28*s,12,.48,7)
    put(glass,x,1.9,z+25*s,6,3.8,.7)
   }
   for(let j=0;j<6;j++)person(x+random()*9-4,front+random()*4*s)
  }
 }
 if(!place('Leipzig Double M Pylon',794,0,-481)){
  for(const y of [22,34])for(const s of sides){
   put(0x3381cf,794+s*11,y,-481,4,16,4)
   put(0x3381cf,794+s*5.5,y,-481,4,18,4,0,'box',s*-.74)
  }
  put(slate,794,8,-481,4,17,4)
 }

 for(const [a,b,side] of [[745,802,-1],[920,1080,-1],[1460,1660,-1],[1790,1930,1],[4140,4290,1]]){
  for(let d=a;d<b;d+=2.6){
   const {p}=point(d,side*(11.7+widening(d)+islandWidth(d)+random()*.8))
   person(p.x,p.z,p.y,random()<.38)
  }
 }
 return t=>{
  count=0
  for(const update of updates)update(t)
  mesh.count=count
  mesh.instanceMatrix.needsUpdate=true
  mesh.instanceColor.needsUpdate=true
 }
}
