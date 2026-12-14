import {tower} from './skyline.js'
import {broadleaf,palm} from './vegetation.js'
import * as T from 'three'
import {box} from './car.js'
import {jumps,forked,gap,course,length,point,interior,inSector,extraWidth,waterfront,turn} from './route.js'

export function destinations(props,scene,heightAt){
 if(course.zone<5)return ()=>{}
 let seed=547
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const gold=0xffce73,ivory=0xfff0ce,glass=0x508da3,ink=0x211c30,red=0xc42d28
 function at(d,x){
  const g=new T.Group(),{p,angle}=point(d,x+(x>0?extraWidth(d):0))
  g.position.copy(p);g.rotation.y=angle;props.add(g)
  return g
 }
 function shape(g,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
  m.position.set(x,y,z);g.add(m);return m
 }
 if(course.zone===10){
  for(let d=20,i=0;d<length;d+=38,i++){
   const s=i%2?1:-1
   if(s<0&&(d<305||Math.abs(d-1820)<28)||s>0&&Math.abs(d-3520)<44)continue
   const g=at(d,s*(i%3?16:21))
   if(i%3===0){
    shape(g,new T.CylinderGeometry(7,7.8,5,16),0xbcc4d5,0,.5,0)
    shape(g,new T.CylinderGeometry(7.5,7.5,1.4,16),ink,0,2,0)
    shape(g,new T.SphereGeometry(7,16,8,0,Math.PI*2,0,Math.PI/2),0xe8edfa,0,3,0).scale.y=.74
    for(let j=-4;j<=4;j++)box(g,0x57faff,-s*7.52*Math.cos(j*.29),2,7.52*Math.sin(j*.29),.38,.68,.85)
    shape(g,new T.CylinderGeometry(1.03,1.45,.54,8),0x526581,0,8.15,0)
    box(g,ink,0,9,0,.2,5,.2)
    box(g,red,0,11.6,0,.42,.52,.42)
   }else{
    box(g,ivory,0,1,0,.35,5,.35)
    box(g,0x4a536a,0,.12,0,1.65,.46,2.1)
    for(const z of [-1,1])box(g,0x7489a3,0,2.54,z,.19,2.8,.18).rotation.x=z*.81
    const panel=new T.Group();g.add(panel);panel.position.y=3.5;panel.rotation.z=s*.56
    box(panel,0xa5bedf,0,0,0,4,.14,9)
    for(let j=-2;j<=2;j++)for(const a of [-1,1])box(panel,0x203774,a,.1,j*1.78,1.86,.08,1.66)
   }
  }
  return
 }
 function spire(g){
  for(let j=0;j<8;j++){
   const w=17-j*1.95,y=j*11
   shape(g,new T.CylinderGeometry(w*.48,w*.52,12,10),glass,0,y+5,0)
   for(let i=0;i<5;i++)shape(g,new T.CylinderGeometry(w*.53,w*.53,.36,10),i?ivory:gold,0,y+i*2.2,0)
   for(let i=0;i<3;i++){
    const a=2.094*i+j*.44
    shape(g,new T.CylinderGeometry(w*.18,w*.2,13,7),0x85b8c5,w*.44*Math.cos(a),y+5,w*.44*Math.sin(a))
   }
  }
  shape(g,new T.CylinderGeometry(.1,.87,21,8),ivory,0,96,0)
 }
 function sail(g){
  g.position.y=0
  shape(g,new T.CylinderGeometry(16,19,4,14),0xffdba6,0,-1.8,0)
  for(let i=0;i<21;i++){
   const t=i/21,w=4+Math.sin((t*.8+.17)*Math.PI)*15
   box(g,0x4685a6,0,i*2.25+1.15,0,w,2.3,9)
   box(g,ivory,0,i*2.25+2.18,0,w+.35,.36,9.3)
   box(g,ivory,-w/2,i*2.25+1.15,0,1.3,2.65,10)
  }
  box(g,ivory,6,26,0,1.2,55,1.2).rotation.z=.085
  shape(g,new T.CylinderGeometry(4,4,.85,16),gold,-9,39,0)
 }
 function sakura(g){
  const h=3+rand()*3
  broadleaf(g,shape,h,'sakura',Array.from({length:6},rand))
 }
 function pagoda(g){
  for(let i=0;i<5;i++){
   const w=10-i*1.2
   box(g,red,0,2+i*4,0,w,4,w)
   box(g,0xffc15c,0,2.3+i*4,0,w+.1,1.32,w+.1)
   shape(g,new T.CylinderGeometry(w*.4,w*1.13,2.15,4),ink,0,4+i*4,0).rotation.y=Math.PI/4
  }
  shape(g,new T.ConeGeometry(.68,5,8),gold,0,23,0)
 }
 function torii(d){
  const g=at(d,0)
  for(const s of [-1,1]){
   box(g,red,10.8*s,4.7,0,.9,11,1).rotation.z=s*.045
   box(g,ink,11*s,.71,0,1.33,2,1.35)
   for(const x of [6,8])shape(g,new T.SphereGeometry(.59,8,7),0xff772e,x*s,6.83,0)
  }
  box(g,red,0,7.95,0,25,.86,1)
  box(g,red,0,10,0,27,1,1.4)
  box(g,ink,0,10.69,0,28,.55,2)
  box(g,gold,0,9,0,1.53,2.7,.98)
 }
 function vent(g,h,w){
  const sides=10
  // Extend the foot below the lowest shore or hillside under the volcano.
  let floor=-2.3
  for(let i=0;i<sides;i++){
   const a=i*Math.PI*2/sides
   floor=Math.min(floor,heightAt(g.position.x+w*Math.cos(a),g.position.z+w*Math.sin(a)))
  }
  const drop=Math.max(0,g.position.y-floor-3)
  if(drop>0)shape(g,new T.CylinderGeometry(w,w*1.08,drop,sides),0x382838,0,-4-drop/2,0)
  shape(g,new T.CylinderGeometry(w*.42,w,h+4,sides),0x382838,0,h/2-2,0)
  shape(g,new T.CylinderGeometry(w*.36,w*.44,h*.12,sides),0xff5414,0,h*.99,0)
  shape(g,new T.CylinderGeometry(w*.29,w*.37,h*.08,sides),0xffb232,0,h*1.08,0)
  for(let j=0;j<5;j++){
   const a=(j*4+1)*Math.PI/sides
   const fissure=box(g,0xff5216,Math.sin(a)*w*.68,h*.5-2,Math.cos(a)*w*.68,w*.045,Math.hypot(h+4,w*.552),.52)
   fissure.rotation.order='YXZ';fissure.rotation.y=a;fissure.rotation.x=-Math.atan2(w*.552,h+4)
  }
 }
 function beachHut(g,i){
  const paint=[0xff565a,0x04b4ab,0xffb620][i%3]
  box(g,paint,0,1.15,0,5,4.6,6)
  box(g,ivory,0,3.43,0,5.6,.24,7)
  shape(g,new T.CylinderGeometry(.6,5.1,2.4,4),0xc68339,0,4.64,0).rotation.y=Math.PI/4
  for(const z of [-2.86,2.86])box(g,ivory,2.52,1.6,z,.19,3.54,.18)
  box(g,ivory,0,1.33,3.03,1.65,2.86,.13)
  box(g,0x276d74,0,1.25,3.12,1.38,2.59,.08)
  box(g,ivory,2.58,2.98,0,.96,.2,5.6)
  for(const z of [-1.6,1.6]){
   box(g,ivory,2.52,2,z,.12,1.8,1.9)
   box(g,0x186c85,2.6,2,z,.08,1.52,1.62)
  }
  for(let k=0;k<3;k++){
   const board=shape(g,new T.SphereGeometry(1,8,8),[0xff3055,0xffdf42,0x04e8bf][k],3.1,1.37,k*.87-1)
   board.scale.set(.12,1.65,.4);board.rotation.z=.31
  }
 }
 function catamaran(g,i){
  g.position.y=-2.05
  g.rotation.y+=.48
  for(const x of [-1.8,1.8])shape(g,new T.SphereGeometry(1,7,5),ivory,x,.17,0).scale.set(.54,.65,4.6)
  box(g,ivory,0,.49,0,3.8,.26,4)
  box(g,ink,0,5,0,.12,10,.12)
  for(const s of [-1,1]){
   const sail=new T.Shape()
   sail.moveTo(.16,1);sail.lineTo(s>0?4:3,1);sail.lineTo(.16,s>0?10:7)
   const cloth=shape(g,new T.ExtrudeGeometry(sail,{depth:.07,bevelEnabled:false}),s>0?(i%2?0xff3559:0xffae22):ivory,0,0,0)
   cloth.rotation.y=s*Math.PI/2
  }
 }
 function giraffe(g){
  const coat=0xf2ad43,spot=0x9c461d
  box(g,coat,0,2.65,0,2.1,1,.85)
  for(const s of [-1,1]){
   for(const x of [-.8,.8]){
    box(g,coat,x,1,s*.31,.22,2.65,.2)
    box(g,spot,x,.14,s*.31,.24,.46,.22)
    box(g,spot,x*.88,2.66,s*.43,.46,.48,.03)
   }
   box(g,spot,0,2.9,s*.43,.45,.43,.03)
   box(g,ink,1.55,5.44,s*.28,.14,.12,.04)
   box(g,spot,1.32,5.8,s*.18,.1,.38,.1)
  }
  box(g,coat,1.12,4,0,.58,2.94,.52).rotation.z=-.23
  for(let k=0;k<4;k++)box(g,spot,.92+k*.12,3.25+k*.51,0,.38,.27,.54).rotation.z=.34
  box(g,coat,1.7,5.34,0,1.06,.53,.55)
  box(g,spot,2.18,5.22,0,.3,.34,.54)
 }
 if(course.zone===8||course.zone===9){
  for(let d=18,i=0;d<length;d+=17,i++){
   if(interior(d)||inSector(d)||gap(d)||forked(d))continue
   for(const s of [-1,1]){
    if(s<0&&(d<510||Math.abs(d-713)<64)||s>0&&(extraWidth(d)||Math.abs(d-792)<50))continue
    if(s>0&&waterfront(d)){
     if(course.zone===8&&i%5===1)catamaran(at(d,28+rand()*19),i)
     continue
    }
    if(course.zone===8){
     if(s<0&&i%4===0)beachHut(at(d,-18),i)
     else palm(at(d,s*(14+rand()*4)),shape,6+rand()*5)
    }else if(i%11===(s>0?2:6)){
     for(let k=0;k<2;k++){
      const animal=at(d+k*5,s*(15+k*2))
      animal.rotation.y+=(s>0?Math.PI:0)+rand()*.65
      animal.scale.setScalar(k?.72:1.16)
      giraffe(animal)
     }
    }else if(rand()<.43)broadleaf(at(d,s*(17+rand()*3)),shape,4+rand()*3,'acacia')
    else for(let j=0;j<5;j++){
     const grass=at(d+j*2,s*(12+rand()*4))
     const h=1+rand()
     grass.rotation.y=h*6
     for(const k of [-1,0,1]){
      const blade=shape(grass,new T.ConeGeometry(.32,h*(k?.79:1),3),[0xcb8023,0xffcd48,0xe89c28][k+1],k*.31,.31,0)
      blade.rotation.z=-k*.42
     }
    }
   }
  }
  return
 }
 const temples=[135,328,865,1195,1640,2070]
 const dubai=course.zone===5,japan=course.zone===6
 for(let d=12,i=0;d<length;d+=dubai?14:11,i++){
  if(interior(d)||inSector(d)||gap(d)||forked(d))continue
  for(const s of [-1,1]){
   if(s<0&&d<310)continue
   if(dubai){
    if(Math.abs(d-jumps[0]-19)<69)continue
    const tree=at(d,s*12.2)
    palm(tree,shape,6+rand()*5)
    shape(tree,new T.CylinderGeometry(.94,1.12,.52,8),ivory,0,.12,0)
    shape(tree,new T.CylinderGeometry(.8,.8,.09,8),0x814d38,0,.39,0)
    if(s<0&&i%3===0){
     tower(at(d,-23-i%8),i,14+rand()*36,false,12+i%5)
    }
   }else if(japan){
    const tree=at(d,s*(15+rand()*3))
    sakura(tree)
    if(s<0&&temples.some(t=>Math.abs(t-d)<13))tree.clear()
    const sign=14+12*Math.round((d-14)/12)
    if(Math.abs(sign-d)<2&&((sign-14)%60===0||turn(sign)*s>.009))continue
    const g=at(d,s*11.85)
    box(g,ink,0,1,0,.21,2.4,.21)
    box(g,0xffb55e,0,2.34,0,.71,1,.71)
    box(g,ink,0,1.83,0,.86,.14,.86)
    for(const z of [-.32,.32])box(g,red,0,2.36,z,.75,.91,.07)
    box(g,ink,0,2.9,0,1,.19,1)
    shape(g,new T.CylinderGeometry(.17,.79,.34,4),ink,0,3.14,0).rotation.y=Math.PI/4
   }else{
    if(Math.abs(d-2300)<36||s<0&&Math.abs(d-364)<36)continue
    if(s<0||!waterfront(d)){
     const g=at(d,s*(15+rand()*6))
     const h=2+rand()*10
     g.rotation.y+=h
     shape(g,new T.CylinderGeometry(1.7,3.8,h+1,6),0x322438,0,h/2-.5,0)
     for(const side of [-1,1]){
      const shard=shape(g,new T.CylinderGeometry(.62,1.44,h*.61+1,5),side>0?0x493142:0x241d31,side*2.61,h*.305-.5,0)
      shard.rotation.z=-side*.18
     }
     shape(g,new T.CylinderGeometry(1.28,1.4,.17,6),0xff962e,0,h,0)
     const band=1.7+2.1*h*.18/(h+1)
     shape(g,new T.CylinderGeometry(band+.06,band+.22,.31,6),0xff5d20,0,h*.82,0)
     for(const a of [0,Math.PI*2/3]){
      const crack=box(g,0xff5726,Math.sin(a)*2.21,h*.73-.27,Math.cos(a)*2.21,.17,(h+1)*.52,.19)
      crack.rotation.order='YXZ';crack.rotation.y=a;crack.rotation.x=-Math.atan2(2.1,h+1)
     }
    }
   }
  }
 }
 if(dubai){
  for(const d of [190,760,1190,1750,2220])spire(at(d,-43))
  for(const d of [148,960,1900])sail(at(d,68))
 }else if(japan){
  for(const d of [63,88,113,785,835,1185,1580,1945,1970,1995])if(!inSector(d))torii(d)
  for(const d of temples)pagoda(at(d,-33))
 }else{
  for(const d of [158,700,1190,1490])vent(at(d,76),49,34)
  for(const d of [305,818,1350,1730,2120])vent(at(d,-48),25,19)
 }
 if(dubai||japan)return
 const positions=new Float32Array(400*3),geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(positions,3)
 geo.setAttribute('position',attr)
 const sparks=new T.Points(geo,new T.PointsMaterial({color:0xffae33,size:.85,blending:T.AdditiveBlending,transparent:true}))
 sparks.frustumCulled=false;scene.add(sparks)
 const phases=Array.from({length:400},rand)
 const vents=[158,700,1190,1490].map(d=>point(d,76+extraWidth(d)).p)
 let time=0
 return dt=>{
  time+=dt
  for(let i=0;i<400;i++){
   const a=i*2.4,t=(time*.48+phases[i])%1,v=vents[i%4]
   attr.setXYZ(i,v.x+Math.cos(a)*t*14,v.y+54+(44+28*Math.sin(i))*t*(1-t),v.z+Math.sin(a)*t*14)
  }
  attr.needsUpdate=true
 }
}
