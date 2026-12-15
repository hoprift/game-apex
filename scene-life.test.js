import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courses,selectCourse,length} from './route.js'
import {sceneLife} from './scene-life.js'
import wildlife,{animalProp} from './districts/safari-animals.js'
import {footprint} from './districts/index.js'
import {terrainField} from './terrain.js'
import {waterLevel} from './safari-terrain.js'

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

test('Safari families use independent animated skeletons and stay outside both driving lines',()=>{
 selectCourse(courses.find(c=>c.id==='savanna'))
 const scene=new T.Scene(),{heightAt}=terrainField(),clear=footprint()
 const animate=wildlife({scene,heightAt})
 for(const name of ['elephant','giraffe','hippo','zebra','eagle','lion','flamingo']){
  const a=animalProp(name),b=animalProp(name)
  const mesh=a.children[0],other=b.children[0]
  assert.equal(mesh.geometry,other.geometry)
  assert.notEqual(mesh.skeleton,other.skeleton)
  a.userData.update(1.7)
  assert.notDeepEqual(mesh.skeleton.bones[1].rotation.toArray(),other.skeleton.bones[1].rotation.toArray())
  a.updateMatrixWorld(true)
  const p=new T.Vector3()
  for(let i=0;i<mesh.geometry.attributes.position.count;i+=13){
   mesh.getVertexPosition(i,p)
   assert.ok(Number.isFinite(p.x+p.y+p.z))
  }
 }
 const seen=new Set()
 for(const d of [188,341,713,1880,2460,3340,4145]){
  for(let t=0;t<42;t+=.5){
   animate(t,d)
   for(const g of scene.children){
    if(!g.isGroup||!g.visible)continue
    seen.add(g)
    const {x,y,z}=g.position
    if(g.name==='savanna/eagle'){
     assert.ok(y>heightAt(x,z)+3)
     continue
    }
    assert.ok(clear(x,z,3.8),g.name+' at '+d)
    if(g.name==='savanna/hippo')assert.ok(heightAt(x,z)<y&&y<waterLevel)
    else assert.ok(y>=heightAt(x,z)-.07)
   }
  }
 }
 assert.equal(seen.size,scene.children.filter(g=>g.isGroup).length)
})
