import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadCourse,driveCar,newDriver} from './driving.js'
import {pickup,courses,length,limits,moonLip,interior,updateFlight,point} from './route.js'
import {roadContact} from './chassis.js'
import {routePace,specialHazard,eventLane,checkpoints,beach,submerged,ebb,cranes,crane,trainD,cityCars,traffic} from './specials.js'

const select=id=>loadCourse(courses.find(c=>c.id===id))
function step(distance,x,time=0){
 const car=Object.assign(newDriver(),{distance,x,v:52,time})
 driveCar(car,new Set('w'),1/120)
 return car
}

test('Red Mesa freight train crosses only the lower route',()=>{
 select('mesa')
 const blocked=step(trainD-4.8,-4,2)
 assert.equal(blocked.v,0)
 assert.ok(blocked.distance<=trainD-4.49)
 blocked.time=7
 for(let i=0;i<120;i++)driveCar(blocked,new Set('w'),1/120)
 assert.ok(blocked.v>0)
 assert.equal(step(trainD-.4,4,2).hit,0)
 assert.equal(step(trainD-.4,-4,7).hit,0)
 assert.equal(eventLane(1100,-3,60,0),4.5)
})
test('every container has a free escape lane and rises clear before switching sides',()=>{
 select('port')
 for(const [i,d] of cranes.entries())for(let j=0;j<90;j++){
  const t=j/10,{x,y}=crane(i,t)
  const hit=lane=>specialHazard(d-.5,d+.5,lane,t)
  assert.equal(!!hit(x),y<3)
  assert.ok(!hit(eventLane(d-20,0,40,t-.5)))
 }
})
test('Dubai contacts follow the traffic positions and repeat on lap two',()=>{
 select('dubai')
 const {d,x}=traffic(cityCars[4],2)
 assert.equal(specialHazard(length+d-1,length+d,x,2),'VERKEHR')
 assert.equal(specialHazard(d-1,d,x+3,2),undefined)
})
test('Sakura downhill rewards two controlled drifts',()=>{
 select('sakura')
 assert.ok(point(3000).p.y>point(3850).p.y+35)
 const car=Object.assign(newDriver(),{v:43,distance:3150})
 for(let i=0;i<2;i++){
  car.driftPoints=45
  driveCar(car,new Set(),1/120)
 }
 assert.equal(car.turboLabel,'BERGDRIFT ×2')
 assert.ok(car.score>=500)
})
test('Hawaii tides affect only the exposed beach',()=>{
 select('hawaii')
 assert.ok(ebb(0)&&!ebb(11)&&beach(2240,14)&&!beach(2240,6))
 assert.ok(submerged(2240,19,5.5)&&!submerged(2240,12,5.5))
 assert.ok(step(2240,14,0).distance>step(2240,14,11).distance)
 assert.equal(step(2240,6,0).v,step(2240,6,11).v)
})
test('Safari gates fit the open road and trigger the bonus once',()=>{
 select('savanna')
 const car=newDriver()
 for(const [mark,x] of checkpoints){
  assert.ok(limits(mark,x)[1]>=x+4.5)
  Object.assign(car,{distance:mark-.3,v:41,x})
  driveCar(car,new Set(),1/120)
 }
 assert.equal(car.safari,3)
 assert.equal(car.turboLabel,'SAFARI-TURBO')
})
test('optional Moon field gives three seconds of flight and releases on touchdown',()=>{
 select('moon')
 assert.ok(!step(moonLip-.4,0).air)
 const car=step(moonLip-.4,5)
 assert.ok(car.orbit)
 let frames=0
 while(car.air&&frames<300){
  const d=moonLip+frames++
  updateFlight(car,d,d+1,60,1/60)
 }
 assert.ok(frames>180&&frames<200&&!car.orbit)
})
test('building interiors wrap with lap distance',()=>{
 for(const [id,d,name] of [['coast2',1720,'hotel'],['coast2',1920,'club'],['dubai',1300,'mall'],['port',1510,'factory'],['sakura',2300,'garage'],['port',2450,'metro'],['mesa',2900,'mine']]){
  select(id)
  assert.equal(interior(length+d),name)
 }
})

test('Pirate Bay tide changes the shortcut advantage only on the flooded line',()=>{
 select('pirate')
 assert.ok(routePace(2400,-4,0,false,true,false)>1)
 assert.ok(routePace(2400,-4,9,false,true,false)<1)
 assert.equal(routePace(2400,4,9,false,false,false),1)
})
test('Atlantis leak reduces grip inside the glass tunnel on each lap',()=>{
 select('atlantis')
 const peak=Math.PI/.72
 assert.ok(roadContact(length+510,0,peak).grip<roadContact(510,0,3*peak).grip)
 assert.equal(roadContact(605,0,peak).drag,0)
})
test('Mega Factory belts increase pace on both conveyor routes',()=>{
 select('factory')
 assert.ok(routePace(915,-5,2,true,false,false)>1.09)
 assert.ok(routePace(2250,-5,2,false,true,false)>1.18)
})
test('Vegas pays the jackpot after the third ring',()=>{
 select('vegas')
 const car=newDriver()
 for(let i=0;i<3;i++){
  const {d,x}=pickup(i,0)
  Object.assign(car,{distance:d-.2,x,v:40})
  driveCar(car,new Set('w'),1/120)
  assert.equal(car.score,i===2?777:0)
 }
 assert.ok(car.turbo>2)
})
