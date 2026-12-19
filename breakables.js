import * as formaMotion from './forma-motion/presentation.js'
import {scatter,tumble} from './forma-media/trackside.js'
import {formaInstances,updatePrefix} from './sole-forma.js'
import * as T from 'three'
import {course,length,wrap,limits,roadPoint,citySplit,divided,dirt,forked,gap,jumps,turn} from './route.js'
import {actionRows} from './action-rows.js'
import {obstacles} from './obstacles.js'
import {pads} from './pads.js'

// Local cargo, accent and contents. All pieces are cosmetic, including online.
const themes={
 cairo:['jar',0xb95635,0x2fbfb4],
 rio:['fruit',0x995d35,0xffb01f],
 coast2:['cooler',0xff4185,0x33ffff],alpine:['ice',0x66cbff,0xdfffff],
 mesa:['barrel',0x8c4122,0xe29b50],port:['cargo',0x206ba0,0xffbc22],
 dubai:['case',0x263552,0xffca38],sakura:['fruit',0x9b4838,0xff7796],
 lava:['ore',0x4d3344,0xff5100],hawaii:['fruit',0xad6226,0xffce25],
 savanna:['cargo',0x777237,0xeac677],moon:['case',0xdce9ed,0x368aff],
 sole:['fruit',0xc48143,0xff6021],santorini:['jar',0xffffff,0x1773cd],
 vegas:['chips',0xee225f,0xffdb55],jungle:['fruit',0x804523,0x9bd92a],
 atlantis:['jar',0x199688,0xffcd6e],pirate:['barrel',0x864723,0xffbf47],
 factory:['paint',0x33394c,0x13ebcc],medieval:['barrel',0xb97237,0x373340],
 leipzig:['cone',0xff5511,0xffffff]
}
function model(kind,base,accent){
 const parts=[]
 const add=(shape,color,y,w,h,z=w,x=0,depth=0)=>parts.push({shape,color,y,w,h,z,x,depth})
 if(kind==='cone'){
  add('box',0x303443,.07,.87,.14)
  add('cone',base,.66,.72,1.14)
  add('round',accent,.57,.45,.16)
 }else if(kind==='fruit'||kind==='ore'){
  for(let i=0;i<3;i++)add('box',i===1?base:0x99552e,.12+i*.24,1.46,.21,1)
  for(const x of [-.61,.61])add('box',0xe8b976,.36,.15,.72,1.05,x)
  for(const x of [-.42,0,.42])for(const z of [-.24,.24])add('ball',accent,.8,.42,.46,.42,x,z)
 }else if(kind==='ice'){
  for(const x of [-.38,.38])add('box',base,.34,.72,.68,.85,x)
  add('box',accent,.99,.8,.61)
 }else if(['paint','jar','barrel','chips'].includes(kind)){
  add('round',base,.58,1,1.14)
  for(const y of [.22,.89])add('round',accent,y,1.05,.105)
  if(kind==='jar'){add('round',base,1.22,.55,.2);add('round',accent,1.35,.72,.1)}
  if(kind==='chips')for(const y of [.38,.55,.72,1.06])add('round',0xffffff,y,1.02,.06)
  if(kind==='paint')add('round',accent,1.16,.94,.045)
 }else{
  add('box',base,.5,1.55,1,1.1)
  add('box',kind==='cooler'?0xffffff:accent,1.05,1.62,.16,1.15)
  for(const x of [-.5,.5])add('box',accent,.52,.13,1.05,1.13,x)
  add('box',0xffffff,.55,.45,.28,1.12)
 }
 return parts
}

