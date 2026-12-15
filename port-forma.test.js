import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {courses,selectCourse} from './route.js'
import {terrainField} from './terrain.js'
import {footprint} from './districts/index.js'
import port from './districts/port.js'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Midnight Port replaces scenery locally and preserves the pilot launch path',async()=>{
 selectCourse(courses.find(c=>c.id==='port'))
 const {heightAt}=terrainField(),clear=footprint()
 function build(missing){
  const scene=new T.Scene(),models={},parts=[]
  const update=port({scene,heightAt,clear,put:(...args)=>parts.push(args),
   place(name,...args){
    if(name===missing||!formaAssets('port')?.[name])return false
    assert.ok(args.slice(0,7).every(Number.isFinite),name)
    models[name]=(models[name]??0)+1
    return true
   }})
  return {models,parts,update,launch:scene.children[0]}
 }
 const original=build()
 assert.equal(original.parts.length,695)
 assert.equal(original.launch.children.length,4)
 await prepareForma('port',async url=>new Response(readFileSync(url)))
 const {models,parts,update,launch}=build()
 assert.deepEqual(models,{
  'Dock Customs Bay':13,'Dock Crane Pier':18,'Port Inspection Arm':9,
  'Quay Rubber Fender':142,'Dock Rail Terminal':4,'Dock Cold Store':3,
  'Dock Yard Freight Block':48,'Dock Transfer Crane':3,'Dock Tank Farm':6,
  'Dock Pipe Trestle':6
 })
 assert.equal(parts.length,104)
 assert.equal(build('Dock Pipe Trestle').parts.length,parts.length+4)
 assert.equal(build('Dock Transfer Crane').parts.length,parts.length+3*(8-4))
 assert.equal(build('Port Inspection Arm').parts.length,parts.length+9*5)
 assert.equal(launch.children.length,1)
 const boat=launch.children[0]
 assert.equal(boat.name,'Port Pilot Launch')
 assert.equal(boat.levels.length,3)
 for(const t of [0,7,23,36]){
  original.update(t)
  update(t)
  assert.deepEqual(launch.position,original.launch.position)
  assert.ok(launch.quaternion.equals(original.launch.quaternion))
  const bow=boat.getWorldDirection(new T.Vector3())
  const tangent=new T.Vector3(-103*Math.sin(t*.13),0,41*Math.cos(t*.13)).normalize()
  assert.ok(bow.dot(tangent)>.999)
 }
})
