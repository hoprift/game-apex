import {formaActor} from './sole-forma.js'
import * as T from 'three'
import {box} from './car.js'
import {course,jumps,point,wrap,layout} from './route.js'
import {tower} from './skyline.js'

const navy=0x172842,cream=0xffecd4,gold=0xffae26,cyan=0x39f6ff,coral=0xf74777
const {smoothstep}=T.MathUtils
function strut(g,color,a,b,size){
 const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
 p.addScaledVector(v,.5)
 const mesh=box(g,color,p.x,p.y,p.z,size,size,v.length())
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())
}
function label(scene,g,text,color,w,y){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#111b31';ctx.fillRect(0,0,768,128)
 ctx.fillStyle=ctx.strokeStyle='#'+color.toString(16).padStart(6,'0')
 ctx.lineWidth=6;ctx.strokeRect(4,4,760,120)
 ctx.font='italic 900 85px Arial';ctx.textAlign='center';ctx.fillText(text,384,94,695)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,w/6),new T.MeshBasicMaterial({map}))
 m.position.copy(g.position).add(new T.Vector3(0,y,1.14).applyQuaternion(g.quaternion))
 m.quaternion.copy(g.quaternion);scene.add(m)
}

export function crossings(scene,anchor,rock,moves,model){
 const z=course.zone,lip=jumps[0]
 if(![0,2,4,5,8].includes(z))return
 const at=(d,x=0,parent)=>anchor(lip+d,x,parent)
 // The two banks follow the track pitch. Continue the edge beams down to the
 // foundations so the landing never reads as an asphalt sheet floating in space.
 for(const d of [-3,41]){
  const bank=at(d)
  if(z===0&&model?.(bank,'Bay Jump Abutment',0,-31.2))continue
  const paint=z===2?0x83452c:z===8?0x76513e:navy
  box(bank,paint,0,-15.08,0,20.3,30,6.6)
  box(bank,z===2?0xda985e:z===5?cream:z===8?0xf9d479:gold,0,-.52,0,20.6,.74,6.72)
  for(const s of [-1,1])box(bank,paint,s*9.8,-13,0,1.25,28,7)
 }
 // During a slow approach there must always be a continuous path across.
 const open=car=>{
  const a=wrap(car.distance)-lip
  if(car.gear===-1||a>94||a< -88||a>=0&&!car.air&&a<38)return 0
  if(car.v<51)return 0
  return smoothstep(a,-85,-9)*(1-smoothstep(a,51,94))
 }
 if(z===0){
  for(const s of [-1,1]){
   tower(at(-27,s*20),s>0?1:3,27+s*5,true,14)
   tower(at(58,s*22),s>0?2:0,31-s*8,true,17)
   // Each leaf pivots around its long outside hinge, exposing its truss.
   const hinge=at(19,s*10.15,scene)
   const leaf=new T.Group();hinge.add(leaf)
   if(!formaActor(course.id,leaf,'Bay Bridge Leaf',-s*5.075,-.905,0,0,-s,1,1)){
    box(leaf,0x293a5b,-s*5.07,-.29,0,10.15,.54,38.2)
    for(let j=-18;j<=18;j+=3){
     box(leaf,0x597294,-s*5.08,.005,j,10,.045,.15)
     box(leaf,cream,-s*6.8,.025,j,.18,.04,1.58)
     for(const a of [-1,1])box(leaf,cyan,-s*4.4+a*.67,.03,j,.2,.05,1.8).rotation.y=a*.86
    }
    for(const x of [.33,9.9])box(leaf,coral,-s*x,.05,0,.32,.11,38)
    for(const x of [.36,4.95,9.78]){
     box(leaf,0x6a8daf,-s*x,-.62,0,.42,.29,38)
     box(leaf,x===4.95?cyan:coral,-s*x,-.79,0,.17,.12,38)
    }
    for(let j=0;j<6;j++){
     const a=-18.9+j*6.3,b=a+6.3
     for(const half of [0,1]){
      const x=half*4.74+.3
      strut(leaf,0x6387ad,[-s*x,-.66,a],[-s*(x+4.74),-.66,b],.31)
      strut(leaf,0x415272,[-s*x,-.66,b],[-s*(x+4.74),-.66,a],.24)
     }
     box(leaf,cream,-s*5,-.74,a,9.7,.26,.23)
     box(leaf,cyan,-s*5,-.92,a,1.08,.16,.29)
    }
   }
   moves.push((t,car)=>{leaf.rotation.z=-s*open(car)*2.12})
   for(const d of [-1,39]){
    const p=at(d,11.65*s)
    if(model?.(p,'Bay Bridge Beacon Pier',0,-19.7))continue
    box(p,navy,0,-3,0,2.1,33,2.3)
    box(p,cream,0,12.9,0,2.8,1.5,2.9)
    box(p,coral,0,14,0,1.45,.88,1.55)
    for(const a of [-1,1])box(p,cyan,a*.84,6.4,1.18,.15,11.3,.12)
    box(p,cream,0,1,0,3.2,2,3.3)
   }
   const side=at(19,s*11.7)
   if(model?.(side,'Bay Bridge Side Beam',0,-1.54,0,Math.PI/2))continue
   box(side,navy,0,-.73,0,2.85,1.62,40)
   for(let j=-17;j<=17;j+=4)box(side,coral,0,.16,j,2.8,.2,.63)
  }
  for(const s of [-1,1]){
   const pier=at(39,s*8)
   box(pier,0x456880,0,-8,3.54,2.4,16,1.3)
   box(pier,cyan,0,-6,4.23,.29,11,.16)
  }
  for(const y of [-2,-3.3,-4.6])box(at(39),coral,0,y,1.48,18,.21,.56)
  const exit=at(39)
  if(!model?.(exit,'Bay Hotel Exit Beam',0,11.35)){
   box(exit,navy,0,12.5,0,24,1.75,2)
   label(scene,exit,'BAY  HOTEL',coral,14,12.6)
  }
 }
 if(z===2){
  const wood=0x693520,rope=0xe0aa67
  for(const s of [-1,1]){
   for(const d of [-8,1,37,48]){
    const pier=at(d,10.45*s)
    if(model?.(pier,'Mesa Rope Bridge Beacon',0,-2.2)){
     box(pier,wood,0,-12,0,1.16,20,1.2)
     continue
    }
    box(pier,wood,0,-8,0,1.16,28,1.2)
    for(const h of [1,4.7,5.15])box(pier,rope,0,h,0,1.32,.22,1.36)
    box(pier,0xffdb73,0,6.24,0,.71,.67,.71)
   }
   const g=at(19,10.4*s)
   box(g,wood,0,-.58,0,.88,1.1,43)
   let truss=false
   for(let k=0;k<12;k++){
    const a=k*3-18,b=a+3,y=a*a*.011+1.6,v=b*b*.011+1.6
    strut(g,rope,[0,y,a],[0,v,b],.16)
    box(g,wood,0,y/2,a,.19,y,.19)
    if(k%2===0)truss=model?.(g,'Mesa Rope Truss',0,-3,a+3,Math.PI/2,1,.62,1)
    if(truss)continue
    strut(g,wood,[0,-.2,a],[0,-3,b],.38)
    strut(g,wood,[0,-3,a],[0,-.2,b],.38)
   }
   box(g,wood,0,-3,0,.52,.52,39)
   for(let k=0;k<7;k++){
    const bluff=at(k*9-9,s*(21+3*Math.sin(k)))
    if(model?.(bluff,'Mesa Canyon Bridge Bluff',0,-29))continue
    for(let n=0;n<5;n++)rock(bluff,n%2?0x96422b:0xc5713b,0,-25+n*5,1).scale.set(8-n*.74,5,8)
   }
  }
  // Split each plank at a different knot. The break propagates ahead of the car.
  for(let i=0;i<24;i++)for(const s of [-1,1]){
   const d=(i+.5)*38/24,knot=1.6*Math.sin(i*17),w=10.4-s*knot
   const hinge=at(d,s*10.4,scene),board=new T.Group();hinge.add(board)
   if(!formaActor(course.id,board,'Mesa Split Plank',-s*w/2,-.49,0,0,-s*w/10.4,1,.91)){
    box(board,[0xb36937,0x914828,0xd18c52][i%3],-s*w/2,-.18,0,w,.36,1.56)
    box(board,wood,-s*1,-.38,0,1.23,.17,1.54)
    box(board,rope,-s*.55,.014,0,.35,.035,1.37)
   }
   moves.push((t,car)=>{
    const a=wrap(car.distance)-lip
    const f=open(car)*smoothstep(a,d-22,d+1)
    board.rotation.z=s*f*(.94+.49*Math.sin(i*3+s))
    board.rotation.x=f*.15*Math.sin(i)
    board.position.y=-f*f*(1.4+(i%4)*.68)
   })
  }
 }
 if(z===4){
  const g=at(19)
  for(const s of [-1,1]){
   for(const d of [-1,39]){
    const frame=at(d)
    const x=s*12.7
    if(model?.(frame,'Dock Lift Tower',s*10.55,-6,0,s>0?0:Math.PI))continue
    box(frame,navy,x,-1,0,3.5,10,5.1)
    box(frame,gold,x,10,0,1.86,23,2.35)
    box(frame,cream,x,21.5,0,2.26,.55,2.55)
    box(frame,0xff3820,x,22.08,0,.72,.68,.8)
    for(let k=0;k<8;k++)box(frame,navy,x,1+k*.72,1.2,1.89,.34,.15).rotation.z=.22
    strut(frame,gold,[x,13,0],[s*7,19,0],.82)
    box(frame,0x66ecff,x,11,1.21,.19,9,.12)
   }
   if(!model?.(g,'Dock Lattice Girder',s*12.7,17.14,0,Math.PI/2,42/12.4,1,1)){
    for(const y of [17.5,20.6])box(g,gold,s*12.7,y,0,1.1,.72,42)
    for(let i=0;i<10;i++)strut(g,gold,[s*12.7,17.5,-20+i*4],[s*12.7,20.6,-16+i*4],.46)
   }
   if(!model?.(g,'Dock Lift Crash Rail',s*10.8,-.275,0,Math.PI/2)){
    for(const y of [0,1.25])box(g,navy,s*10.8,y,0,1.1,.55,40)
    for(let k=-18;k<=18;k+=3)box(g,gold,s*10.8,.62,k,1.24,1.3,1.1)
   }
   const cabin=at(30,s*15)
   if(!model?.(cabin,'Dock Lift Operator Cab',0,7.92)){
    box(cabin,0xec6b21,0,10,0,4.55,4,6)
    box(cabin,0x315379,0,10.4,0,4.7,1.82,6.2)
   }
  }
  for(const d of [-1,39]){
   const head=at(d)
   if(!model?.(head,'Dock 07 Lift Header',0,17.55)){
    box(head,gold,0,19,0,27,2.9,2.2)
    if(d===39)label(scene,head,'DOCK   07',gold,14,19)
   }
  }
  const platform=at(19,0,scene)
  const deck=formaActor(course.id,platform,'Dock Warning Deck',0,-1.52)
  if(!deck)box(platform,navy,0,-.64,0,20.5,1.22,38.4)
  const dock=at(38)
  for(const s of [-1,1]){
   box(dock,gold,s*8.6,-1,.52,1.15,2,.42)
   box(dock,cyan,s*8.6,.38,.54,1.22,.14,.42)
  }
  if(!deck)for(let j=-18;j<=18;j+=3){
   box(platform,gold,0,-1.23,j,20.6,.17,.55)
   for(const s of [-1,1])box(platform,cyan,8.9*s,-1.34,j,.35,.15,2.65)
  }
  const cables=[]
  for(const s of [-1,1]){
   for(const a of [-1,1])cables.push(box(platform,cream,s*9.91,9,a*17,.14,18,.14))
   if(!deck)for(let k=0;k<17;k++)box(platform,k%2?navy:gold,(k-8)*1.2,-.58,s*19.25,1.2,1.2,.14)
  }
  const y=platform.position.y
  moves.push((t,car)=>{
   const height=14.2*open(car)
   platform.position.y=y+height
   for(const cable of cables){
    cable.position.y=(18-height)*.5
    cable.scale.y=1-height/18
   }
  })
 }
 if(z===5){
  for(const d of [-27,63]){
   const deck=at(d)
   if(model?.(deck,'Sky Lobby Approach Deck',0,-2.23))continue
   box(deck,navy,0,-1.23,0,20,2,27)
   for(const s of [-1,1])box(deck,gold,s*9.85,-.37,0,.4,.59,27)
  }
  // Two occupied sky lobbies on opposite sides of the void.
  for(const [d,kind] of [[-13,0],[52,2]]){
   const lobby=at(d)
   lobby.rotation.set(0,point(lip+d).angle,0)
   box(lobby,0x244160,0,-39,0,40,74,24)
   for(let j=-35;j<0;j+=4)box(lobby,cream,0,j,0,40.5,.51,24.5)
   for(let j=-2;j<=2;j++){
    box(lobby,0x256282,j*4,-21,12.41,3.55,36,.38)
    box(lobby,gold,j*4-1.82,-21,12.65,.21,36,.23)
    for(let k=0;k<8;k++)box(lobby,0x96cadb,j*4,-4.4-k*4,12.68,3.44,.52,.18)
   }
   const sky=model?.(lobby,'Dubai Sky Lobby',0,0)
   for(const s of [-1,1]){
    tower(at(d,s*20),kind+(s>0?1:0),42+(s>0?14:3),false,16)
    if(sky)continue
    for(const a of [-1,1]){
     box(lobby,cream,s*11.3,5,a*10,.94,24,1)
     box(lobby,gold,s*10.76,6,a*10,.14,20,1.02)
    }
   }
   if(!sky){
    box(lobby,0x254058,0,20,0,32,8,21)
    for(const h of [16,18,21,24])box(lobby,cream,0,h,0,32.4,.48,21.4)
    for(const s of [-1,1])strut(lobby,gold,[s*11.1,10,10],[s*6,16,10],.55)
   }
   label(scene,at(d-10.1),'SKY   '+(d<0?'01':'02'),gold,11,17.3)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++)tower(at(i*20,s*(41+5*i)),i+(s>0?2:0),i*14-9,false,14)
 }
 if(z===5||z===8){
  for(let i=0;i<20;i++){
   const slab=at(i*2,0,scene)
   box(slab,z===5?navy:0xa2623b,0,-.17,0,19.5,.32,2.2)
   const y=slab.position.y
   moves.push((t,car)=>{
    const phase=open(car)
    slab.position.y=y-phase*14
    slab.visible=phase<.98
   })
  }
 }
 if(z===8)surf(scene,anchor,rock,moves,lip,layout.cut,model)
}

