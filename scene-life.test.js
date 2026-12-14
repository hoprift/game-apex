import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courses,selectCourse,length} from './route.js'
import {sceneLife} from './scene-life.js'

function setup(course){
 selectCourse(course)
 const scene=new T.Group(),update=sceneLife(scene,()=>{
  const mock=new T.Group()
  mock.userData={customize(){},animate(){}}
  return mock
 })
 const batches=scene.children.filter(m=>m.isInstancedMesh)
 return {update,batches}
}
test('all circuits animate their scenery in bounded batches across the lap seam',()=>{
 for(const course of courses){
  const {update,batches}=setup(course)
  assert.ok(batches.length>0&&batches.length<=4)
  let changed=false
  for(let d=-24;d<=length+30;d+=43){
   update(d/60,d,2)
   for(const mesh of batches){
    assert.ok(mesh.count<=mesh.instanceMatrix.count)
    const current=mesh.instanceMatrix.array.subarray(0,mesh.count*16)
    assert.ok(current.every(Number.isFinite),course.id)
    if(mesh.count)changed=true
   }
  }
  assert.ok(changed,course.id)
 }
})
test('the ash column appears only on the final lap, including single-lap races',()=>{
 const {update,batches}=setup(courses.find(c=>c.id==='lava'))
 function count(lap,laps){
  update(9,lap*length+480,laps)
  return batches.reduce((n,m)=>n+m.count,0)
 }
 assert.equal(count(0,3),count(1,3))
 assert.ok(count(2,3)>count(1,3))
 assert.equal(count(0,1),count(2,3))
})
