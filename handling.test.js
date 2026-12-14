import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newDriver,driveCar,updateDraft} from './driving.js'
import {driveLimit} from './route.js'

const dt=1/120
const throttle=new Set(['w'])
const moving=(fields={})=>({...newDriver(),v:46,gear:4,...fields})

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
