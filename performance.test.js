import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {inlineModule} from './inline-forma.js'
import {prepareForma} from './forma-assets.js'
import {readFile} from 'node:fs/promises'
import {soleScenery} from './sole-forma.js'
import {roadTiles} from './road-geometry.js'
import {queueRacePose as queuePose,moveRemoteRace as moveRemote} from '@kern/runtime'

test('road tiles preserve every indexed triangle, texture coordinate and gap',()=>{
 const scene=new T.Scene(),road=roadTiles(scene)
 for(const width of [2,6]){
  const positions=[],faces=[],attributes=[]
  for(let row=0;row<405;row++)for(let col=0;col<width;col++){
   const k=row*width+col
   positions.push(col,0,row)
   if(width===2)attributes.push(col,row/8)
   else attributes.push(.25,.5,.75)
   if(row&&col&&row!==190&&row!==385){
    if(width===2)faces.push(k-3,k-2,k-1,k-1,k-2,k)
    else faces.push(k-width-1,k-width,k,k-width-1,k,k-1)
   }
  }
  road.add(width,positions,faces,attributes,width===2?new T.Texture():null)
  road.finish()
  const restored=[]
  for(const {geometry:g} of scene.children){
   const {position,uv,color}=g.attributes
   assert.ok(g.boundingSphere.radius<100)
   for(const i of g.index.array){
    const row=position.getZ(i),col=position.getX(i)
    restored.push(row*width+col)
    if(uv)assert.deepEqual([uv.getX(i),uv.getY(i)],[col,row/8])
    else assert.deepEqual([color.getX(i),color.getY(i),color.getZ(i)],[.25,.5,.75])
   }
  }
  assert.deepEqual(restored,faces)
  scene.clear()
 }
})

const remote=()=>({d:0,x:0,lift:0,yaw:0})
const pose=ms=>[ms*.06,ms*.001,60,0,0,0,ms*.001,0,0,0]

test('remote travel at constant speed stays steady with uneven delivery and missed packets',()=>{
 const car=remote()
 const arrivals=[[0,20],[50,95],[100,110],[200,270],[250,275],[300,320]]
 for(let now=20;now<=450;now+=5){
  while(arrivals.length&&arrivals[0][1]<=now){
   const [stamp,received]=arrivals.shift()
   queuePose(car,pose(stamp),stamp,received)
  }
  moveRemote(car,now,1,1000,now/1000)
  if(now>=50)assert.ok(Math.abs(car.d-(now-50)*.06)<1e-6)
  if(now===125)assert.ok(Math.abs(car.steer-.075)<1e-6)
 }
 moveRemote(car,5000,1,1000,5)
 assert.equal(car.d,25.8)
})

test('old servers use receipt time and prediction stops at the finish',()=>{
 const car=remote()
 queuePose(car,pose(1000),null,1500)
 moveRemote(car,1550,1,65,1)
 assert.equal(car.d,60)
 moveRemote(car,2000,1,65,2)
 assert.equal(car.d,65)
})

test('Monte Sole culls tiles and draws each visible prop at exactly one detail level',async()=>{
 await prepareForma('sole',async url=>new Response(await readFile(url)))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,440)
 const {place,finish}=soleScenery(scene)
 assert.equal(place('missing prop',0,0,-10),false)
 for(const z of [-10,-65,-180,30,-520])assert.ok(place('Sole Piazza Lamp',0,0,z))
 const update=finish()
 const counts=()=>scene.children.map(m=>m.count)
 update(camera)
 assert.deepEqual(counts(),[1,1,1])
 camera.rotation.y=Math.PI
 update(camera)
 assert.deepEqual(counts(),[1,0,0])
 camera.position.x=500
 update(camera)
 assert.deepEqual(counts(),[0,0,0])
 assert.ok(scene.children.every(m=>!m.visible))
})

test('static Forma transforms and colors update only when visible slots change',async()=>{
 await prepareForma('sole',async url=>new Response(await readFile(url)))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,440)
 const {place,finish}=soleScenery(scene)
 place('Sole Piazza Lamp',0,0,-10,0,1,1,1,0xff0000)
 place('Sole Piazza Lamp',0,0,10,0,1,1,1,0x0000ff)
 const update=finish()
 const mesh=scene.children[0]
 update(camera)
 assert.equal(mesh.count,1)
 assert.equal(mesh.instanceMatrix.array[14],-10)
 assert.deepEqual([...mesh.instanceColor.array.slice(0,3)],[1,0,0])
 const versions=()=>[mesh.instanceMatrix.version,mesh.instanceColor.version]
 const first=versions()
 camera.position.z=.2
 update(camera)
 assert.deepEqual(versions(),first)
 camera.rotation.y=Math.PI
 update(camera)
 assert.deepEqual(versions(),first.map(v=>v+1))
 assert.equal(mesh.instanceMatrix.array[14],10)
 assert.deepEqual([...mesh.instanceColor.array.slice(0,3)],[0,0,1])
 assert.equal(mesh.instanceColor.updateRanges[0].count,3)
 camera.position.x=100
 update(camera)
 assert.equal(mesh.count,0)
 camera.position.x=0
 update(camera)
 assert.deepEqual(versions(),first.map(v=>v+2))
})

test('Forma only requests migrated courses, shares pending downloads and retries after failure',async t=>{
 const loader=await import('./forma-assets.js?cache-test')
 let calls=0
 const request=async url=>{
  calls++
  assert.ok(url.pathname.endsWith('/sole.json'))
  if(calls===1)return new Response('',{status:503})
  return new Response(await readFile(url))
 }
 const warn=t.mock.method(console,'warn',()=>{})
 assert.equal(loader.prepareForma('unknown',request),undefined)
 assert.equal(calls,0)
 const first=loader.prepareForma('sole',request)
 assert.equal(loader.prepareForma('sole',request),first)
 await first
 assert.equal(warn.mock.callCount(),1)
 assert.equal(loader.formaAssets('sole'),undefined)
 await loader.prepareForma('sole',request)
 assert.ok(loader.formaAssets('sole')['Sole Piazza Lamp'])
 await loader.prepareForma('sole',request)
 assert.equal(calls,2)
})

test('standalone stores Forma JSON once as inert text outside the module',()=>{
 const path='/assets/sole-12345678.json'
 const quotes=['"',"'","`"]
 const js=quotes.map(q=>'new URL('+q+path+q+',import.meta.url)').join(';')
 const data={name:'</script> & <'}
 const html=inlineModule(js,file=>{
  assert.equal(file,path.slice(1))
  return JSON.stringify(data)
 })
 const [blocks,module]=html.split('<script type="module">')
 assert.equal(blocks.match(/<script/g).length,1)
 assert.deepEqual(JSON.parse(blocks.slice(blocks.indexOf('>')+1,blocks.indexOf('</script>'))),data)
 assert.equal(module.match(/#forma-sole-12345678.json/g).length,3)
 assert.ok(!module.includes('/assets/')&&!module.includes('name'))
})
