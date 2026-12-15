import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courses,selectCourse,point,length} from './route.js'
import {footprint} from './districts/index.js'
import transit from './districts/coast-transit.js'
import festival from './districts/coast-party.js'
import buildings from './districts/coast-buildings.js'
import {readFileSync} from 'node:fs'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Coastal additions leave the road clear and animate at the waterfront',async()=>{
 selectCourse(courses.find(c=>c.id==='coast2'))
 await prepareForma('coast2',async url=>new Response(readFileSync(url)))
 const scene=new T.Scene(),clear=footprint()
 const samples=Array.from({length:Math.ceil(length)},(_,i)=>point(i).p)
 const placed=new Map()
 function place(name,x,y,z,yaw=0,sx=1,sy=1,sz=1){
  const asset=formaAssets('coast2')[name]
  assert.equal(asset.lods.length,3,name)
  placed.set(name,(placed.get(name)??0)+1)
  const vertices=asset.lods[0].position
  const c=Math.cos(yaw),s=Math.sin(yaw)
  assert.ok([x,y,z,sx,sy,sz,yaw].every(Number.isFinite))
  for(const p of samples){
   const dx=x-p.x,dz=z-p.z
   if(dx*dx+dz*dz>65*65)continue
   for(let i=0;i<vertices.length;i+=3){
    const height=y+sy*vertices[i+1]-p.y
    if(height<0||height>4)continue
    const u=c*dx-s*dz+sx*vertices[i],v=s*dx+c*dz+sz*vertices[i+2]
    assert.ok(u*u+v*v>144,name)
   }
  }
 }
 const ctx={scene,clear,place}
 buildings(ctx)
 const party=festival(ctx),traffic=transit(ctx)
 const train=scene.getObjectsByProperty('name','Coast Skytrain')
 assert.equal(train.length,5)
 const stage=scene.getObjectByName('Coast Block Party')
 assert.equal(placed.get('Coast Fuel Pump'),6)
 assert.equal(placed.get('Coast Festival Lights'),3)
 const cars=[]
 stage.traverse(o=>{if(o.name.endsWith('/body'))cars.push(o)})
 assert.equal(cars.length,6)
 const banner=scene.getObjectByName('Coast Flight Banner').levels[0].object
 const arms=stage.getObjectByName('Coast Dancer Berry/left/mesh')
 party(0,2150);traffic(10)
 const z=banner.geometry.attributes.position.getZ(0),start=train[0].position.clone()
 const before=arms.instanceMatrix.array.slice()
 party(.35,2150);traffic(10.35)
 assert.ok(stage.visible&&cars[0].rotation.x<0)
 assert.notEqual(banner.geometry.attributes.position.getZ(0),z)
 assert.notDeepEqual(before,arms.instanceMatrix.array)
 assert.ok(train[0].position.distanceTo(start)>6)
 party(12,500)
 assert.equal(stage.visible,false)
})
