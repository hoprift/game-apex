import * as T from 'three'
import {formaAssets} from './forma-assets.js'

const frontierModels=new Set([
 'Mesa Copper Saloon','Mesa Frontier Bank','Mesa Sunset Hotel','Mesa Sheriff Office',
 'Mesa General Store','Mesa Post House','Mesa Prairie Water Tower','Mesa Hitching Rail',
 'Mesa Painted Escarpment','Mesa Split Rock'
])

// The world builder runs synchronously after the course package settles.
function model(id,name,part){
 const levels=(part??formaAssets(id)?.[name]??formaAssets('specials')?.[name])?.lods
 if(!levels?.[0]?.position?.length)return null
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 material.userData.surface=/ (?:Palm|Grass|Cypress|Tree|Bamboo Grove|Acacia|Shrub|Vineyard Row|Street Lime)$/.test(name)?'leaves':'prop'
 // Forma mirrors the boardwalk details with a negative scale, reversing their winding.
 if(id==='dubai'&&['Cairo Bunting','Cairo Date Palm','Cairo Palm Planter','Cairo Sunrise Balloon'].includes(name))material.side=T.DoubleSide
 if(id==='mesa'&&frontierModels.has(name))material.side=T.DoubleSide
 if(id==='cairo'&&['Cairo Desert Falcon','Cairo Oasis Spring','Cairo Fishing Skiff','Cairo Sunrise Balloon','Cairo Date Palm','Cairo Papyrus','Cairo Lotus','Cairo Desert Grass','Cairo Felucca','Cairo Bunting','Cairo Palm Planter','Cairo Rug'].includes(name))material.side=T.DoubleSide
 const geometries=levels.slice(0,3).map(({position,color,index})=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  if(index?.length)g.setIndex(ArrayBuffer.isView(index)?new T.BufferAttribute(index,1):index)
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
  g.userData.nearProp=position===levels[0].position
  return g
 })
 return {geometries,material}
}

// Moving props stay in their existing local animation frames.
export const soleActor=(...args)=>formaActor('sole',...args)
export function formaActor(id,parent,name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1){
 return actor(parent,name,model(id,name),x,y,z,yaw,sx,sy,sz)
}
function actor(parent,name,asset,x,y,z,yaw=0,sx=1,sy=1,sz=1){
 if(!asset)return null
 const lod=new T.LOD()
 lod.name=name
 lod.position.set(x,y,z);lod.rotation.y=yaw;lod.scale.set(sx,sy,sz)
 // Keep train windows and sails intact when looking across the Nile.
 const distances=name==='Cairo Oasis Spring'?[0,1500,2000]:['Cairo Desert Falcon','Cairo Fishing Skiff','Cairo Metro','Cairo Felucca','Cairo Sunrise Balloon'].includes(name)?[0,240,500]:[0,55,155]
 asset.geometries.forEach((g,i)=>lod.addLevel(new T.Mesh(g,asset.material),distances[i],.08))
 parent.add(lod)
 return lod
}

// The returned joint groups rotate around recipe-space pivots, not their bounding boxes.
export function formaRig(id,parent,name,pivots){
 const asset=formaAssets(id)?.[name]
 if(!asset?.joints||Object.keys(pivots).some(k=>!asset.joints[k]))return null
 const root=new T.Group(),joints={}
 actor(root,name,model(id,name,asset),...asset.offset)
 for(const [key,pivot] of Object.entries(pivots)){
  const part=asset.joints[key],joint=joints[key]=new T.Group()
  joint.position.fromArray(pivot)
  joint.name=name+'/'+key
  root.add(joint)
  actor(joint,joint.name+'/mesh',model(id,name,part),...part.offset.map((x,i)=>x-pivot[i]))
 }
 parent.add(root)
 return {root,joints}
}

export function formaInstances(id,parent,name,count){
 const asset=model(id,name)
 if(!asset)return null
 return asset.geometries.map(g=>{
  const mesh=new T.InstancedMesh(g,asset.material,count)
  mesh.name=name;mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  return mesh
 })
}

export function updatePrefix(attribute,count){
 if(!count)return
 attribute.clearUpdateRanges()
 attribute.addUpdateRange(0,count*attribute.itemSize)
 attribute.needsUpdate=true
}

