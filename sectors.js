import {formaActor,formaRig} from './sole-forma.js'
import {themesById,hex} from './expansion-colors.js'
import * as T from 'three'
import {course,point,pickup,wrap,length,halfWidth as w} from './route.js'
import {box} from './car.js'

// These surfaces replace the asphalt and its illuminated edges mesh by mesh.
function flooring(zone){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d')
 function rect(color,x,y,width,height){
  c.fillStyle=color;c.fillRect(x,y,width,height)
 }
 const colors={3:'#985947',0:'#16162e',1:'#8ed8eb',2:'#533f35',4:'#465269',5:'#363646',6:'#706170',7:'#3a2d32',8:'#5f392c',9:'#328c9b',10:'#48546a'}
 rect(colors[zone]??hex(themesById[course.id].road),0,0,512,512)
 for(let i=0;i<16;i++){
  const y=i*32
  if(zone===13){
   for(let j=0;j<16;j++){rect((i+j)%2?"#7d183c":"#901e4c",j*32,y,32,32);rect("#efba64",j*32+14,y+14,4,4)}
  }else if([12,14,18,19].includes(zone)){
   for(let j=-1;j<8;j++)rect((i+j)%2?"#23142138":"#ffffff12",j*64+i%2*32,y,62,30)
  }else if([15,16,17].includes(zone)){rect("#101a3088",0,y,512,2);for(let j=8;j<512;j+=64)rect("#ffffff55",j,y+5,3,3)
  }else if(zone===8){
   rect(['#c58a56','#d69c65','#b87d51'][i%3],0,y,512,30)
   for(const x of [16,246,496])rect('#4e382b',x,y+13,4,4)
   rect('#794937',i%2?184:333,y,3,30)
  }else if(zone===2){
   rect('#89634a',0,y,512,20)
  }else if(zone===9||zone===1){
   for(let j=0;j<16;j++)rect('#e3ffff4f',(i*43+j*71)%512,y+(j*17)%32,12+(j*19)%56,zone===9?3:1)
  }else if(zone===0||zone===6||zone===3){
   for(let j=0;j<8;j++)rect(zone===0?['#202248','#36255e','#2a174d'][(i+j)%3]:['#817587','#736a79'][(i+j)%2],j*64+i%2*32,y,62,30)
   if(i%4===0)rect(zone===0?'#29dbff':'#ffb950',0,y,512,2)
  }else if(zone===5){
   if(i===0)rect('#efefef',249,0,14,276)
   for(const x of [25,480])rect('#ffefda',x,y,7,32)
  }else if(zone===7){
   rect('#281f26',0,y,512,10)
   rect('#ff5f20',0,y,512,3)
  }else{
   rect('#303747',0,y,512,2)
   for(const x of [18,421])rect('#f3b837',x+i%4*18,y,17,32)
  }
 }
 if(zone===2)for(const x of [87,179,333,425]){
  rect('#26212c',x-3,0,14,512);rect('#9b9ba0',x,0,6,512)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return map
}

export function buildSector(scene,props,strip,model){
 const {start,end,color}=course.sector,z=course.zone
 const dark=0x1b192c,cream=0xffedd2,timber=0x794329
 const anim=[]
 const width=z===9||z===5?17:w+.45
 strip(-width,width,0,0,flooring(z),length/15,true)
 for(const s of [-1,1]){
  const rail=z===8?timber:z===6?0xaf2736:dark
  strip(s*w,s*(w+.02),0,.38,rail,1,true)
  strip(s*w,s*(w+.02),.38,.49,z===8?0xffdda8:color,1,true)
 }
 function anchor(d,parent=props){
  const g=new T.Group(),{p,q}=point(d)
  g.position.copy(p);g.quaternion.copy(q);parent.add(g)
  return g
 }
 function shape(g,geo,tint,x,y,offset=0){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:tint}))
  m.position.set(x,y,offset);g.add(m);return m
 }
 function cargo(g,x,y,paint){
  box(g,paint,x,y,0,3.8,3.1,10.6)
  for(const a of [-1,1]){
   box(g,dark,x+a*1.72,y,5.32,.2,3.1,.1)
   box(g,cream,x+a*.56,y,5.34,.08,2.7,.1)
  }
  for(let i=-5;i<=5;i++)box(g,paint,x,y,i,3.98,2.89,.19)
 }
 const step=({3:10,0:10,1:7,2:9,4:11,5:14,6:9,7:12,8:8,9:13,10:16})[z]
 for(let d=start+4,i=0;z<12&&d<end;d+=step,i++){
  const g=anchor(d)
  const arch=z===10&&model?.(g,'Orbit Service Arch',0,-.1)
  for(const s of [-1,1]){
   if(z===8){
    if(!model?.(g,'Breakers Pier Rail',10*s,-5.4,0,-s*Math.PI/2)){
     box(g,timber,10*s,-2,0,.62,6.8,.62)
     box(g,cream,10*s,1.15,0,.72,.26,.72)
     box(g,timber,s*9.84,.85,0,.19,.23,8.35)
    }
    if(i%4===0&&!model?.(g,'Surf Pier Race Flag',10*s,0,1.1,-Math.PI/2)){
     box(g,timber,s*10,2,0,.14,4,.14)
     box(g,s>0?0xff4455:0x19dfcf,s*10,3.45,1.1,.08,1.1,2.2)
    }
   }else if(z===1){
    const h=7+4*Math.sin(i*2.7+s)
    shape(g,new T.DodecahedronGeometry(1),i%2?0x438bbb:0x66bddd,s*15,2).scale.set(5,10,7)
    if(!model?.(g,'Glacier Crystal Spire',s*10.9,-h*.06,0,0,1,h/7.06,1))
     shape(g,new T.ConeGeometry(1.7,h,5),0xbefaff,s*10.9,h*.44)
    if(!model?.(g,'Glacier Pendant Ice',s*6.8,5.25,0,0,.85,.66,1))shape(g,new T.ConeGeometry(.9,4+i%4,6),0x92dbff,s*6.8,9).rotation.z=Math.PI
   }else if(z===2){
    box(g,timber,s*10.3,4,0,.9,9,.85)
    box(g,timber,s*8.9,6.9,0,.64,4,.66).rotation.z=s*.78
    box(g,0x563732,s*12,3,0,2.5,12,10)
    box(g,0xffbb39,s*9.7,3.7,0,.25,.64,.48)
   }else if(z===4){
    for(let j=0;j<2+i%2;j++)cargo(g,s*(w+2.5),1.55+j*3.13,[0x2777b2,0xe8562e,0x358f8b,0xb64c5f][(i+j+s+1)%4])
   }else if(z===5){
    box(g,cream,(w+.5)*s,.48,0,.27,.87,.27)
    box(g,0x42dbff,s*(w+.5),.98,0,.5,.28,.5)
    if(i%6===0)box(g,cream,s*6,.04,0,2.5,.04,7)
   }else if(z===6){
    if(model?.(g,'Sakura Lantern Row Shop',s*13,-.23,0,-s*Math.PI/2,.97,1,.94)){
     box(g,0x552139,s*10,3,0,.19,6,.19)
     continue
    }
    box(g,0x963b2b,s*13,1.5,0,5.6,4,8.4)
    box(g,0xffd294,s*10.1,1.65,0,.25,1.68,7.3)
    box(g,i%2?0x383052:0xa12842,s*12.6,3.45,0,7,.35,8.95).rotation.z=s*.23
    for(const a of [-3,0,3])box(g,0x492034,s*9.96,1.45,a,.14,2.9,.13)
    box(g,0x552139,s*10,3,0,.19,6,.19)
   }else if(z===7){
    if(!model?.(g,'Smelter Thermal Stanchion',11*s,-1,0,s>0?0:Math.PI)){
     box(g,dark,11*s,4,0,1.1,10,1.4)
     box(g,0xff591e,10.3*s,4,0,.3,5,.3)
    }
    shape(g,new T.CylinderGeometry(1.2,1.2,12.6,10),0x844436,12*s,2.2).rotation.x=Math.PI/2
   }else if(z===10){
    if(arch)continue
    box(g,0xc9d4e4,11*s,3,0,1.4,8,2)
    box(g,color,10.26*s,3,0,.15,5,1.1)
    box(g,0xc9d4e4,8.8*s,8,0,1.4,6,2).rotation.z=s*.78
    box(g,dark,3.55*s,10,0,7.3,1,2)
    box(g,color,3.55*s,9.43,0,7.3,.16,1)
   }else if(z===9){
    if(!model?.(g,'Savanna Spear Grass',s*13,-.42,2.8,Math.PI/2))for(let j=0;j<5;j++)shape(g,new T.ConeGeometry(.28,2+j%3,5),j%2?0xa4a846:0x887336,s*(11+j),.76,j*1.4)
    if(model?.(g,'Savanna Trail Reflector',9.82*s,-.1))continue
    box(g,cream,9.82*s,.69,0,.18,1.5,.18)
    box(g,0xef431a,9.82*s,1.18,0,.2,.4,.2)
   }
  }
  if(z===1||z===2){
   box(g,z===1?0x448acd:dark,0,10,0,26,2,step+1.6)
   box(g,z===2?timber:color,0,8.6,0,21,.45,.5)
  }
  if(z===6&&!model?.(g,'Sakura Festival Lantern Cable',0,4.52)){
   box(g,dark,0,5.8,0,21,.07,.07)
   for(let j=-4;j<=4;j++){
    shape(g,new T.SphereGeometry(.48,8,6),(i+j)%2?0xff5143:0xffbb61,j*2.2,5.22).scale.y=1.28
    box(g,dark,j*2.2,4.6,0,.4,.13,.4)
   }
  }
  if(z===4&&i>3&&i%6===2){
   const rig=formaRig(course.id,anchor(d,scene),'Dock Overhead Crane Beam',{trolley:[0,0,0]})
   if(rig){
    rig.root.position.y=7
    const trolley=rig.joints.trolley
    if(!formaActor(course.id,trolley,'Dock Freight Container',0,-3.1,0,Math.PI/2,2.38,1.59,1.7))
     cargo(trolley,0,-1.55,0xe65628)
    anim.push(t=>trolley.position.x=7*Math.sin(t+i))
    continue
   }
   box(g,0xffb141,0,13,0,30,1,2)
   const crane=anchor(d,scene)
   cargo(crane,0,0,0xe65628)
   for(const a of [-1,1])box(crane,dark,1.4*a,3,0,.11,5,.11)
   anim.push(t=>crane.position.copy(g.position).add(new T.Vector3(7*Math.sin(t+i),8.6,0).applyQuaternion(g.quaternion)))
  }
  if(z===7){
   box(g,dark,0,10,0,24,1,2)
   const piston=anchor(d,scene)
   if(!formaActor(course.id,piston,'Caldera Drop Piston',0,-.31)){
    box(piston,0x563344,0,4,0,6,8,3)
    box(piston,0xff7319,0,0,0,6.4,.62,3.4)
   }
   anim.push(t=>piston.position.copy(g.position).add(new T.Vector3(0,7+2.35*Math.sin(2.4*t+i),0).applyQuaternion(g.quaternion)))
  }
 }
 const rings=[0,1,2].map(i=>{
  const g=anchor(pickup(i,0).d,scene)
  const ring=formaActor('specials',g,'Circuit Pickup Halo',0,1.45-2.035)||shape(g,new T.TorusGeometry(1.85,.13,7,32),0x42ffdb,0,1.45)
  const spark=new T.Group()
  g.add(spark)
  if(!formaActor('specials',spark,'Circuit Pickup Crystal',0,-.575))
   shape(spark,new T.OctahedronGeometry(.57),0xffed63,0,0)
  return {ring,spark}
 })
 return (t,driver)=>{
  for(const move of anim)move(t,driver)
  rings.forEach(({ring,spark},i)=>{
   const {x,d}=pickup(i,driver?.lapTimes?.length||0)
   ring.position.x=spark.position.x=x
   spark.rotation.y=t*3
   spark.position.y=1.38+.23*Math.sin(t*4+i)
   ring.visible=spark.visible=!driver||wrap(driver.distance)<d
  })
 }
}
