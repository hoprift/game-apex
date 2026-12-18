import * as T from 'three'

// Only group identical Forma parts within one car. Leave the showroom rig intact.
export function wheelBatches(suspension,wheels){
 const groups=new Map(),chains=[]
 // Only the steering carriers and the wheels move between customizations.
 const frames=wheels.map(({carrier,wheel})=>({
  carrier,wheel,yaw:NaN,spin:NaN,rolling:new T.Matrix4(),turned:false,rotated:false
 }))
 for(const {carrier} of wheels){
  carrier.traverse(node=>{
   if(!node.isLOD||!node.levels.length)return
   const first=node.levels[0].object
   let group=groups.get(first.geometry)
   if(!group)groups.set(first.geometry,group=[])
   group.push(node)
  })
 }
 for(const nodes of groups.values()){
  const ref=nodes[0].levels
  if(nodes.length!==4||!nodes.every(n=>n.levels.length===ref.length&&n.levels.every(({object},i)=>
   object.geometry===ref[i].object.geometry&&object.material===ref[i].object.material&&!object.material.transparent)))continue
  const lod=new T.LOD()
  const meshes=ref.map(({object,distance,hysteresis})=>{
   const mesh=new T.InstancedMesh(object.geometry,object.material,4)
   mesh.castShadow=object.castShadow
   mesh.receiveShadow=object.receiveShadow
   mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   lod.addLevel(mesh,distance,hysteresis)
   return mesh
  })
  // Each LOD uses the same four transforms, including the independent brake pivots.
  for(const mesh of meshes)mesh.instanceMatrix=meshes[0].instanceMatrix
  const paths=nodes.map((node,i)=>{
   node.visible=false
   const path=[]
   for(let p=node;p!==suspension;p=p.parent)path.unshift(p)
   const rolling=path[1]===frames[i].wheel
   const offset=new T.Matrix4()
   for(let j=rolling?2:1;j<path.length;j++){
    path[j].updateMatrix()
    offset.multiply(path[j].matrix)
   }
   // Source geometry remains available for workshop and matrix comparisons.
   // Local transforms below the moving joints are constant until disposal.
   const frozen=[]
   node.traverse(part=>{
    if(!part.matrixAutoUpdate)return
    part.updateMatrix()
    part.matrixAutoUpdate=false
    frozen.push(part)
   })
   return {node,rolling,offset,frozen}
  })
  suspension.add(lod)
  chains.push({paths,meshes,lod})
 }
 const matrix=new T.Matrix4()
 function sync(){
  for(const f of frames){
   f.turned=f.yaw!==f.carrier.rotation.y
   f.rotated=f.turned||f.spin!==f.wheel.rotation.z
   if(f.turned){
    f.carrier.updateMatrix()
    f.yaw=f.carrier.rotation.y
   }
   if(f.rotated){
    f.wheel.updateMatrix()
    f.spin=f.wheel.rotation.z
    f.rolling.multiplyMatrices(f.carrier.matrix,f.wheel.matrix)
   }
  }
  for(const {paths,meshes} of chains){
   let changed=false
   for(let i=0;i<paths.length;i++){
    const f=frames[i],part=paths[i]
    if(!(part.rolling?f.rotated:f.turned))continue
    matrix.multiplyMatrices(part.rolling?f.rolling:f.carrier.matrix,part.offset)
    meshes[0].setMatrixAt(i,matrix)
    changed=true
   }
   if(changed)meshes[0].instanceMatrix.needsUpdate=true
  }
 }
 function dispose(){
  for(const {paths,meshes,lod} of chains){
   for(const path of paths){
    path.node.visible=true
    for(const part of path.frozen)part.matrixAutoUpdate=true
   }
   lod.removeFromParent()
   for(const mesh of meshes)mesh.dispose()
  }
 }
 sync()
 return {sync,dispose}
}
