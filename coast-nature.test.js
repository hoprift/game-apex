import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courses,selectCourse} from './route.js'
import {terrainField} from './terrain.js'
import {footprint} from './districts/index.js'
import coastNature from './districts/coast-nature.js'
import {readFileSync} from 'node:fs'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Coast dolphin leaps and jet ski wakes stay in the bays',async()=>{
 selectCourse(courses.find(c=>c.id==='coast2'))
 await prepareForma('coast2',async url=>new Response(readFileSync(url)))
 const {heightAt}=terrainField(),clear=footprint(),scene=new T.Scene()
 const plants=new Set()
 const update=coastNature({scene,heightAt,clear,place:(name,x,y,z)=>{
  assert.ok(clear(x,z)&&formaAssets('coast2')[name])
  plants.add(name)
 }})
 assert.equal(plants.size,3)
 assert.equal(scene.getObjectsByProperty('name','Coast Jet Rider').length,2)
 const spray=scene.getObjectByName('Coast Sea Spray')
 const p=new T.Vector3(),seen=new Set(),submerged=new Set()
 for(const d of [260,2120]){
  for(let i=0;i<420;i++){
   update(i/20,d)
   scene.updateMatrixWorld()
   assert.ok(spray.count<=spray.instanceMatrix.count)
   if(d===2120)assert.ok(spray.count>=84)
   scene.traverse(model=>{
    if(model.name!=='Coast Dolphin'&&model.name!=='Coast Jet Ski Racer')return
    const o=model.isLOD?model.parent:model
    if(!o.parent.visible)return
    o.getWorldPosition(p)
    if(!o.visible){
     if(p.y< -4)submerged.add(o)
     return
    }
    assert.ok(heightAt(p.x,p.z)< -2.05)
    if(p.y>1||o.name==='Coast Jet Ski Racer')seen.add(o)
   })
  }
 }
 assert.equal(seen.size,8)
 assert.equal(submerged.size,6)
 update(15,1200)
 assert.equal(spray.visible,false)
})
