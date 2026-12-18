import * as T from 'three'

// Only group identical Forma parts within one car. Leave the showroom rig intact.
export function wheelBatches(suspension,wheels){
 const groups=new Map(),chains=[]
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
  const paths=nodes.map(node=>{
   node.visible=false
   const path=[]
   for(let p=node;p!==suspension;p=p.parent)path.unshift(p)
   return path
  })
  suspension.add(lod)
  chains.push({paths,meshes,lod})
 }
 const matrix=new T.Matrix4()
 function sync(){
  for(const {paths,meshes} of chains){
   for(let i=0;i<paths.length;i++){
    matrix.identity()
    for(const node of paths[i]){node.updateMatrix();matrix.multiply(node.matrix)}
    meshes[0].setMatrixAt(i,matrix)
   }
   meshes[0].instanceMatrix.needsUpdate=true
  }
 }
 function dispose(){
  for(const {paths,meshes,lod} of chains){
   for(const path of paths)path.at(-1).visible=true
   lod.removeFromParent()
   for(const mesh of meshes)mesh.dispose()
  }
 }
 sync()
 return {sync,dispose}
}
