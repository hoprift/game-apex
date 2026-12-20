import {readFileSync} from 'node:fs'

import {lighting,raceEnvironment} from './race-environment.js'
import {courses as tracks} from './route.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'

test('all circuits resolve a pinned Forma lighting pack',()=>{
 const config=JSON.parse(readFileSync(new URL('./forma.config.json',import.meta.url)))
 assert.deepEqual(Object.keys(lighting).sort(),tracks.map(t=>t.id).sort())
 const used=new Set(Object.values(lighting).map(p=>JSON.stringify(p.environment.style)))
 for(const map of config.maps.filter(m=>!m.id.startsWith("props-"))){
  const world=JSON.parse(readFileSync(new URL('./'+map.pack+'/world.json',import.meta.url)))
  assert.equal(world.id,map.world.id)
  assert.equal(world.revision,map.world.revision)
  assert.ok(used.delete(JSON.stringify(world.environment.style)))
 }
 assert.equal(used.size,0)
})

test('quality changes update live uniforms without stacking terrain or prop hooks',()=>{
 const env=raceEnvironment(new T.DirectionalLight(),new T.HemisphereLight())
 const scene=new T.Group()
 for(const surface of ['leaves','land','prop','sea']){
  const m=new T.MeshLambertMaterial()
  m.userData.surface=surface
  scene.add(new T.Mesh(new T.BufferGeometry(),m))
 }
 const low=env.apply('coast2','low',scene)
 const hooks=scene.children.map(m=>m.material.onBeforeCompile)
 assert.equal(low.caustics,0)
 const shader={...T.ShaderLib.lambert,uniforms:{}}
 hooks[0].call(scene.children[0].material,shader)
 const wind=shader.uniforms.kernBreeze.value
 const old=wind.y
 const ultra=env.apply('coast2','ultra',scene)
 assert.ok(ultra.ao>0&&wind.y>old)
 env.tick(3)
 assert.ok(wind.x>0)
 for(const [i,m] of scene.children.entries())assert.equal(m.material.onBeforeCompile,hooks[i])
 assert.equal(shader.fragmentShader.split('vec3 kernGrade(').length,2)
})

