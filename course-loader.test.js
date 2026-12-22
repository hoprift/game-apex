import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chunkLoader} from './course-loader.js'
import {courses} from './route.js'
import {districtIds,districts,loadDistrict} from './districts/registry.js'
import {medalTargets,loadReference,developerGhost} from './medal-targets.js'

test('every course has a district and a reference lap that load on demand',async t=>{
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
 t.after(()=>delete globalThis.document)
 const ids=courses.map(c=>c.id)
 assert.deepEqual([...districtIds].sort(),[...ids].sort())
 for(const id of ids){
  await Promise.all([loadDistrict(id),loadReference(id)])
  assert.equal(typeof districts[id].default,'function',id)
  assert.equal(developerGhost(id).time,medalTargets(id).diamond,id)
 }
})

test('chunks share a running download, stay loaded and recover from a failed request',async()=>{
 const chunk=chunkLoader()
 let calls=0
 const load=async()=>{if(++calls===1)throw Error('offline')}
 const first=chunk('course',load)
 assert.equal(chunk('course',load),first)
 await first
 assert.equal(calls,2)
 assert.equal(chunk('course',load),undefined)
})

test('a chunk that never arrives rejects instead of hanging and can be requested again',async()=>{
 const chunk=chunkLoader(20)
 let calls=0
 await assert.rejects(chunk('course',()=>{calls++;return new Promise(()=>{})}),/Timeout/)
 assert.equal(calls,3)
 await chunk('course',async()=>{})
 assert.equal(chunk('course',async()=>{}),undefined)
})

test('the menu and the race loader never import course scenery statically',async()=>{
 for(const file of ['main.js','party.js','course-loader.js','track.js','adventure.js','districts/index.js']){
  const source=await readFile(new URL(file,import.meta.url),'utf8')
  const statics=[...source.matchAll(/^import .*from '(.*)'/gm)].map(m=>m[1])
  assert.deepEqual(statics.filter(path=>/districts\/(?!index|registry)|race-world|\/track\.js|medal-ghosts|\/audio\.js/.test(path)),[],file)
 }
})
