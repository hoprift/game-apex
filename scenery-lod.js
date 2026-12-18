import {detailCount} from '@kern/runtime'
import * as T from 'three'

// Keep large silhouettes first so distant tiles can drop detail by changing
// the instance count alone. No buffer uploads or per-instance sort at runtime.
export function staticBatch(geometry,material,items){
 const mesh=new T.InstancedMesh(geometry,material,items.length)
 const tint=new T.Color()
 const tiers=[[],[],[]]
 for(const pair of items){
  const size=pair[0].getMaxScaleOnAxis()
  tiers[size<1.2?2:size<3?1:0].push(pair)
 }
 let count=0
 for(const tier of tiers)for(const [matrix,color] of tier){
  mesh.setMatrixAt(count,matrix)
  mesh.setColorAt(count++,tint.set(color))
 }
 mesh.matrixAutoUpdate=false
 mesh.computeBoundingSphere()
 const far=tiers[0].length,mid=far+tiers[1].length
 mesh.userData.detail={far,mid,near:count}
 return mesh
}

export function sceneryDetail(scene){
 const batches=scene.children.filter(m=>m.userData.detail)
 return camera=>{
  if(!camera)return
  for(const mesh of batches){
   const {center,radius}=mesh.boundingSphere
   const distance=camera.position.distanceTo(center)-radius
   const {far,mid,near}=mesh.userData.detail
   mesh.count=detailCount(distance,camera.far,camera.userData?.detail??1,near,mid,far)
   mesh.visible=mesh.count>0&&distance<camera.far
  }
 }
}
