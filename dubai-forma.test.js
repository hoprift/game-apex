import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {courses,selectCourse} from './route.js'
import {terrainField} from './terrain.js'
import {footprint} from './districts/index.js'
import dubai from './districts/dubai.js'
import {prepareForma,formaAssets} from './forma-assets.js'

test('Dubai replaces scenery locally and preserves the creek ferry path',async()=>{
 selectCourse(courses.find(c=>c.id==='dubai'))
 const clear=footprint(),{heightAt}=terrainField()
 function build(missing){
  const scene=new T.Scene(),models=new Map(),parts=[]
  const update=dubai({scene,clear,heightAt,put:(...args)=>parts.push(args),
   place(name,x,y,z,yaw=0,sx=1,sy=1,sz=1){
    if(name===missing||!formaAssets('dubai')?.[name])return false
    assert.ok([x,y,z,yaw,sx,sy,sz].every(Number.isFinite),name)
    models.set(name,(models.get(name)??0)+1)
    return true
   }})
  return {scene,models,parts,update,ferry:scene.children[0]}
 }
 const original=build()
 assert.equal(original.parts.length,2581)
 assert.equal(original.ferry.children.length,10)
 await prepareForma('dubai',async url=>new Response(readFileSync(url)))
 const current=build()
 const legacy={
  'Creek Courtyard Villa':56,'Dubai Office Crown':119,'Creek Island Platform':6,
  'Dubai Boulevard Shade':20,'Dubai Arrivals Concourse':12,'Dubai Boarding Bridge':4,
  'Dubai Runway Bent':17,'Dune Souk Canvas Roof':13,'Dune Souk Spice Counter':13
 }
 const additions={
  'Dubai Palm Jumeirah':1,'Dubai Frame':1,'Dubai Museum of the Future':1,
  'Cairo Visitors':154,'Cairo Lantern':58,'Cairo Vendor':41,'Cairo Clay Jars':15,
  'Cairo Spectator':38,'Cairo Bunting':5,'Coast Festival Deck':6,
  'Sky Lobby Approach Deck':20,'Dubai Passenger Jet':1,'Cairo Dromedary':9,
  'Rio Juice Kiosk':12,'Rio Flower Bed':24
 }
 for(const [name,count] of Object.entries({...legacy,...additions}))
  assert.equal(current.models.get(name),count,name)
 assert.equal(current.parts.length,175+1+6+12+13)
 let restored=0
 for(const name of Object.keys({...legacy,...additions})){
  const partial=build(name)
  assert.ok(!partial.models.has(name),name)
  // New scenery disappears cleanly when its Forma model is unavailable.
  if(name in additions){
   assert.equal(partial.parts.length,current.parts.length)
   if(name==='Sky Lobby Approach Deck')assert.ok(!partial.models.has('Dubai Passenger Jet'))
   continue
  }
  assert.equal(partial.models.size,current.models.size-1)
  assert.ok(partial.parts.length>current.parts.length)
  restored+=partial.parts.length-current.parts.length
 }
 assert.equal(restored+current.parts.length,original.parts.length)
 for(const [name,count] of Object.entries({'Coast Party Yacht':2,'Coast Twin Motorboat':2,
  'Coast Day Sailer':4,'Clara Regatta Buoy':5,'Harbour Gull':10,'Cairo Spectator':43,
  'Cairo Sunrise Balloon':3,'Rio Bus Passenger':14,'Sole Scooter Courier':2,
  'Coast Water Jet':19,'Cairo Pigeon':9,'Messe Cheering Visitor':29})){
  const actors=current.scene.getObjectsByProperty('name',name)
  assert.equal(actors.length,count,name)
  current.update(0)
  const before=actors.map(a=>a.matrix.clone().compose(a.position,a.quaternion,a.scale))
  current.update(1)
  actors.forEach((a,i)=>{
   a.updateMatrix()
   assert.ok(!a.matrix.equals(before[i]),name)
   assert.ok(a.matrix.elements.every(Number.isFinite),name)
  })
 }
 assert.equal(current.ferry.children.length,1)
 const [boat]=current.ferry.children
 assert.equal(boat.name,'Dubai Creek Ferry')
 assert.equal(boat.levels.length,3)
 boat.updateMatrixWorld()
 const bounds=new T.Box3().setFromObject(boat.levels[0].object)
 assert.ok(bounds.getSize(new T.Vector3()).distanceTo(new T.Vector3(12,4,4.5))<.01)
 for(const time of [0,4,12,24,32]){
  original.update(time)
  current.update(time)
  assert.deepEqual(current.ferry.position,original.ferry.position)
  assert.ok(current.ferry.quaternion.equals(original.ferry.quaternion))
 }
})
