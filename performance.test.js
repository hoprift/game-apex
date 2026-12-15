import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roadTiles} from './road-geometry.js'
import {queuePose,moveRemote} from './remote-motion.js'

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