function surf(scene,anchor,rock,moves,lip,cut,model){
 // The swell breaks along the outer reef, leaving a low saddle in the flight path.
 const ocean=anchor(lip+19,0,scene)
 const geo=new T.BufferGeometry(),vertices=[],colors=[],faces=[]
 const rows=22,cols=76
 for(let j=0;j<=rows;j++){
  const u=j/rows
  for(let i=0;i<=cols;i++){
   const x=i-cols/2
   const crest=Math.exp(-((u-.61)**2)/.024)
   const height=2.5+8.6*Math.exp(-((x-13)**2)/38)+3.6*Math.exp(-((x+14)**2)/55)
   const y=-3.6+height*crest+.19*Math.sin(i*1.72+j*.51)
   const z=24-48*u+4.4*crest+.19*x
   vertices.push(x,y,z)
   const tint=new T.Color(0x05629b).lerp(new T.Color(0x14e7cc),crest)
   if(crest>.89+.07*Math.sin(i*2))tint.setHex(0xe4ffff)
   colors.push(...tint.toArray())
   const k=i+j*(cols+1)
   if(i&&j)faces.push(k,k-1,k-cols-1,k-1,k-cols-2,k-cols-1)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces)
 ocean.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 for(let i=-26;i<=26;i++){
  const y=-1.05+8.6*Math.exp(-((i-13)**2)/38)+3.6*Math.exp(-((i+14)**2)/55)
  const tip=rock(ocean,i%2?0xc1fffa:0xffffff,i,y,.69)
  tip.position.z=-.8+.19*i
  tip.scale.set(1.37,.52+.24*Math.cos(i),1.6)
 }
 const level=ocean.position.y
 moves.push((t,car)=>{
  // Keep the foam below the safety deck on a slow crossing.
  const swell=car.gear===-1?0:smoothstep(car.v,48,68)
  ocean.position.y=level+.26*Math.sin(t*2.7)-5*(1-swell)
 })
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const reef=anchor(lip+i*7,s*(18+3*Math.sin(i)))
  if(model?.(reef,'Breakers Offshore Reef',0,-17,0,0,1,(18+4*Math.cos(i))/17.84,1))continue
  rock(reef,0x423e47,0,-8,1).scale.set(5,9+Math.cos(i)*2,6)
 }
 // Build a stream bed above the cliff, then turn the water over the lip.
 const falls=anchor(cut+111,-10)
 falls.rotation.set(0,point(cut+111).angle,0)
 if(!model?.(falls,'Breakers Cliff Falls',-10,-.5,0,Math.PI/2)){
  for(let i=-4;i<=4;i++){
   const height=17+4*Math.cos(i*1.36)
   const outcrop=rock(falls,i%2?0x544244:0x493942,-10,height*.39,1)
   outcrop.position.z=i*6;outcrop.scale.set(8.7,height*.68,7)
   const top=rock(falls,i%2?0x377039:0x528934,-10,height*.95,1)
   top.position.z=i*6;top.scale.set(8.6,2.4,6.8)
  }
  box(falls,0x354447,-9,6.1,0,15,14,14)
  box(falls,0x18b6e0,-10,13.4,0,20,.58,11)
  for(let i=0;i<28;i++){
   const lateral=(i-13.5)*.4
   const stream=box(falls,[0x57cde9,0x80eaf7,0x28b2e3,0xceffff][i%4],.62,6.6,lateral,.33,13.9,.45)
   stream.rotation.z=.12
   const lipFoam=rock(falls,0xd4ffff,0,13.48,.5)
   lipFoam.position.z=lateral
   const pool=rock(falls,i%3?0xabf9ff:0xffffff,1.63,.19,.72)
   pool.position.z=lateral;pool.scale.x=1.6
  }
 }
 const mist=anchor(cut+111,-8.4,scene)
 for(let i=0;i<28;i++){
  const drop=rock(mist,0xe4ffff,0,1,.14+(i%5)*.04)
  drop.position.z=(i-13.5)*.43
  moves.push(t=>{
   const u=(t*1.6+i*.31)%1
   drop.position.x=u*1.9;drop.position.y=.36+5*u*(1-u)
  })
 }
}
