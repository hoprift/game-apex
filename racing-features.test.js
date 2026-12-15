import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {courses,crests,banking,length,updateFlight,limits} from './route.js'
import {newDriver,loadCourse} from './driving.js'
import {drivingStunts,driftShow} from './stunts.js'
import {breakables} from './breakables.js'

test('all themes have breakable cargo, banked roads and speed-sensitive crest flights',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   const scene=new Group(),cargo=breakables(scene)
   assert.ok(cargo.objects.length>=12,c.id)
   const first=cargo.objects[0]
   const driver={distance:first.d,x:first.x,v:58,lift:2}
   cargo.draw(1,first.d,[driver])
   assert.equal(first.hit,null)
   driver.lift=0
   cargo.draw(2,first.d,[driver])
   assert.equal(first.hit,2)
   assert.equal(driver.v,58)
   cargo.draw(2.4,first.d)
   assert.ok(scene.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)))
   cargo.reset()
   assert.equal(first.hit,null)
   assert.ok(Array.from({length:Math.floor(length/5)},(_,i)=>banking(i*5)).some(b=>Math.abs(b)>.05),c.id)
   const [d]=crests
   const v=newDriver()
   updateFlight(v,d-1,d+1,32,1/60)
   assert.equal(v.air,false)
   updateFlight(v,d-1,d+1,70,1/60)
   assert.ok(v.air&&v.crestAir&&v.lift>0,c.id)
   for(let i=1;i<80;i++)updateFlight(v,d+i,d+i+1,70,1/60)
   assert.equal(v.air,false)
  }
 }finally{loadCourse(courses[0])}
})

test('passes pay once, start a counterattack and stack into a photo finish',()=>{
 const c=Object.assign(newDriver(),{distance:length-4,time:5,v:60})
 const bots=[-3,3].map((x,i)=>({x,d:length-3+i,speed:30,style:'hunter'}))
 const step=()=>drivingStunts(c,bots,length,1/120)
 step()
 assert.equal(c.stunt.name,'DRAUFGÄNGER')
 c.air=true;c.lift=2;c.distance+=1.2
 step()
 assert.equal(c.stunt.name,'AIR OVERTAKE')
 assert.ok(bots[0].counterUntil>c.time)
 const score=c.score
 step()
 assert.equal(c.score,score)
 c.air=false;c.distance+=1
 step()
 assert.equal(c.stunt.name,'DOPPELSCHLAG')
 c.distance=length
 step()
 assert.equal(c.stunt.name,'FOTOFINISH')
 assert.equal(c.flow,4)
})

test('wall clearance requires sustained clean driving and contacts break flow',()=>{
 const c=Object.assign(newDriver(),{distance:45,time:2,v:52,x:limits(45,0)[1]-.25})
 const step=()=>drivingStunts(c,[],length,1/60)
 for(let i=0;i<15;i++)step()
 assert.equal(c.score,0)
 step()
 assert.equal(c.stunt.name,'LACKKRATZER')
 driftShow(c)
 assert.equal(c.flow,2)
 c.contact=true;step()
 c.contact=false;driftShow(c)
 assert.equal(c.flow,1)
})
