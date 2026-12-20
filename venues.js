import * as formaMotion from './forma-motion/venues.js'
import {formaActor} from './sole-forma.js'
import * as T from 'three'
import {box} from './car.js'
import {layout,halfWidth,fixedHalfWidth,baseLength,course,point} from './route.js'

const ink=0x17203a,gold=0xf4af47,ivory=0xffefce,steel=0x65738a,cyan=0x43faff,pink=0xff298e
const colors=[0xd74032,0xd4e2eb,0x2457a5,0xffac20,0x408885,0x392952]
import {roadFinish} from './forma-media/roads.js'
import {group,place,roadSkin} from './road-geometry.js'
function round(g,c,x,y,z,r,h,top=r){
 const m=new T.Mesh(new T.CylinderGeometry(top,r,h,12),new T.MeshBasicMaterial({color:c}))
 m.position.set(x,y,z);g.add(m);return m
}
export function sedan(g,i){
 const color=colors[i%colors.length]
 box(g,ink,0,.38,0,1.94,.39,4.35)
 box(g,color,0,.76,0,2,.66,4.5)
 box(g,0x254058,0,1.3,0,1.81,.65,2.52)
 box(g,color,0,1.66,0,1.88,.11,2.61)
 box(g,ivory,0,.64,2.26,.55,.19,.04)
 for(const s of [-1,1]){
  box(g,color,.91*s,1.31,0,.06,.65,.14)
  box(g,0xff341f,.69*s,.83,2.26,.58,.24,.05)
  box(g,0xfff8cb,.69*s,.83,-2.26,.58,.24,.05)
  for(const z of [-1.46,1.46]){
   round(g,0x101524,1*s,.39,z,.38,.16).rotation.z=1.57
   round(g,steel,1.09*s,.39,z,.23,.04).rotation.z=1.57
  }
 }
}
function palm(g,x,z){
 round(g,ivory,x,.58,z,.58,1.14,.86)
 round(g,0x784934,x,2,z,.17,2)
 for(let j=0;j<7;j++){
  const a=group(g,x,2.98,z);a.rotation.y=j*.9
  box(a,j%2?0x21875a:0x50ac56,.78,.26,0,1.97,.16,.6).rotation.z=.22
  box(a,0x287449,1.95,.15,0,1.1,.14,.47).rotation.z=-.66
 }
}
function lobby(g,i){
 round(g,ivory,13,6,6,.71,12)
 for(const y of [.5,10.8,11.4])round(g,gold,13,y,6,1,.62)
 palm(g,11.4,-5.7)
 if(i===1||i===6){
  box(g,0x84472e,12,1,0,2.1,2,8)
  for(const y of [.26,1.74,2])box(g,gold,12,y,0,2.3,.12,8.2)
  for(const z of [-2,1.6]){
   box(g,ink,12,2.23,z,.12,.55,.12)
   box(g,ink,12,2.65,z,.15,.78,1.3)
   box(g,cyan,11.91,2.65,z,.02,.6,1.1)
  }
  for(const z of [-3,0,3]){
   round(g,gold,15,4,z,.94,.24).rotation.z=1.57
   round(g,ivory,14.85,4,z,.84,.09).rotation.z=1.57
   box(g,ink,14.79,4.32,z,.05,.68,.07)
   box(g,ink,14.78,4,z,.05,.08,1.14).rotation.x=z+.6
  }
 }else{
  if(i%3===0){
   round(g,ivory,13,.44,0,2.77,.88)
   round(g,0x2ec5ea,13,.91,0,2.56,.14)
   round(g,gold,13,1.8,0,.39,1.8)
   round(g,ivory,13,2.71,0,1.5,.4)
   for(let j=0;j<9;j++)round(g,0x68ddff,13+Math.sin(j*.7)*1.46,1.75,Math.cos(j*.7)*1.46,.06,1.59)
   return
  }
  for(const z of [-2,0,2]){
   box(g,0x228583,12,.63,z,2,.88,1.94)
   box(g,0x166168,12.9,1.3,z,.52,1.47,1.97)
   box(g,gold,12.47,1.39,z,.4,.68,.86).rotation.z=-.34
  }
  round(g,gold,10.5,.4,0,.21,.8);round(g,ivory,10.5,.85,0,.91,.16)
  box(g,0x962940,10.8,.4,4,1.3,.18,2.2)
  for(const z of [3,5]){
   round(g,gold,10.8,1.64,z,.07,2.5)
   round(g,ink,10.8,.21,z,.21,.55).rotation.z=1.57
   box(g,0x9d542c,10.8,1,z===3?3.5:4.5,.92,1,.85)
  }
  box(g,gold,10.8,2.9,4,.12,.12,2.14)
 }
}
function shop(g,i){
 const color=[0xbd3c64,0x1b8c92,0xb47c49,ink][i%4]
 box(g,color,17,3,0,1,6,15)
 box(g,ivory,14.3,.37,0,5,.72,14)
 box(g,ink,13,5.25,0,.25,1.45,15.9)
 for(const z of [-7,7])box(g,ivory,12.5,2.75,z,.5,5.5,.51)
 if(i%4===2){
  for(let n=0;n<22;n++)box(g,steel,11.5,.25+n*.264,5.7-n*.55,2,.3,.58)
  for(const x of [10.5,12.5]){
   box(g,0x8acdda,x,3.54,0,.15,1.45,14).rotation.x=.45
   box(g,ink,x,4.28,0,.23,.2,14).rotation.x=.45
  }
 }else{
  palm(g,10.85,6)
  for(const z of [-4,0,4]){
   const model=group(g,13.4,.74,z);model.rotation.y=-1
   for(const s of [-1,1]){
    box(model,ivory,s*.24,.67,0,.32,1.38,.35)
    box(model,ivory,s*.71,1.83,0,.23,1.24,.27).rotation.z=s*.28
   }
   box(model,colors[(i+z+6)%6],0,1.81,0,1.06,1.26,.65)
   round(model,ivory,0,2.87,0,.34,.72)
  }
 }
 for(const y of [6.25,12.4]){
  box(g,ivory,15,y,0,9,.5,19)
  box(g,gold,10.42,y,0,.17,.26,18)
  box(g,0x73c0ca,10.6,y+.94,0,.12,1.4,18)
  box(g,ink,10.6,y+1.69,0,.15,.12,18)
 }
 for(let j=-3;j<=3;j++)box(g,j%2?color:0xffe6bc,17,9.45,j*2.15,1,5.9,2.1)
}
function plant(g,i,model){
 box(g,steel,11,7,6,1,14,1)
 for(let j=0;j<7;j++)box(g,j%2?ink:gold,11,2+j*.5,6,1.05,.46,1.05)
 round(g,steel,16,5.2,0,3.2,10)
 for(const y of [2,8,10])round(g,0xe05b2d,16,y,0,3.31,.44)
 round(g,steel,16,11,0,3,1.8,.7)
 round(g,gold,16,12,0,.7,18).rotation.x=1.57
 if(!model?.('Dock Parcel Conveyor',11.3,0,0)){
  box(g,ink,11.3,.93,0,2.1,1.5,17)
  for(let j=-7;j<8;j++)round(g,steel,11.3,1.72,j,.37,2).rotation.z=1.57
 }
 for(let j=-1;j<2;j++)box(g,i%2?0xa25837:0xb4804f,11.3,2.87,j*4,1.56,1.56,2)
 if(model?.('Dock Parcel Picker',11,2,4,Math.PI/2))return
 const arm=group(g,11,2,6)
 round(arm,ink,0,2,0,.8,1.55)
 box(arm,gold,0,3.4,-.7,.78,3.6,.81).rotation.x=-.48
 round(arm,ink,0,5,-1.5,.67,1).rotation.z=1.57
 box(arm,gold,0,4.4,-3,.74,.72,3.6).rotation.x=-.34
 box(arm,ink,0,3,-4.5,.57,1.66,.57)
}
function garage(g,i){
 box(g,steel,11,3.7,7,1.2,7.4,1.2)
 box(g,gold,11,2.5,7,1.26,4,1.26)
 for(let n=0;n<3;n++)box(g,ink,11,.81+n*.47,7,1.3,.21,1.3)
 for(let n=0;n<4;n++){
  const z=n*3.75-5.62
  box(g,ivory,14,.082,z-1.85,7,.035,.15)
  if((i+n)%5===0)continue
  const auto=group(g,13.3,.06,z)
  auto.rotation.y=(n%2?1:-1)*Math.PI/2
  sedan(auto,i+n)
 }
 for(let n=0;n<2;n++)round(g,n?0xc52c26:steel,8+n,6.1,0,.22,18).rotation.x=1.57
}
function disco(g,i){
 box(g,0x331953,14,.5,0,8,1,17)
 for(const z of [-6,6]){
  const stack=group(g,11,1,z);stack.rotation.y=-1
  box(stack,ink,0,2.8,0,3.7,5.6,2)
  for(const y of [1.55,4.15]){
   round(stack,pink,0,y,1,1.27,.14).rotation.x=1.57
   round(stack,0x0b0819,0,y,1.09,1.14,.2,.44).rotation.x=-1.57
   round(stack,cyan,0,y,1.25,.33,.18).rotation.x=1.57
  }
 }
 for(let n=0;n<12;n++){
  const h=1.5+3*(1+Math.sin(n*1.53+i))
  box(g,n%2?pink:cyan,17,1+h/2,n*1.23-7,.3,h,.86)
 }
 if(i%3===0){
  box(g,ink,11.3,1.78,0,2,1.7,6)
  for(const z of [-1.6,1.6]){
   round(g,cyan,11.3,2.68,z,.82,.12)
   round(g,ink,11.3,2.78,z,.53,.1)
  }
  box(g,pink,12.4,2.6,0,.6,1.5,.83)
  round(g,ivory,12.4,3.71,0,.36,.71)
  box(g,ink,12.4,3.94,0,.67,.26,.95)
 }else for(let j=0;j<10;j++){
  const z=j*.89-4,x=10.6+j%3
  box(g,ink,x,1.48,z,.43,.98,.46)
  box(g,colors[j%6],x,2.35,z,.51,.89,.54)
  box(g,ivory,x,3,z,.43,.44,.44)
  box(g,ivory,x-.31,2.97,z,.16,1.05,.17).rotation.z=.34
 }
}
export function venues({scene,props,move,model}){
 const extra=halfWidth-fixedHalfWidth
 const metro=course.zone===4?baseLength-course.tube[0]:0
 const sets={
  0:[['hotel',1680,1840,12,0xe3bd8f,lobby],['club',1840,2100,13,0x231440,disco]],
  4:[['factory',1470,1686,15,0x434755,plant],['metro',metro,baseLength-416,9,0x30374c]],
  5:[['mall',1252,1468,16,0xe6d6c5,shop]],
  6:[['garage',2220,2436,7.5,0x525969,garage]]
 }
 const maps=new Map()
 function label(d,x,y,w,name,angle=0){
  if(!maps.has(name)){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
   const c=canvas.getContext('2d')
   c.fillStyle='#111833';c.fillRect(0,0,512,96)
   c.fillStyle='#ffedbb';c.textAlign='center';c.font='bold 62px Arial';c.fillText(name,256,69,485)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   maps.set(name,new T.MeshBasicMaterial({map}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,w*.1875),maps.get(name))
  scene.add(m);place(m,d,x,y);m.rotateY(angle)
 }
 for(const [type,start,end,h,floor,decorate] of sets[course.zone]||[]){
  const club=type==='club',mall=type==='mall',hotel=type==='hotel',station=type==='metro',parking=type==='garage'
  const shift=hotel||club?0:extra
  const accent=club?pink:station?cyan:gold
  const n=Math.round((end-start)/16),step=(end-start)/n
  roadSkin(scene,start,end,-20-shift,20+shift,.034,floor,roadFinish(course,layout.cut,{start:start+2,end:end-2,tint:floor}))
  if(hotel)roadSkin(scene,start,end,-5,5,.049,0x9d253b)
  for(const s of [-1,1]){
   for(const a of hotel?[4.8,5.2,9.3]:[9.2+shift])roadSkin(scene,start,end,s*a,s*(a+.19),.062,accent)
   if(station)for(const a of [12+shift,14+shift])roadSkin(scene,start,end,s*a,s*(a+.19),.085,0xadbfd6)
  }
  for(const d of [start,end]){
   const g=place(group(props),d)
   for(const s of [-1,1]){
    box(g,floor,(15+shift)*s,h*.5,0,10,h,1)
    for(let j=0;j<5;j++)box(g,accent,(11+shift+j*1.8)*s,h*.5,0,.23,h,1.25)
   }
   box(g,ink,0,(h+6)/2,0,40+2*shift,h-6,1.1)
   box(g,accent,0,6,0,21+2*shift,.21,1.28)
  }
  if(!hotel)label(start-1,0,7.12,10,{mall:'OASIS  GALLERIA',club:'PULSE   /   LIVE',metro:'M  •  DOCKLANDS',garage:'P   /   B2   ↓',factory:'DOCK  04'}[type])
  for(let i=0;i<n;i++){
   const d=start+(i+.5)*step,g=place(group(props),d)
   box(g,club?0x170933:mall?0x9fdfff:hotel?ivory:steel,0,h,0,41+2*shift,.75,step+7)
   box(g,hotel?gold:ink,0,h-.51,0,39+2*shift,.63,.54)
   if(mall||hotel)for(let k=-3;k<=3;k++)box(g,ivory,k*3,h-.44,0,.25,.24,19)
   if(mall||hotel||club)for(let j=-3;j<=3;j++){
    box(g,club?0x51288a:0xc19676,j*3,.062,0,.045,.02,step)
    box(g,club?0x51288a:0xc19676,0,.062,j*2.35,20,.02,.05)
   }
   if((club||hotel)&&i%2===0){
    round(g,gold,0,h-1.75,0,.08,3.5)
    if(hotel){
     for(const r of [1,2.2]){
      round(g,gold,0,7.2+r,0,r,.23)
      for(let j=0;j<14;j++)round(g,0xfffcde,Math.cos(j*.449)*r,6.64+r,Math.sin(j*.449)*r,.16,1.05)
     }
    }else{
     const ball=new T.Mesh(new T.IcosahedronGeometry(1.76,1),new T.MeshBasicMaterial({color:0xb385ff}))
     ball.position.y=8.33;g.add(ball)
     round(g,cyan,0,8.33,0,1.85,.17)
    }
   }
   for(const s of [-1,1]){
    const side=group(g,s*shift);side.rotation.y=s===1?0:Math.PI
    box(side,hotel?0xbf8255:club?ink:station?0xd4e1f3:steel,19,h/2,0,1,h+1,step+10)
    box(side,club?cyan:ivory,5,h-.9,0,.55,.13,step*.82)
    decorate?.(side,i+(s<0?1:0),model&&((name,x,y,z,yaw=0)=>model(g,name,s*(shift+x),y,s*z,yaw+(s<0?Math.PI:0))))
    if(mall&&(i+(s<0?1:0))%4!==2)label(d,(12.7+shift)*s,5.25,7,['VELVET','LUMI','ORO','NOVA'][i%4],-s*1.56)
    if(parking)label(d-7*s-.7,(11+shift)*s,3.36,2.8,'P   B2')
    if(hotel&&[1,6].includes(i+(s<0?1:0)))label(d,11*s,4.9,8,'RECEPTION',-s*1.2)
    if(station){
     if(!model?.(g,'Docklands Platform Edge',s*(10+shift),.02,0,-s*Math.PI/2)){
      box(side,ivory,10,.41,0,.85,.77,19)
      box(side,gold,10,.86,0,.98,.15,19)
     }
     box(side,0x207ac4,18.3,3.21,0,.82,1.85,23)
     box(side,ink,10,7,0,.82,4,.72)
     if(i%2===0&&!model?.(g,'Quay Two Platform Marker',(9+shift)*s,4.72,.85))label(d,(9+shift)*s,5.4,7,'M   •   QUAY   2')
    }
    if(club){
     const rig=place(group(scene),d,12*s,7)
     for(let j=-1;j<=1;j++)box(rig,j?pink:cyan,-9*s,0,j*2.7,22,.083,.086).rotation.y=s*j*.29
     move.push(t=>{return formaMotion.swing(t,rig,g,i)})
    }
   }
  }
 }
 if(metro){
  // The cut-and-cover station sits beneath the stacked quay.
  for(let a=-32;a<212;a+=8){
   const g=place(group(props),metro+a)
   const depth=Math.min(1,(a+40)/40,(220-a)/40)
   for(const s of [-1,1]){
    if(!model?.(g,'Metro Cut Retaining Wall',s*21,4-7*depth,0,-s*Math.PI/2,1,depth,.75))box(g,steel,s*21,4,0,3,14*depth,12)
    if(a<0||a>180)box(g,ink,s*(11+extra),3*depth,0,1.45,7*depth,11)
   }
   if(a<4||a>175)continue
   if(model?.(g,'Docklands Cargo Overpass',0,9.12))continue
   box(g,0x30374c,0,10.12,0,44,2,12)
   for(let j=-1;j<2;j++)box(g,colors[(a/8+j+6)%6],j*8,12.58,0,7.8,3,5)
  }
  for(let i=0;i<6;i++){
   const car=group(scene)
   if(!formaActor(course.id,car,'Docklands Metro Coach',0,.1,0,0,1,.95,.98)){
    box(car,ivory,0,2.3,0,3.92,4.18,10.4)
    box(car,0x197ed5,0,1,0,4,.74,10.46)
    box(car,ink,0,3,5.24,3.6,1.89,.1)
    for(const s of [-1,1]){
     for(let j=-2;j<=2;j++)box(car,ink,s*1.97,2.96,j*1.95,.06,1.69,1.72)
     box(car,0xffee8e,s*1.3,1.51,5.28,.6,.35,.13)
    }
   }
   move.push(t=>{return formaMotion.metro(t,metro,i,car,place,extra)})
  }
 }
 if(course.zone===2){
  for(let d=2845;d<3250;d+=12){
   const g=place(group(props),d)
   box(g,0xa65732,0,15,0,43,9,17)
   box(g,ivory,0,8.15,0,1.6,.63,1)
   const s=d%24<12?1:-1
   if(model?.(g,'Mesa Ore Trolley',s*10,.07,0,0,.86,1,.94))continue
   box(g,steel,s*9.97,1.28,0,1.58,1.53,3.23)
   for(let j=-1;j<=1;j++)round(g,0xcf653f,10*s,2.04,j,.64,.65,.3)
   for(const z of [-1,1])round(g,ink,9.31*s,.46,z,.46,.39).rotation.z=1.57
  }
 }
}
