import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {broadcast,photoAt} from './broadcast.js'
import {courses,crests,banking,length,updateFlight,limits} from './route.js'
import {newDriver,loadCourse} from './driving.js'
import {createPilot} from './race-controller.js'
import {offlineField} from './stunts.js'
import {breakables} from './breakables.js'

test('finish photo holds the interpolated crossing while the camera orbits',()=>{
 const film=broadcast(),car={distance:length-50,x:0,driftPoints:130,angle:25}
 film.record(car,[],3)
 car.distance=length-1
 film.record(car,[],3.98)
 car.distance=length+1
 film.record(car,[],4.02,true)
 film.finish({...car,lastLap:4})
 const cam=new PerspectiveCamera(),mesh=new Group()
 const replay=time=>film.replay(cam,time,[mesh],(m,d)=>m.position.set(0,0,d-length))
 assert.ok(replay(0).distance<length)
 assert.equal(replay(photoAt).distance,length)
 const photo=cam.position.clone()
 const frozen=replay(photoAt)
 assert.deepEqual(replay(photoAt+1),frozen)
 assert.ok(cam.position.distanceTo(photo)>2)
 assert.ok(cam.position.z<photo.z)
 assert.equal(car.distance,length+1)
})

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
 const step=()=>offlineField(c,bots,length)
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
 const step=()=>offlineField(c,[],length)
 for(let i=0;i<31;i++)step()
 assert.equal(c.score,0)
 step()
 assert.equal(c.stunt.name,'LACKKRATZER')
 assert.ok(c.flowUntil>c.time)
 c.contact=true;step()
 assert.ok(c.flowUntil<=c.time)
})

test('Kern advances at 120 Hz across display rates and interpolation preserves simulation state',()=>{
 for(const hz of [30,60,144]){
  const pilot=createPilot(),car=newDriver()
  pilot.reset(car,{track:'alpine'})
  for(let i=0;i<hz;i++){
   pilot.frame(car,1/hz,dt=>{
    pilot.begin(car)
    car.distance+=dt*12
   },()=>true)
  }
  assert.equal(pilot.status().ticks,120)
  const distance=car.distance
  assert.ok(Math.abs(distance-12)<1e-8)
  pilot.frame(car,1/240,()=>assert.fail('premature tick'),()=>true)
  pilot.render(car,()=>assert.ok(Math.abs(car.distance-11.95)<1e-8))
  assert.equal(car.distance,distance)
  pilot.reset(car,{})
  assert.equal(pilot.status().ticks,0)
  pilot.render(car,()=>assert.equal(car.distance,distance))
 }
})
