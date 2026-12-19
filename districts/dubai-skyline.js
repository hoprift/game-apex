import * as formaMotion from '../forma-motion/dubai-skyline.js'
import * as T from 'three'
import {point,halfWidth,narrowing} from '../route.js'
import {formaActor,formaRig,updatePrefix} from '../sole-forma.js'

// Batch the two outfits separately so each shoulder can still follow the beat.
function danceLine(scene,outfit,spots){
 if(!spots.length)return
 const rig=formaRig('dubai',new T.Group(),'Coast Dancer '+outfit,{
  left:[-.32,1.48,0],right:[.32,1.48,0]
 })
 if(!rig)return
 const parts=[],matrix=new T.Matrix4()
 rig.root.traverse(node=>{
  if(!node.isLOD)return
  const mesh=node.levels[0].object
  const batch=new T.InstancedMesh(mesh.geometry,mesh.material,spots.length)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.name=node.name
  scene.add(batch)
  parts.push({node,batch})
 })
 return time=>{return formaMotion.spotlights(time,spots,rig,parts,matrix,updatePrefix)}
}

export default function dubaiSkyline({scene,place}){
 const moves=[],lines=[[],[]]
 const palette=[0xffbb60,0x68ffea,0xff87a2,0xa0c7ff]
 // Short decks fit the fourteen-metre gaps between the avenue palms.
 for(const [i,d] of [453,481,677,705,747,775].entries()){
  const {p,angle}=point(d,halfWidth-narrowing(d)+7),yaw=angle-Math.PI/2
  const floor=p.y+1.12
  if(!place('Coast Festival Deck',p.x,-4,p.z,yaw,.63,(floor+4)/8,1,palette[i%4]))continue
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(p.x,floor,p.z)
  for(let j=0;j<6;j++){
   const dancer=new T.Matrix4().makeTranslation(-4.75+1.9*j,0,4.55-.36*(j%2))
   lines[(i+j)%2].push({frame:dancer.premultiply(frame),phase:i+j*.57})
  }
  for(const side of [-1,1]){
   const speaker=new T.Vector3(side*4.5,0,-1).applyMatrix4(frame)
   place('Coast Speaker Stack',speaker.x,floor,speaker.z,yaw-side*.32)
  }
 }
 for(const [i,name] of ['Berry','Azure'].entries()){
  const animate=danceLine(scene,name,lines[i])
  if(animate)moves.push(animate)
 }
 for(const d of [397,439,495,663,719,761,789]){
  const {p,angle}=point(d)
  place('Coast Festival Lights',p.x,p.y-4,p.z,angle,(halfWidth-narrowing(d)+1.85)/14,1,1)
 }
 // Spectators line the opposite shoulder and the downhill boulevard exit.
 for(const [i,d] of [397,439,453,481,495,677,691,719,747,775,789,917,926].entries()){
  for(const offset of [-3,-1,1,3]){
   const {p,angle}=point(d+offset,-halfWidth+narrowing(d+offset)-2.4)
   const size=1+.09*Math.sin(d+offset)
   place('Messe Cheering Visitor',p.x,p.y-.09,p.z,angle+1.18+.1*offset,size,size,size,palette[(i+(offset+3)/2)%4])
  }
 }
 // The biplane banks above the waterfront between the tower clusters.
 const plane=formaRig('dubai',scene,'Coast Banner Plane',{rotor:[0,0,6.24]})
 if(plane)moves.push(time=>{return formaMotion.flight(time,plane)})
 for(const [i,[x,y,z]] of [[287,43,-330],[436,64,-304],[647,47,-305]].entries()){
  const balloon=formaActor('dubai',scene,'Cairo Sunrise Balloon')
  if(!balloon)continue
  balloon.scale.setScalar(.78+i*.11)
  moves.push(time=>{return formaMotion.balloon(time,i,balloon,x,y,z)})
 }
 const update=time=>{for(const move of moves)move(time)}
 update(0)
 return update
}
