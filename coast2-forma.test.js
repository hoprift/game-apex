import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {courses,selectCourse} from './route.js'
import {terrainField} from './terrain.js'
import {footprint} from './districts/index.js'
import coast from './districts/coast2.js'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Neon Coast replaces each prop locally and preserves fountain timing',async()=>{
 selectCourse(courses.find(c=>c.id==='coast2'))
 const {heightAt}=terrainField(),clear=footprint()
 function build(missing){
  const scene=new T.Scene(),models=new Map(),parts=[]
  const update=coast({scene,heightAt,clear,put:(...args)=>parts.push(args),
   place(name,...args){
    if(name===missing||!formaAssets('coast2')?.[name])return false
    assert.ok(args.slice(0,7).every(Number.isFinite),name)
    models.set(name,(models.get(name)??0)+1)
    return true
   }})
  return {scene,models,parts,update}
 }
 const original=build(),fountain=original.scene.children[0]
 assert.equal(fountain.count,20)
 original.update(0,0)
 assert.equal(fountain.visible,false)
 await prepareForma('coast2',async url=>new Response(readFileSync(url)))
 const {models,parts,scene,update}=build()
 assert.deepEqual(Object.fromEntries(models),{
  'Coast Mint Apartment Block':102,'Coast Pearl Rotunda':25,
  'Coast Club Gallery':1,'Coast Cabana':7,'Coast Lap Pool':5,
  'Coast Pool Lounger':20,'Coast Promenade Parasol':20,
  'Coast Terrace Hotel':11,'Coast Hotel Porte Cochere':1,
  'Coast Service Shelter':22,'Coast Club Locker':22
 })
 // Four club slabs, two strips per connecting basin, five decks and 22 plinths.
 assert.equal(parts.length,4+39*2+5+22)
 assert.equal(build('Coast Pool Lounger').parts.length,parts.length+40)
 assert.equal(scene.children.length,fountain.count)
 const matrix=new T.Matrix4(),tip=new T.Vector3()
 for(const time of [0,.5,2]){
  original.update(time,935)
  update(time,935)
  scene.children.forEach((jet,i)=>{
   assert.equal(jet.name,'Coast Water Jet')
   fountain.getMatrixAt(i,matrix)
   tip.set(0,.5,0).applyMatrix4(matrix)
   assert.ok(Math.hypot(jet.position.x-tip.x,jet.position.z-tip.z)<.001)
   assert.equal(jet.levels.length,3)
   for(const {object} of jet.levels){
    const g=object.geometry,target=g.morphAttributes.position[0]
    let top=0
    for(let j=0;j<target.count;j++){
     const y=g.attributes.position.getY(j)
     if(y===target.getY(j))continue // Basin and side arcs stay fixed.
     assert.equal(y,.75)
     top=Math.max(top,T.MathUtils.lerp(y,target.getY(j),object.morphTargetInfluences[0]))
    }
    assert.ok(Math.abs(jet.position.y+top-tip.y)<.001)
   }
  })
 }
 update(1,1290)
 for(const jet of scene.children)for(const {object} of jet.levels)assert.equal(object.morphTargetInfluences[0],0)
})
