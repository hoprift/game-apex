import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {prepareForma,formaAssets} from './forma-assets.js'
import {formaScenery} from './sole-forma.js'

test('static scenery reuses visibility only while both view and projection match',async()=>{
 await prepareForma('alpine',async url=>new Response(await readFile(url)))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,500)
 const name=Object.keys(formaAssets('alpine')).find(key=>formaAssets('alpine')[key].lods?.[0]?.position?.length)
 const props=formaScenery('alpine',scene)
 assert.ok(props.place(name,0,0,-40,0,.01,.01,.01))
 const refresh=props.finish()
 const count=()=>scene.children.reduce((sum,o)=>sum+o.count,0)
 refresh(camera)
 assert.equal(count(),1)
 const mesh=scene.children.find(o=>o.count)
 let writes=0
 const first=mesh.count
 Object.defineProperty(mesh,'count',{get(){return this.n??first},set(v){writes++;this.n=v}})
 refresh(camera)
 assert.equal(writes,0)
 camera.rotation.y=Math.PI
 refresh(camera)
 assert.equal(count(),0)
 camera.rotation.y=0
 refresh(camera)
 assert.equal(count(),1)
 camera.far=5
 camera.updateProjectionMatrix()
 refresh(camera)
 assert.equal(count(),0)
})

test('static props respond to a detail change without camera motion',async()=>{
 await prepareForma('alpine',async url=>new Response(await readFile(url)))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,500)
 const name=Object.keys(formaAssets('alpine'))[0]
 const props=formaScenery('alpine',scene)
 props.place(name,0,0,-1)
 const refresh=props.finish()
 const {center,radius}=scene.children[0].geometry.boundingSphere
 camera.position.copy(center)
 camera.position.z+=radius+.9*T.MathUtils.clamp(radius*5,32,90)-1
 refresh(camera)
 assert.equal(scene.children[0].count,1)
 camera.userData.detail=.83
 refresh(camera)
 assert.equal(scene.children[1].count,1)
})
