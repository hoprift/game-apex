import {formaScenery} from '../sole-forma.js'
import * as T from 'three'
import {staticBatch} from '../scenery-lod.js'
import {course,length,extraWidth,layout,point,roadPoint,forked} from '../route.js'
import {widening,islandWidth} from '../route.js'
import {districts} from './registry.js'

function current(){
 const district=districts[course.id]
 if(!district)throw Error(course.name+' – district not loaded')
 return district
}
export const reserved=(x,z)=>current().reserve?.(x,z)??false

// Distance to every drivable corridor, including the remote edge of wide beaches.
export function footprint(){
 const samples=[]
 for(let d=0;d<length;d+=3){
  const w=extraWidth(d),island=islandWidth(d)
  samples.push([point(d,w/2).p,12+w/2+island+widening(d)])
  if(forked(d))samples.push([roadPoint(d,layout.side*4.75).p,7.5])
 }
 return (x,z,r=0)=>!samples.some(([p,m])=>(x-p.x)**2+(z-p.z)**2<(m+r)**2)
}
export function buildDistrict(scene,props,heightAt){
 const district=current()
 const batches=new Map(),tmp=new T.Object3D()
 const shapes={
  box:()=>new T.BoxGeometry(),roof:()=>new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(Math.PI/4),
  cone:()=>new T.ConeGeometry(.5,1,8),cylinder:()=>new T.CylinderGeometry(.5,.5,1,10),
  tree:()=>new T.IcosahedronGeometry(.5)
 }
 function put(color,x,y,z,width,height,depth,yaw=0,kind='box',tiltZ=0){
  if(!shapes[kind]||!Number.isFinite(x+y+z+width+height+depth+yaw+tiltZ))throw Error(course.name+' – invalid scenery '+kind+' '+x+','+z)
  const key=[kind,Math.floor(x/145),Math.floor(z/145)].join('/')
  if(!batches.has(key))batches.set(key,{kind,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(width,height,depth)
  tmp.rotation.set(0,yaw,tiltZ,'YXZ');tmp.updateMatrix()
  batches.get(key).items.push([tmp.matrix.clone(),new T.Color(color)])
 }
 const {place,finish}=formaScenery(course.id,scene)
 const update=district.default({place,scene,props,heightAt,clear:footprint(),put})
 const material=new T.MeshLambertMaterial({flatShading:true}),geos={}
 for(const {kind,items} of batches.values()){
  const mesh=staticBatch(geos[kind]??=shapes[kind](),material,items)
  mesh.name='district/'+course.id+'/'+kind
  scene.add(mesh)
 }
 const draw=finish()
 return (clock,d,camera)=>{update?.(clock,d);draw(camera)}
}
