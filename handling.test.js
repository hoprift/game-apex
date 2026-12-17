import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newDriver,resolveContacts,advanceBots,partyImpact} from './driving.js'
import {driveCar} from './test-ticks.js'
import {models} from './fleet.js'
import {driveLimit} from './route.js'

const dt=1/120
const throttle=new Set(['w'])
const moving=(fields={})=>({...newDriver(),v:46,gear:4,...fields})

test('the approach assist eases off before tight bends and respects manual inputs',()=>{
 for(const distance of [1510,1620,2910]){
  const approach=keys=>{
   const c=moving({distance,furthest:distance,v:48})
   for(let i=0;i<60;i++)driveCar(c,keys,dt)
   assert.ok(!c.contact)
   return c.v
  }
  const assisted=approach(throttle)
  assert.ok(assisted<46)
  assert.ok(approach(new Set('s'))<assisted)
  assert.ok(approach(new Set(['w','shift']))>assisted)
 }
 const straight=moving({v:48})
 for(let i=0;i<60;i++)driveCar(straight,throttle,dt)
 assert.ok(straight.v>49)
})

test('all engines build speed progressively on a flat straight',()=>{
 for(const type of Object.keys(models)){
  const c=newDriver(type)
  for(let i=0;i<1200;i++){
   c.distance=0
   c.x=0
   driveCar(c,throttle,dt)
  }
  assert.ok(c.v*3.6>190&&c.v*3.6<200,type)
 }
})

test('overlapping direction keys immediately favour the latest press',()=>{
 for(const [first,last] of [['a','d'],['d','a']]){
  const c=moving(),keys=new Set(['w',first])
  for(let i=0;i<18;i++)driveCar(c,keys,dt)
  keys.add(last)
  for(let i=0;i<8;i++)driveCar(c,keys,dt)
  assert.ok(c.steer*(last==='d'?1:-1)>.15)
 }
})

test('long corrections and re-entry keep drift steering available at speed',()=>{
 for(const [distance,inside,outside] of [[1510,'a','d'],[1620,'a','d'],[2140,'d','a'],[2910,'d','a']]){
  for(const type of Object.keys(models))for(const hand of [false,true]){
   const c=Object.assign(newDriver(type),{distance,furthest:distance,v:52,gear:4})
   for(let i=0;i<216;i++){
    const keys=new Set(['w',i>=72&&i<133?outside:inside])
    if(i<(hand?140:52))keys.add(' ')
    driveCar(c,keys,dt)
    assert.ok(!c.contact&&!c.scrape,[distance,type,hand,i].join(' '))
   }
  }
 }
})

test('steering off either wall releases a drift even with the handbrake held',()=>{
 for(const side of [-1,1])for(const hz of [60,120,144]){
  const c=moving({x:side*(driveLimit-.65),lateral:side*7,yaw:side*.5,steer:side,slip:side*.9,driftDir:side})
  const keys=new Set(['w',' ',side>0?'a':'d'])
  driveCar(c,keys,dt)
  assert.ok(c.contact&&c.hit>0&&c.driftDir===0)
  const speed=c.v
  for(let i=0;i<Math.round(hz*.22);i++)driveCar(c,keys,1/hz)
  assert.ok(!c.contact&&side*c.lateral< -1&&c.v>speed-3)
 }
})

test('side contact leaves space at a wall and does not kick a separating driver',()=>{
 for(const side of [-1,1]){
  const c=moving({x:side*driveLimit})
  const b={d:0,i:0,x:side*(driveLimit-2),speed:46,lift:0}
  advanceBots([b],c,dt,dt)
  assert.ok(Math.abs(c.x-b.x)>=2.33&&Math.abs(c.x)<=driveLimit)
  assert.equal(c.lateral,0)
  c.x=0;c.lateral=side*3
  partyImpact(c,{dx:side*.05,back:0,dv:0,hard:false})
  assert.equal(c.lateral,side*3)
 }
})

test('side impacts rearm only after the cars have separated',()=>{
 const c=moving(),b={i:0,speed:46,lift:0}
 function touch(x){
  Object.assign(c,{x:0,lateral:8,hit:0})
  Object.assign(b,{x,d:0})
  advanceBots([b],c,dt,dt)
  return c.hit
 }
 assert.ok(touch(2.2)>0)
 assert.ok(b.x-c.x>2.4)
 touch(2.45)
 assert.equal(touch(2.2),0)
 touch(3)
 assert.ok(touch(2.2)>0)
 partyImpact(c,{dx:-.1,back:0,dv:0,hard:false,fresh:false})
 assert.ok(c.hit>0)
 c.hit=0
 partyImpact(c,{dx:-.1,back:0,dv:0,hard:false,fresh:false})
 assert.equal(c.hit,0)
})

test('a separating bumper contact never shoves the driver into the next lane',()=>{
 const c=moving({v:35})
 const b={d:3.3,i:0,x:0,speed:41,lift:0}
 advanceBots([b],c,dt,dt)
 assert.equal(c.x,0)
 assert.equal(c.v,35)
 assert.ok(b.d>=4.16)
})

test('raised kerbs compress the suspension on the correct side at different frame rates',()=>{
 for(const hz of [60,120,144])for(const side of [-1,1]){
  const c=moving({x:side*(driveLimit-.1)})
  const road=moving()
  for(let i=0;i<Math.round(.1*hz);i++){
   driveCar(c,throttle,1/hz)
   driveCar(road,throttle,1/hz)
  }
  assert.equal(c.curbSide,side)
  assert.ok(c.travel>road.travel+.02&&side*c.bodyRoll>.01)
  assert.ok(!c.contact&&!c.hit&&c.v<road.v)
  c.x=0
  for(let i=0;i<hz/2;i++)driveCar(c,throttle,1/hz)
  assert.equal(c.curbSide,0)
  assert.ok(Math.abs(c.bodyRoll)<.005)
 }
})

test('impacts rebound inward with progressive speed loss rather than a jump at 5 m/s',()=>{
 for(const side of [-1,1]){
  const hit=normal=>{
   const c=moving({x:side*driveLimit,lateral:side*normal})
   driveCar(c,throttle,dt)
   assert.ok(c.contact&&side*c.lateral<0)
   return c.v
  }
  const speeds=[2,5,5.5,9,15].map(hit)
  assert.ok(speeds.every((v,i)=>!i||v<speeds[i-1]))
  assert.ok(speeds[1]-speeds[2]<3)
 }
})

test('slipstream depends on position, adds acceleration and never stacks',()=>{
 const driver=moving(),other=moving()
 const updateDraft=(driver,field,time)=>resolveContacts(driver,field,new Float64Array(16*field.length),time)
 const lead={d:6,x:0,speed:47}
 updateDraft(driver,[lead,lead],dt)
 assert.equal(driver.tow,1)
 assert.equal(driver.nitro,35+11*dt)
 driveCar(driver,throttle,dt)
 driveCar(other,throttle,dt)
 assert.ok(driver.v>other.v)
 for(const fields of [{d:24},{x:1.4}]){
  updateDraft(driver,[{...lead,...fields}],dt)
  assert.ok(driver.draft&&driver.tow<1)
 }
 for(const fields of [{d:34},{x:2.5},{lift:3},{speed:0},{gone:true},{finish:1}]){
  updateDraft(driver,[{...lead,...fields}],dt)
  assert.ok(!driver.draft&&!driver.tow)
 }
})
