import * as T from 'three'
import {point} from '../route.js'
import {formaRig} from '../sole-forma.js'

const colors=[0xf72963,0xffbc2c,0x2bf7ba,0x7651fd,0xff774d,0x16bfff]
const cars=['Cherry','Honey','Mint','Violet','Sunset','Lagoon']
const guests=['Berry','Lime','Mango','Azure']

// Share one Forma rig per outfit and batch its three moving parts for the crowd.
function dancers(stage,name){
 const rig=formaRig('coast2',new T.Group(),'Coast Dancer '+name,{
  left:[-.32,1.48,0],right:[.32,1.48,0]
 })
 if(!rig)return null
 const parts=[]
 rig.root.traverse(node=>{
  if(!node.isLOD)return
  const mesh=node.levels[0].object
  const batch=new T.InstancedMesh(mesh.geometry,mesh.material,15)
  batch.name=node.name
  batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  stage.add(batch)
  parts.push({node,batch})
 })
 const matrix=new T.Matrix4()
 return {spots:[],update(time){
  this.spots.forEach(({frame,k},i)=>{
   const beat=time*6.2+k*.57
   rig.root.rotation.z=.095*Math.sin(beat*.5)
   rig.root.position.y=.055+.11*Math.max(0,Math.cos(beat))
   rig.joints.left.rotation.z=.94*Math.sin(beat-1)
   rig.joints.right.rotation.z=-.94*Math.sin(beat+1)
   rig.root.updateMatrixWorld(true)
   for(const {node,batch} of parts){
    matrix.multiplyMatrices(frame,node.matrixWorld)
    batch.setMatrixAt(i,matrix)
   }
  })
  for(const {batch} of parts)batch.instanceMatrix.needsUpdate=true
 }}
}

export default function festival({place,scene}){
 const stage=new T.Group(),bodies=[]
 stage.name='Coast Block Party'
 scene.add(stage)
 const crowd=guests.map(name=>dancers(stage,name))
 for(const [i,d] of [2148,2167,2186,2205,2224,2243].entries()){
  const {p,angle}=point(d,-19),yaw=angle+Math.PI/2
  const pad=new T.Group()
  pad.position.copy(p);pad.position.y+=.56;pad.rotation.y=yaw
  stage.add(pad)
  place('Coast Festival Deck',p.x,p.y-7.45,p.z,yaw,1,1,1,colors[i])
  if(i%2===0){
   const {p:center}=point(d)
   place('Coast Festival Lights',center.x,center.y-5,center.z,angle)
  }
  const car=formaRig('coast2',pad,'Coast Lowrider '+cars[i],{body:[0,.5,-2]})
  if(car){
   car.root.position.set(-4.9,-.0245,1.65)
   car.root.rotation.y=i%2?.53:-.58
   bodies.push(car.joints.body)
  }
  pad.updateMatrix()
  const speaker=new T.Vector3(6,0,-1.58).applyMatrix4(pad.matrix)
  place('Coast Speaker Stack',speaker.x,speaker.y,speaker.z,yaw+.36)
  for(let j=0;j<10;j++){
   const k=i*10+j
   const frame=new T.Matrix4().makeTranslation(-.9+j%5*1.85+(j>=5?.45:0),0,j>=5?3.9:1.75)
   crowd[k%crowd.length]?.spots.push({frame:frame.premultiply(pad.matrix),k})
  }
 }
 return (time,d)=>{
  stage.visible=Math.abs(d-2195)<330
  if(!stage.visible)return
  bodies.forEach((body,i)=>body.rotation.x=-.19*Math.max(0,Math.sin(time*4.2+i*2))**2)
  for(const group of crowd)group?.update(time)
 }
}
