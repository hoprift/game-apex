import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Half width at the waist, front lip height, hood crown, rear shoulder, arch radius.
const profiles={
 coupe:    [1.12,.73,.92,1.02,.405],
 muscle:   [1.17,.87,.96,1.01,.415],
 rally:    [1.13,.77,.94,.98,.44],
 roadster: [1.08,.69,.91,.96,.41],
 pickup:   [1.16,.94,1.01,1.06,.475],
 hyper:    [1.09,.62,.91,1.04,.415],
 safari:   [1.16,.95,.99,1.01,.475],
 surf:     [1.15,.94,.95,.96,.415]
}
export const axles=[-1.4,1.46]

export function bodyShell(parent,type,paint,trim,kit,edge){
 const [waist,tip,hood,tail,r]=profiles[type]
 const ratio=parent.scale.y/parent.scale.z
 const span=r*ratio+.025
 const tall=r>.45,base=tall?.25:.16
 const vertices=[],arches=[],flares=[]
 const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d)
 const sections=[[-2.16,base,1.07,tip,tip]]
 for(const z of axles){
  const front=z<0
  const crown=front?hood:tail
  const w=tall?1.26:1.225
  sections.push([z-span,base,w-.045,crown,crown])
  for(let i=0;i<=16;i++){
   const a=Math.PI*i/16
   const y=r+r*Math.sin(a)
   sections.push([z-r*ratio*Math.cos(a),y,w,crown,Math.max(crown,y+.095)])
  }
  sections.push([z+span,base,w-.045,crown,crown])
  if(front)sections.push([-.72,base,waist,.935,.935],[.77,base,waist,.94,.94])
 }
 sections.push([2.115,base,1.075,.88,.88])
 function ring([z,y,w,h,peak]){
  const side=s=>[[s*.84,base,z],[s*.84,y,z],[s*(w-.035),y,z],
   [s*w,y+(peak-y)*.34,z],[s*(w-.025),peak-.055,z],[s*(w-.145),peak,z],[s*.76,h,z]]
  return [...side(-1),...side(1).reverse()]
 }
 let prev
 for(const section of sections){
  const row=ring(section)
  if(prev){
   for(let j=0;j<row.length;j++){
    const k=(j+1)%row.length
    quad(vertices,prev[j],row[j],row[k],prev[k])
   }
  }else{
   for(let j=1;j<6;j++)quad(vertices,row[j],row[j+1],row[12-j],row[13-j])
  }
  prev=row
 }
 for(let j=1;j<6;j++)quad(vertices,prev[j],prev[13-j],prev[12-j],prev[j+1])
 for(const z of axles)for(const s of [-1,1]){
  let last
  for(let i=-1;i<=17;i++){
   const a=Math.PI*T.MathUtils.clamp(i,0,16)/16
   const point=(x,d)=>[s*x,i<0||i>16?base:r+d*Math.sin(a),z-d*ratio*Math.cos(a)]
   const row=[point(1.18,r),point(1.248,r),point(1.247,r+.035),point(1.195,r+.068),
    point(1.318,r),point(1.315,r+.044),point(1.18,r+.1)]
   if(last)for(const [out,ids] of [[arches,[0,1,2,3]],[flares,[1,4,5,6]]]){
    for(let j=1;j<ids.length;j++){
     const a=ids[j-1],b=ids[j]
     quad(out,last[a],row[a],row[b],last[b])
    }
   }
   last=row
  }
 }
 for(const [group,data,material] of [[parent,vertices,paint],[parent,arches,trim],[kit,flares,edge]]){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
  geo.computeVertexNormals()
  group.add(new T.Mesh(geo,material))
 }
 return {ratio,span,radius:r-.018,waist,tip,hood,tail}
}

// Batch rigid details within each independently switchable group.
export function batchParts(group){
 const batches=new Map()
 for(const mesh of group.children){
  if(!mesh.isMesh||mesh.material.transparent||mesh.material.map)continue
  const mat=mesh.material
  const key=mat.isMeshBasicMaterial&&!mat.userData.custom?mat.color.getHex():mat
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(mesh)
 }
 for(const parts of batches.values()){
  if(parts.length<2)continue
  const geometries=parts.map(mesh=>{
   mesh.updateMatrix()
   const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
   geo.deleteAttribute('uv')
   return geo.applyMatrix4(mesh.matrix)
  })
  group.remove(...parts)
  group.add(new T.Mesh(mergeGeometries(geometries),parts[0].material))
 }
}
