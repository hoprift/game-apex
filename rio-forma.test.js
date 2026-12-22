import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {selectCourse,point} from './route.js'
import {rio} from './rio-map.js'
import {prepareForma} from './forma-assets.js'
import {buildDistrict} from './districts/index.js'
import {loadDistrict} from './districts/registry.js'
await loadDistrict('rio')
import {terrainField} from './terrain.js'

test('Rio Forma keeps moving props live and submits each parade actor to just one LOD',async()=>{
 selectCourse(rio)
 await prepareForma('rio',async url=>new Response(readFileSync(url)))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.1,950)
 const update=buildDistrict(scene,new T.Group(),terrainField().heightAt)
 const named=name=>scene.children.filter(m=>m.name===name)
 const count=name=>named(name).reduce((n,m)=>n+m.count,0)
 const tick=(t,d)=>{
  camera.position.copy(point(d).p)
  camera.position.y+=4
  camera.lookAt(point(d+30).p)
  update(t,d,camera)
 }
 tick(0,60)
 assert.ok(count('Rio Coconut Palm')>0)
 assert.equal(count('Rio Passista'),0)
 assert.equal(named('rio/palm').length,0)
 assert.equal(named('rio/bondinho').length,2)
 assert.equal(named('rio/taxi').length,8)
 const movers=[scene.getObjectByName('Rio Match Ball').parent,...named('rio/bondinho'),...named('rio/taxi')]
 const start=movers.map(m=>m.position.clone())
 tick(.75,60)
 movers.forEach((m,i)=>assert.ok(m.position.distanceTo(start[i])>1))
 const bird=scene.getObjectByName('Rio Blue Gold Macaw')
 assert.equal(bird.morphTargetInfluences.length,4)
 assert.equal(scene.getObjectByName('Estádio do Rio'),undefined)
 tick(5,4090)
 assert.equal(count('Sol Parade Float'),4)
 assert.equal(count('Arara Parade Float'),4)
 const dancers=count('Rio Passista')+count('Rio Bateria Drummer')
 assert.ok(dancers>0)
 tick(6,4190)
 assert.equal(count('Rio Passista')+count('Rio Bateria Drummer'),dancers)
 for(const mesh of scene.children.filter(m=>m.isInstancedMesh)){
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),mesh.name)
 }
})