// One draw per visible model and level. Cull before uploading transforms,
// especially for the thousands of vine segments behind the camera.
export const soleScenery=scene=>formaScenery('sole',scene)
export function formaScenery(id,scene,{paint,nearRange,maxRange=Infinity}={}){
 const assets=formaAssets(id),shared=formaAssets('specials'),groups=new Map(),tmp=new T.Object3D()
 function place(name,x,y,z,yaw=0,sx=1,sy=1,sz=1,tint,tilt=0){
  if(!assets?.[name]&&!shared?.[name])return false
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,tilt,'YXZ');tmp.scale.set(sx,sy,sz);tmp.updateMatrix()
  return add(name,tmp.matrix,tint)
 }
 // Road frames are direct children of the untransformed static props root.
 function local(frame,name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1){
  if(!assets?.[name]&&!shared?.[name])return false
  frame.updateMatrix()
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix()
  return add(name,tmp.matrix.premultiply(frame.matrix))
 }
 function add(name,matrix,tint){
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push({matrix:matrix.clone(),tint:typeof tint==='number'?new T.Color(tint):tint})
  return true
 }
 const white=new T.Color(0xffffff)
 const frustum=new T.Frustum(),projection=new T.Matrix4()
 function finish(){
  if(!groups.size)return ()=>{}
  const batches=[]
  for(const [name,items] of groups){
   const meshes=formaInstances(id,scene,name,items.length)
   if(paint)for(const mesh of meshes)paint(name,mesh.geometry)
   const bounds=meshes[0].geometry.boundingSphere
   const tiles=new Map()
   for(const item of items){
    item.sphere=bounds.clone().applyMatrix4(item.matrix)
    const {x,z}=item.sphere.center
    const key=Math.floor(x/96)+','+Math.floor(z/96)
    if(!tiles.has(key))tiles.set(key,{bounds:new T.Sphere(),items:[]})
    const tile=tiles.get(key)
    tile.bounds.union(item.sphere)
    tile.items.push(item)
   }
   // The simplified strokes of the entrance sign break up from the grid.
   const near=name==='Dubai Palm Jumeirah'?400:['Mercato Entrance Lettering','Quay Two Platform Marker','Dock 07 Lift Header','Coast Ocean Drive Sign','Coast Gas Pylon','Coast Skytrain Pier'].includes(name)?135:T.MathUtils.clamp(bounds.radius*5,32,90)
   const western=id==='mesa'&&frontierModels.has(name)
   // The transforms are immutable. Repack a slot only when a different
   // instance moves into it through culling or a detail-level change.
   const cutoff=nearRange??(['Cairo Sandstone Stack','Cairo Bunting','Cairo Giza Pyramid'].includes(name)?Infinity:western||['Cairo Nubian House','Cairo Dovecote','Cairo Desert Standard','Cairo Fishing Jetty','Cairo Nile Angler','Cairo Great Sphinx','Cairo Taxi','Cairo Lotus Gate','Cairo Desert Pavilion'].includes(name)?140:near)
   for(const item of items){
    item.cutoff=cutoff
   }
   const levels=meshes.map(mesh=>({mesh,slots:[],dirty:false}))
   batches.push({tiles:[...tiles.values()],levels})
  }
  // Static placements depend only on the camera. Keep the previous packed
  // instances for repeated frames, including pauses and capped simulation.
  const view=new T.Matrix4(),lens=new T.Matrix4(),eye=new T.Vector3()
  let valid=false,lastDetail
  return camera=>{
   if(!camera)return
   camera.updateMatrixWorld()
   // Preserve the original range for landmarks and for full quality.
   const detail=T.MathUtils.clamp(camera.userData?.detail??1,.65,1)
   if(valid&&detail===lastDetail&&eye.equals(camera.position)&&view.equals(camera.matrixWorldInverse)&&lens.equals(camera.projectionMatrix))return
   lastDetail=detail
   eye.copy(camera.position)
   view.copy(camera.matrixWorldInverse)
   lens.copy(camera.projectionMatrix)
   valid=true
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const {tiles,levels} of batches){
    for(const level of levels){level.mesh.count=0;level.dirty=false}
    for(const tile of tiles){
     if(!frustum.intersectsSphere(tile.bounds))continue
     for(const {matrix,sphere,tint,cutoff} of tile.items){
      if(!frustum.intersectsSphere(sphere))continue
      const d=camera.position.distanceToSquared(sphere.center)
      if(d>maxRange*maxRange)continue
      const range=cutoff>90?cutoff:cutoff*detail
      const close=(range+sphere.radius)**2,middle=(range*2.6+sphere.radius)**2
      const level=levels[Math.min(levels.length-1,d<close?0:d<middle?1:2)]
      const mesh=level.mesh
      if(level.slots[mesh.count]===matrix){mesh.count++;continue}
      level.slots[mesh.count]=matrix
      level.dirty=true
      if(tint||mesh.instanceColor)mesh.setColorAt(mesh.count,tint??white)
      mesh.setMatrixAt(mesh.count++,matrix)
     }
    }
    for(const {mesh:m,slots,dirty} of levels){
     slots.length=m.count
     m.visible=m.count>0
     if(!dirty)continue
     updatePrefix(m.instanceMatrix,m.count)
     if(m.instanceColor)updatePrefix(m.instanceColor,m.count)
    }
   }
  }
 }
 return {place,local,finish}
}
