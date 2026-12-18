import test from 'node:test'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {racingBinary} from './racing-build.js'
import {decodeRacing} from './racing-codec.js'
import {courses} from './route.js'
import {prepareForma} from './forma-assets.js'
import {lobbyFloor,frameStage} from './lobby-stage.js'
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
   const contacts=scenery.layout(camera,.45,lobbySky(id).haze)
   assert.ok(contacts.length>=5&&contacts.every(([x,y,d])=>Number.isFinite(x)&&y>.44&&y<.51&&d>0))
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
 const mine=floor.pedestal(scene),other=floor.pedestal(scene)
 const [first,second]=scene.getObjectsByProperty('name','Apex Launch Plinth')
 assert.notEqual(mine,other)
 assert.equal(first.geometry,second.geometry)
 assert.ok(Math.abs(new T.Box3().setFromObject(first).max.y)<.003)
 const deck=scene.getObjectByName('Apex Grid Apron')
 assert.equal(first.geometry.groups.length,3)
 assert.ok(first.geometry.groups.every(g=>g.count>0))
 const bounds=new T.Box3().setFromObject(deck)
 assert.ok(Math.abs(bounds.max.y-new T.Box3().setFromObject(first).min.y)<.001)
 assert.ok(bounds.min.x<=-50&&bounds.max.x>=50)
})

test('perspective foreshortens the ground and keeps both driver rows on the same plane',()=>{
 const camera=new T.PerspectiveCamera()
 for(const [w,h,unit,first,last,cols] of [[1152,720,102,422,422,1],[390,844,58,495,495,1],[800,600,30,162,334,4]]){
  const {backZ,backScale}=frameStage(camera,w,h,unit,first,last,cols)
  camera.updateMatrixWorld()
  const project=(x,z)=>new T.Vector3(x,0,z).project(camera)
  assert.ok(project(1,-3).x<project(1,3).x)
  assert.ok(Math.abs((1-project(0,0).y)*h/2-last)<.01)
  assert.ok(Math.abs((1-project(0,backZ).y)*h/2-first)<.01)
  assert.ok(Math.abs(project(1,backZ).x*w/2-backScale*unit)<.01)
 }
})
