import {formaActor} from './sole-forma.js'
import {springbok} from './districts/safari-springbok.js'
import {themesById} from './expansion-colors.js'
import {crossings} from './crossings.js'
import {junction,finishes} from './junction.js'
import * as T from 'three'
import {box} from './car.js'
import {course,layout,length,patchAt,gap,extraWidth,point,roadPoint,halfWidth,narrowing,wrap,jumps,baseLength} from './route.js'

const ink=0x172137,amber=0xffac27,cream=0xfff1bc
const surfaces={
 coast2:0xb29286,alpine:0x9fe5fa,mesa:0xe9a353,port:0x716380,dubai:0xe3aa68,
 sole:0xc59865,sakura:0x926442,lava:0x584657,hawaii:0xffd888,savanna:0xce813e,moon:0x9397ac
}
export function buildRoutes(scene,props,model){
 const {fork,cut}=layout,{zone:z,sector}=course
 const moves=[],accent=sector.color
 function anchor(d,x=0,parent=props,upper=false){
  const g=new T.Group(),{p,q}=roadPoint(d,x,upper)
  g.position.copy(p);g.quaternion.copy(q);parent.add(g)
  return g
 }
 function rock(g,color,x,y,r){
  const m=new T.Mesh(new T.IcosahedronGeometry(r),new T.MeshLambertMaterial({color,flatShading:true}))
  m.position.set(x,y,0);g.add(m);return m
 }
 // Sweep the road edges independently to keep curved bridges and rails continuous.
 function ribbon(start,size,x1,x2,y1,y2,color,upper=false){
  const geo=new T.BufferGeometry(),verts=[],indices=[]
  for(let i=0;i<=size;i++){
   const d=start+i
   for(const [x,y] of [[x1,y1],[x2,y2]]){
    const {p,up}=roadPoint(d,typeof x==='function'?x(d):x,upper)
    if(upper&&z===10)p.addScaledVector(up,y)
    else p.y+=y
    verts.push(p.x,p.y,p.z)
   }
   const j=i*2
   if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices)
  scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide})))
 }
 junction(scene,props,anchor,ribbon,model)
 const edge=d=>halfWidth-narrowing(d)+extraWidth(d)
 ribbon(cut,160,d=>-halfWidth+narrowing(d),edge,.055,.055,surfaces[course.id]??themesById[course.id].soil)
 const [,rail,light]=finishes[course.id]
 const rough=[1,2,7,9].includes(z)
 ribbon(cut,160,-1.6,-1.6,.04,rough?.26:.64,rail)
 if(!rough)ribbon(cut,160,-1.6,-1.6,.56,.72,light)
 for(let i=0;i<160;i+=2){
  const g=anchor(cut+i)
  if(rough&&i%4===0){
   const tint=z===1?0xc1f3ff:z===7?0x512436:z===2?0xa65230:0xa46226
   rock(g,tint,-1.6,.21,.53).scale.set(.82,1+Math.sin(i)*.45,3.8)
  }
  if(i%12===0&&!rough&&!model?.(g,'Shortcut Edge Beacon',-1.6,.02)){
   box(g,rail,-1.6,.5,0,.24,1,.28)
   box(g,light,-1.6,1,0,.27,.12,.32)
  }
  const patch=patchAt(cut+i)
  if(patch){
   const paint={1:0x3179ab,7:0xff5414,8:0x36bada,9:0x784132}[z]
   box(g,paint,patch.x,.095,0,patch.width*2,.032,2.2)
   box(g,z===7?0xffdb2d:cream,patch.x,.12,0,patch.width*1.7,.03,.13).rotation.y=Math.sin(i)*.45
  }
  for(let j=0;j<5;j++){
   const x=(Math.sin(i*42+j*17)*.5+.5)*(edge(cut+i)+halfWidth-1-narrowing(cut+i))-halfWidth+.5+narrowing(cut+i)
   box(g,j%2?0xffe6bc:0x544850,x,.074,j*.34,.13,.025,.36).rotation.y=i+j
  }
  if(i%8===0)for(const x of [-.9,edge(cut+i)-.5])box(g,cream,x,.089,0,.17,.025,3)
 }
 // Each driver's breakaway screen is restored on the next lap.
 const width=halfWidth-1.85-narrowing(cut+5)
 const screen=anchor(cut+5,-1.72-width/2,scene)
 // The intact screen gives way to independently animated fragments on impact.
 const barrier={1:['Glacier Breakaway Ice',5.32],2:['Mesa Breakaway Fence',4.83],4:['Dock Breakaway Stack',6.01],6:['Sakura Breakaway Shoji',3.45],7:['Caldera Fracture Screen',4.93],8:['Breakers Surfboard Screen',1.58],9:['Savanna Split Reed Fence',3.24]}[z]
 const panels=[]
 if(barrier){
  const [name,size]=barrier,count=Math.max(1,Math.round(width/size))
  for(let j=0;j<count;j++){
   const panel=formaActor(course.id,screen,name,width*((j+.5)/count-.5),0,0,0,width/count/size,1,1)
   if(panel)panels.push(panel)
  }
  if(panels.length)moves.push((t,car)=>{
   const intact=car.smashLap!==Math.floor(car.distance/length)||car.time<=car.smash
   for(const panel of panels)panel.visible=intact
  })
 }
 const pieces=z===4?6:z===9?22:14
 for(let i=0;i<pieces;i++){
  const shard=new T.Group()
  shard.visible=!panels.length
  screen.add(shard)
  const w=width/pieces
  shard.position.x=(i-(pieces-1)/2)*w
  if(z===1||z===7){
   const h=1.6+.83*Math.sin(i*7.4)
   const tip=rock(shard,z===1?0x6ab6ea:0x4c2639,0,h*.4,w*.8)
   tip.scale.set(1,h/(w*1.25),1)
   box(shard,z===1?0xeaffff:light,0,h*.55,w*.6,.08,h*.61,.1).rotation.z=.15
  }else if(z===2||z===9||z===6){
   const h=(z===6?2.45:1.55)+Math.sin(i*9)*.35
   box(shard,z===9?0xaf9241:rail,0,h/2,0,w*(z===9?.42:.82),h,.18)
   if(z===6)box(shard,0xffcd86,0,1.3,.11,w*.76,1.45,.04)
   else for(const y of [.48,1])box(shard,0x80522a,0,y,.13,w,.16,.14)
  }else if(z===4){
   for(let j=0;j<(i%3===1?1:2);j++){
    box(shard,0xac6036,0,w*(j+.5),0,w*.96,w*.96,.74)
    box(shard,0xffcc79,0,w*(j+.5),.39,.12,w*1.22,.05).rotation.z=.78
   }
  }else if(z===8){
   const board=rock(shard,[0xff5151,0xffe499,0x129ec6][i%3],0,1,.24)
   board.scale.set(1,4.6,.45)
   box(shard,cream,0,1,.11,.08,1.8,.03)
  }else{
   box(shard,z===5?0x6bb2cd:rail,0,1,0,w*.96,2,.12)
   for(const y of [.31,1.6])box(shard,light,0,y,.09,w,.1,.05)
  }
  const start=shard.position.clone()
  moves.push((t,car)=>{
   const age=car.smashLap!==Math.floor(car.distance/length)?0:car.time-car.smash
   const a=age>0&&age<1?age:0
   shard.visible=age<1&&(!panels.length||age>0)
   shard.position.copy(start)
   shard.position.x+=a*start.x*3
   shard.position.y+=a*(5+i%4-10*a)
   shard.position.z-=a*(8+i%5)
   shard.rotation.x=a*(i%3+4);shard.rotation.z=a*(i-5)
  })
 }
 // Local features share anchors with the playable road.
 const lip=jumps[0]
 crossings(scene,anchor,rock,moves,model)
 if(z===10&&gap(lip+1)){
  // Retract the safety deck for a fast approach. Slow and reverse traffic keep a floor.
  const plates=[]
  for(let i=0;i<20;i++){
   const g=anchor(lip+i*2,0,scene)
   if(!formaActor(course.id,g,'Moon Retracting Deck',0,-.4)){
    box(g,ink,0,-.17,0,19.5,.32,2.23)
    for(const s of [-1,1])box(g,i%2?cream:accent,s*9.3,.04,0,.52,.1,2.1)
   }
   plates.push({g,origin:g.position.y})
  }
  moves.push((t,car)=>{
   const a=wrap(car.distance)-lip
   const open=car.gear!==-1&&car.v>48&&a<42?
    T.MathUtils.smoothstep(a,-50,-2)*(1-T.MathUtils.smoothstep(a,30,42)):0
   plates.forEach(({g,origin},i)=>{
    const phase=T.MathUtils.clamp(open*1.6-(i%10)*.06,0,1)
    g.position.y=origin-phase*6
    g.visible=phase<1
   })
  })
 }
 if(z===0){
   const start=baseLength-course.tube[0]
   const glass=new T.MeshBasicMaterial({color:0x14bbdc,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
   for(let i=0;i<course.tube[0]-course.tube[1];i+=4){
    const g=anchor(start+i,0,scene)
    box(g,glass,0,8,0,2*halfWidth+1,.14,4.2)
    const ocean=anchor(start+i)
    if(!model?.(ocean,'Coast Aquarium Tunnel',0,-.4,0,0,1,1,.81)){
     box(ocean,0x126b99,0,13,0,34,.5,5)
     for(const s of [-1,1]){
      box(ocean,i%8?0x125783:0x155b89,s*15,5,0,.4,22,5)
      for(let j=0;j<3;j++)rock(ocean,0x3aa991,s*14,.3+j*.26,.35+j*.21).scale.y=2+Math.sin(i+j)
     }
    }
    for(const s of [-1,1])box(g,glass,s*(halfWidth+.5),4,0,.16,8,4.2)
    if(i%12===0){
     const fish=rock(g,i%24?0xffbd36:0x42eaff,i%24?-14:14,4,1)
     fish.scale.set(.4,.65,1.7)
     moves.push(t=>{fish.position.y=4+Math.sin(t+i);fish.position.z=4*Math.cos(t*.7+i)})
    }
   }
  }
 if(z===1||z===2||z===7||z===10){
  if(z===1){
   for(let i=0;i<48;i++){
    const g=anchor(cut+28+i*2,0,scene)
    const radius=1.3+i%4*.53
    const snow=new T.Group()
    g.add(snow)
    const scale=radius/2.08
    if(!formaActor(course.id,snow,'Glacier Avalanche Ball',0,-radius,0,0,scale,scale,scale))
     rock(snow,i%2?0xc6e8fa:0xffffff,0,0,radius)
    moves.push((t,car)=>{
     const drop=T.MathUtils.smoothstep(wrap(car.distance),cut+i*2-55,cut+i*2+12)
     snow.position.x=-14-(1-drop)*19-i%3
     snow.position.y=2+Math.abs(Math.sin(i+t))*3+(1-drop)*21
     snow.rotation.z=t+i
    })
   }
  }
  for(let i=0;i<24;i++){
   const g=anchor((z===7?sector.start:cut)+i*6,0,scene)
   const m=rock(g,z===1?0xe5faff:z===2?0xc57941:z===7?0xff6026:0x68688a,0,0,.45+i%5*.26)
   moves.push((t,car)=>{
    const phase=T.MathUtils.clamp((wrap(car.distance)-(z===7?sector.start:cut)-i*6+104)/95,0,1)
    m.position.set((i%2?1:-1)*(10+(i%2?extraWidth(cut+i*6):0)+(1-phase)*16),1+(1-phase)*(z===10?60:25)+Math.sin(i+t),0)
    m.rotation.x=t+i;m.rotation.y=t*1.6
   })
  }
 }
 if(z===4){
  for(let i=0;i<120;i+=8){
   const g=anchor(sector.start+100+i)
   if(model?.(g,'Port Cut Gallery',0,-.2,0,0,1,1,.95))continue
   for(const s of [-1,1]){
    box(g,0xae3026,s*10,3,0,.5,8,8.5)
    box(g,cream,s*10,7,0,.64,.65,8.5)
   }
   box(g,ink,0,11,0,22,1,8.6)
   box(g,amber,0,10.4,0,18,.15,.4)
  }
 }
 if(z===6){
  for(let i=0;i<160;i+=3){
   const g=anchor(cut+i)
   for(const s of [-1,1]){
    const h=7+3*Math.sin(i+s)
    if(model?.(g,'Sakura Bamboo Grove',8*s,-.3,0,Math.PI/2,.84,h/9.17,.85))continue
    box(g,i%2?0x397845:0x93aa4d,8*s,h/2,0,.28,h,.28).rotation.z=.12*s
    for(let j=1;j<h;j+=1.2)box(g,0x253e2e,8*s-.12*s*(j-h/2),j,0,.34,.08,.34)
   }
   if(i%30===0){
    if(model?.(g,'Sakura Vermilion Gate',-4.3,-.08))continue
    for(const x of [-7,-1.6])box(g,0xba281f,x,3,0,.42,6,.42)
    box(g,0xba281f,-4.3,5.4,0,7,.55,.72)
    box(g,ink,-4.3,6,0,8,.55,2)
   }
  }
 }
 if(z===7){
  // The flow follows the car into the caldera and climbs the walls on exit.
  for(let i=0;i<24;i++){
   const d=sector.start+i*15
   const flow=anchor(d,0,scene)
   for(const s of [-1,1]){
    box(flow,0xff4610,s*9.55,-2.5,0,.7,5,16)
    box(flow,0xffcc30,s*9.55,0,0,.78,.26,16)
   }
   const y=flow.position.y
   moves.push((t,car)=>{
    flow.position.y=y+.14+4*T.MathUtils.smoothstep(wrap(car.distance)-d,-80,0)+.22*Math.sin(t*5+i)
   })
  }
  for(let i=-56;i<420;i+=7){
   const g=anchor(sector.start+i)
   const rib=model?.(g,'Caldera Cave Light Rib',0,-.2)
   for(const s of [-1,1]){
    const wall=rock(g,i%2?0x302032:0x482337,s*16,4,6)
    wall.scale.set(1,2,1.45)
    if(!rib)box(g,i%3?0xff5511:0xffcc34,s*9.65,3,0,.18,7,.35).rotation.z=.13*s
    box(g,0xff5414,s*8,.051,0,.41,.035,7.6)
   }
   rock(g,0x312030,0,19,8).scale.set(2,1,1.55)
   if(!rib)box(g,0xff6821,0,11.3,0,18,.24,.16).rotation.y=Math.sin(i)*.45
  }
 }
 if(z===8){
  for(let i=0;i<5;i++){
   const spray=anchor(cut+50+i*15,0,scene)
   for(let j=0;j<7;j++)box(spray,j%2?0xddffff:0x33bcd5,0,.15+j*.033,j*.35,4,.09,.43)
   moves.push(t=>{spray.children.forEach(m=>{m.position.x=5+1.6*Math.sin(t*2+i)})})
  }
 }
 if(z===9){
  for(let i=0;i<14;i++){
   const g=anchor(cut+i*11,i%2?11:-11,scene)
   const animal=springbok()
   g.name='savanna/springbok'
   g.add(animal)
   moves.push(t=>{
    const d=cut+(i*11+8*t)%160
    const {p,q}=point(d,i%2?11+extraWidth(d):-11)
    g.position.copy(p);g.quaternion.copy(q)
    animal.userData.update(t+i*.34)
   })
  }
 }
 return (t,car)=>{for(const move of moves)move(t,car)}
}
