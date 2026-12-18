import test from 'node:test'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {racingBinary} from './racing-build.js'
import {decodeRacing} from './racing-codec.js'
import {courses} from './route.js'
import {prepareForma} from './forma-assets.js'
import {lobbyStage,lobbyFloor} from './lobby-stage.js'
import {createBackdrops} from './lobby-backdrops.js'
import {backdropModels} from './lobby-models.js'
import {lobbySky} from './panorama.js'

test('all lobby views use the packed Forma landmarks at desktop and portrait sizes',()=>{
 const file=new URL('./forma-assets.js',import.meta.url)
 let assets
 racingBinary().transform.call({
  addWatchFile(){},
  emitFile({fileName,source}){
   if(fileName.startsWith('assets/lobby-'))assets=decodeRacing(source.buffer)
  }
 },readFileSync(file,'utf8'),fileURLToPath(file).replaceAll('\\','/'))
 const scene=new T.Scene(),scenery=createBackdrops(scene)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,150)
 camera.position.set(0,10,40);camera.lookAt(0,0,0)
 const group=scene.getObjectByName('Lobby scenery')
 for(const {id} of courses){
  scenery.select(id,assets)
  assert.equal(group.children.length,5,id)
  assert.deepEqual(group.children.map(m=>m.name),backdropModels[id])
  for(const ratio of [16/9,9/16]){
   camera.right=ratio;camera.left=-ratio
   scenery.layout(camera,.45,lobbySky(id).haze)
   for(const mesh of group.children){
    assert.equal(assets[mesh.name].lods.length,1)
    assert.ok(mesh.isInstancedMesh&&mesh.count>0&&mesh.instanceMatrix.array.every(Number.isFinite),mesh.name)
    assert.ok(mesh.boundingSphere.radius>0,mesh.name)
   }
  }
 }
 scenery.select('missing',assets)
 assert.equal(group.children.length,0)
})

test('Forma podium meets the tyres, shares metal and keeps player lights independent',async()=>{
 await prepareForma('lobby',async url=>new Response(readFileSync(url)))
 const scene=new T.Scene(),floor=lobbyFloor(scene)
 const mine=lobbyStage(scene),other=lobbyStage(scene)
 const [first,second]=scene.getObjectsByProperty('name','Apex Launch Plinth')
 assert.notEqual(mine,other)
 assert.equal(first.geometry,second.geometry)
 assert.ok(Math.abs(new T.Box3().setFromObject(first).max.y)<.003)
 const deck=scene.getObjectByName('Apex Grid Apron')
 for(const mesh of [deck,first])assert.ok(mesh.geometry.groups.every(g=>g.count>0))
 floor(42,19,-2,'#ac321f',4,4,8)
 const bounds=new T.Box3().setFromObject(deck)
 assert.ok(bounds.min.x<=-20.999&&bounds.max.x>=20.999)
 assert.ok(bounds.min.z< -20&&bounds.max.z>20)
})
