import * as T from 'three'
import {length,courses,point} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {loadDistrict} from './districts/registry.js'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {world}=await import('./track.js')


import {chase} from './effects.js'
import assert from 'node:assert/strict'
for(const c of [...courses,courses[0]]){
 loadCourse(c)
 await loadDistrict(c.id)
 const scene=new T.Group(),driver=newDriver(),camera=new T.PerspectiveCamera()
 const update=world(scene)
 for(let d=0;d<length*2;d+=6){
  Object.assign(driver,{distance:d,time:d/60,v:60,x:d<length?-4.75:4.75})
  if(d<length)chase(camera,driver,.1)
  else{
   camera.position.copy(point(d-65,38).p)
   camera.position.y+=108
   camera.lookAt(point(d+25).p)
  }
  update(.1,d/60,d,camera,driver,1)
  assert.ok(Number.isFinite(camera.position.length()+camera.quaternion.length()),c.id)
  if(d%120===0){
   scene.updateMatrixWorld(true)
   scene.traverse(o=>{
    if(!o.matrixWorld.elements.every(Number.isFinite)||o.isInstancedMesh&&!o.instanceMatrix.array.every(Number.isFinite))
     throw Error(c.id+' '+d+' '+o.name)
   })
  }
 }
 console.log(c.id,'OK')
}