export function breakables(parent){
 const [kind,base,accent]=themes[course.id]
 const parts=course.id==='cairo'?[]:model(kind,base,accent),objects=[],rows=actionRows()
 for(let d=155;d<length-65;d+=13){
  if([d-9,d,d+9].some(u=>gap(u)||citySplit(u)||forked(u)||divided(u)||dirt(u)))continue
  if(rows.some(r=>Math.abs(r-d)<13)||jumps.some(j=>d>j-35&&d<j+145)||
     obstacles.some(o=>Math.abs(o.d-d)<21)||pads.some(([p])=>Math.abs(p-d)<10))continue
  const side=Math.abs(turn(d))>.004?-Math.sign(turn(d)):objects.length%2?1:-1
  const edge=limits(d,0)[side>0?1:0]
  for(let j=0;j<3;j++){
   const x=edge-side*(.25+j*1.35),s=d+j*1.6
   objects.push({d:s,x,hit:null,speed:0,side:0,...roadPoint(s,x)})
  }
  d+=128
 }
 // A low paper streamer across the last takeoff tears along its entire span.
 const lip=jumps.at(-1),width=limits(lip,0)[1]+1.1
 const posts=new T.InstancedMesh(new T.BoxGeometry(.12,2.7,.12),new T.MeshStandardMaterial({color:base}),2)
 for(const side of [-1,1]){
  const {p,q,up}=roadPoint(lip,side*width)
  posts.setMatrixAt(side===1?1:0,new T.Matrix4().compose(p.addScaledVector(up,1.35),q,new T.Vector3(1,1,1)))
 }
 parent.add(posts)
 const ribbon=[]
 for(let i=0;i<32;i++)ribbon.push({shape:'box',color:i%2?accent:0xffffff,
  x:width*((i+.5)/16-1),y:2.27,depth:0,w:width/16,h:.38,z:.035})
 objects.push({d:lip,x:0,hit:null,speed:0,side:0,ribbon,...roadPoint(lip,0)})
 const batches={},material=new T.MeshStandardMaterial({roughness:.72,flatShading:true})
 const geometry={box:()=>new T.BoxGeometry(),round:()=>new T.CylinderGeometry(.5,.5,1,12),
  cone:()=>new T.ConeGeometry(.5,1,12),ball:()=>new T.IcosahedronGeometry(.5,0)}
 for(const shape of new Set(['box',...parts.map(p=>p.shape)])){
  const mesh=new T.InstancedMesh(geometry[shape](),material,objects.length*parts.filter(p=>p.shape===shape).length+(shape==='box'?ribbon.length:0))
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  batches[shape]=mesh
 }
 const prop={cairo:'Cairo Clay Jars',sole:'Sole Fruit Crate',rio:'Rio Fruit Crate',leipzig:'Leipzig Traffic Cone',santorini:'Santorini Jar',coast2:'Neon Coast Cooler',alpine:'Alpine Ice Blocks',mesa:'Mesa Barrel',port:'Port Cargo Box',dubai:'Dubai Case',sakura:'Sakura Fruit Crate',lava:'Lava Ore Crate',hawaii:'Hawaii Fruit Crate',savanna:'Safari Cargo Box',moon:'Moon Case',vegas:'Vegas Chip Stack',jungle:'Jungle Fruit Crate',atlantis:'Atlantis Jar',pirate:'Pirate Barrel',factory:'Factory Paint Tin',medieval:'Medieval Barrel'}[course.id]
 const crates=prop&&formaInstances(course.id,parent,prop,objects.length)
 if(crates)for(const o of objects)if(!o.ribbon)o.matrix=new T.Matrix4().compose(o.p,o.q,new T.Vector3(1,1,1))
 const temp=new T.Object3D(),color=new T.Color(),meshes=Object.values(batches)
 const rolls=!parts.length||['barrel','paint','cone'].includes(kind)
 function draw(time,distance,field=[],onSmash,onChain){
  let smash=false
  // Only an energetic hit propagates along the same three-object stack.
  // Schedule impacts by simulation time so render frequency can't accelerate them.
  for(let n=0;n<objects.length;n++){
   const o=objects[n]
   if(o.hit!=null)continue
   for(const car of field){
    const v=car.v??car.speed??0
    if(car.gone||car.finish||!Number.isFinite(car.distance??car.d)||Math.abs(v)<1)continue
    if(!o.ribbon&&(car.lift>1||Math.abs(car.x-o.x)>1.65))continue
    const delta=wrap((car.distance??car.d)-o.d+length/2)-length/2
    if(delta< -2.45||delta>Math.max(3,v*.1))continue
    const local=car.distance!=null
    const speed=T.MathUtils.clamp(v*.42,-6,27)
    const side=Math.sign(o.x-car.x)||1
    Object.assign(o,{hit:time,speed,side})
    if(local)smash=o.ribbon?'paper':kind
    if(!o.ribbon&&v>=32){
     let linked=0
     for(let k=n-n%3;k<n-n%3+3;k++){
      const neighbor=objects[k]
      if(neighbor.hit!=null)continue
      const steps=Math.abs(k-n)
      neighbor.hit=time+steps*2.1/v
      neighbor.speed=speed*.72**steps
      neighbor.side=Math.sign(neighbor.x-o.x)
      linked++
     }
     if(local&&linked===2)onChain?.()
    }
    break
   }
  }
  if(crates)for(const mesh of crates)mesh.count=0
  for(const mesh of meshes)mesh.count=0
  for(const o of objects){
   const t=o.hit==null?0:Math.max(0,time-o.hit)
   if(t>8&&wrap(distance-o.d)>150&&wrap(distance-o.d)<length-450)o.hit=null
   if(t>1.45||wrap(o.d-distance+65)>455)continue
   if(crates&&!o.ribbon&&(t===0||rolls)){
    const ahead=Math.abs(wrap(o.d-distance+65)-65)
    const mesh=crates[Math.min(crates.length-1,ahead<42?0:ahead<110?1:2)]
    if(t)tumble(temp,o,t,kind,T)
    mesh.setMatrixAt(mesh.count++,t?temp.matrix:o.matrix)
    continue
   }
   const pieces=o.ribbon??parts
   for(let i=0;i<pieces.length;i++){
    const p=pieces[i],mesh=batches[p.shape],id=mesh.count++
    if(o.ribbon)formaMotion.debris(temp,p,o,t,i,T)
    else scatter(temp,p,o,t,i,T,kind)
    mesh.setMatrixAt(id,temp.matrix)
    mesh.setColorAt(id,color.setHex(p.color))
   }
  }
  if(crates)for(const mesh of crates)updatePrefix(mesh.instanceMatrix,mesh.count)
  if(smash)onSmash?.(smash)
  for(const mesh of meshes){
   updatePrefix(mesh.instanceMatrix,mesh.count)
   if(mesh.instanceColor)updatePrefix(mesh.instanceColor,mesh.count)
  }
 }
 return {draw,objects,kind,reset(){for(const o of objects)o.hit=null}}
}
