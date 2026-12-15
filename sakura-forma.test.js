import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {courses,selectCourse} from './route.js'
import {terrainField} from './terrain.js'
import {footprint} from './districts/index.js'
import sakura from './districts/sakura.js'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Sakura Hills preserves koi paths and replaces complete structures only once',async()=>{
 selectCourse(courses.find(c=>c.id==='sakura'))
 const {heightAt}=terrainField(),clear=footprint()
 function build(missing){
  const scene=new T.Scene(),models={},parts=[]
  const update=sakura({scene,heightAt,clear,put:(...args)=>parts.push(args),
   place(name,...args){
    if(name===missing||!formaAssets('sakura')?.[name])return false
    assert.ok(args.every(Number.isFinite),name)
    models[name]=(models[name]??0)+1
    return true
   }})
  return {models,parts,update,scene}
 }
 const original=build(),school=original.scene.children[0]
 assert.equal(school.count,18)
 assert.equal(original.parts.length,4417)
 await prepareForma('sakura',async url=>new Response(readFileSync(url)))
 const {models,parts,update,scene}=build()
 assert.deepEqual(models,{
  'Sakura Merchant Hall':127,'Sakura Five Tier Pagoda':1,
  'Sakura Shrine Window':280,'Sakura Lattice Screen':280,'Sakura Pagoda Eaves':140,
  'Sakura Spring Basin':9,'Sakura Tea Pavilion':3,'Sakura Pavilion Lantern':3,'Sakura Tea Bench':3
 })
 assert.equal(parts.length,198+140*2+3)
 const partial=build('Sakura Spring Basin')
 assert.equal(partial.models['Sakura Pond Rock'],18)
 assert.equal(partial.models['Sakura Water Lily'],18)
 assert.equal(partial.parts.length,parts.length+27)
 assert.equal(build('Sakura Pagoda Eaves').parts.length,parts.length+350)
 assert.equal(scene.children.length,18)
 for(const t of [0,2.7,21]){
  original.update(t)
  update(t)
  for(const [i,actor] of scene.children.entries()){
   assert.equal(actor.name,'Sakura Pond Koi')
   assert.equal(actor.levels.length,3)
   const matrix=new T.Matrix4()
   school.getMatrixAt(i,matrix)
   const center=new T.Vector3().setFromMatrixPosition(matrix)
   assert.ok(center.distanceTo(actor.position.clone().setY(actor.position.y+.14))<.0001)
   const forward=new T.Vector3().setFromMatrixColumn(matrix,2).normalize()
   assert.ok(forward.distanceTo(actor.getWorldDirection(new T.Vector3()))<.0001)
  }
 }
})
