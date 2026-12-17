import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courses,length} from './route.js'
import {loadCourse,newDriver,driveCar,advanceBots} from './driving.js'
import {offlineAction,ROCKET,STAR} from './action.js'

test('rocket and star each receive five of the hundred possible rolls',()=>{
 const counts=[0,0,0,0,0]
 // Choose one LCG seed for each percentile, then perform a real Kern pickup.
 for(let roll=0;roll<100;roll++){
  const c=newDriver()
  c.itemSeed=Math.floor((((roll+.5)/100*2**32-1013904223+2**32)%2**32)/1664525)
  const race=offlineAction(c,[])
  c.distance=race.boxes[1].d
  race.step(1/120)
  counts[race.cars[0].kind]++
 }
 assert.deepEqual(counts,[30,30,30,5,5])
})

test('all circuits have spaced triples matching the server',()=>{
 const rows=JSON.parse(readFileSync(new URL('./action.json',import.meta.url)))
 for(const course of courses){
  loadCourse(course)
  const {boxes}=offlineAction(newDriver(),[])
  assert.ok(boxes.length>=18)
  assert.deepEqual(boxes.filter(b=>!b.x).map(b=>b.d),rows[course.id])
  for(let i=0;i<boxes.length;i+=3){
   assert.deepEqual(boxes.slice(i,i+3).map(b=>b.x),[-5,0,5])
   if(i)assert.ok(boxes[i].d-boxes[i-3].d>=270)
  }
 }
})

test('only one item, shared cooldown, respawn on next lap',()=>{
 const c=newDriver(),race=offlineAction(c,[])
 c.distance=race.boxes[1].d
 race.step(1/120)
 assert.notEqual(race.cars[0].kind,null)
 c.x=5
 race.step(1/120)
 assert.equal(race.boxes[2].ready,0)
 c.x=0
 race.cars[0].kind=1
 race.launch()
 race.launch()
 race.step(1/120)
 assert.equal(race.shots.length,1)
 assert.equal(race.cars[0].kind,null)
 c.distance+=40
 for(let i=0;i<400;i++)race.step(1/120)
 c.distance=race.boxes[1].d+length
 race.step(1/120)
 assert.notEqual(race.cars[0].kind,null)
})

test('rocket covers 240 metres without input and records a lap',()=>{
 const c=newDriver(),race=offlineAction(c,[])
 c.distance=length-100
 race.cars[0].kind=ROCKET
 race.launch()
 for(let i=0;i<288;i++){
  driveCar(c,new Set(),1/120)
  race.step(1/120)
 }
 assert.ok(Math.abs(c.distance-length-140)<.001)
 assert.equal(c.lapTimes.length,1)
 assert.equal(c.power,null)
 assert.equal(race.shots.length,0)
})

test('star ignores items, walls and collisions while accelerating with W',()=>{
 const c=newDriver(),bot={d:0,x:0,speed:30,lift:0,i:0}
 const race=offlineAction(c,[bot])
 c.v=65
 race.cars[0].kind=STAR
 race.launch()
 race.cars[1].kind=1
 race.launch(race.cars[1])
 const keys=new Set(['w','d'])
 for(let i=0;i<600;i++){
  driveCar(c,keys,1/120)
  advanceBots([bot],c,c.time,1/120)
  race.step(1/120)
  if(i<599)assert.ok(c.v>=65)
  assert.equal(c.hit,0)
 }
 assert.equal(c.power,null)
 assert.ok(c.distance>370)
})

test('all thrown items travel backwards on request, including online',()=>{
 for(const kind of [0,1,2]){
  const c=newDriver(),race=offlineAction(c,[])
  c.v=65
  race.cars[0].kind=kind
  race.launch(undefined,true)
  race.step(1/120)
  assert.ok(race.shots[0].d<0)
 }
 const c=newDriver(),race=offlineAction(c,[],true)
 race.cars[0].kind=0
 race.launch(undefined,true)
 race.step(1/120)
 assert.ok(race.shots[0].d<0)
})

for(const kind of [0,1,2])test('item '+kind+' affects its target once and expires',()=>{
 const c=newDriver()
 Object.assign(c,{distance:kind===1?19:16.32,x:kind===1?3:0,v:50})
 const bot={d:0,x:0,speed:0,lift:0}
 const race=offlineAction(c,[bot])
 race.cars[1].kind=kind
 race.launch(race.cars[1])
 for(let i=0;i<600;i++)race.step(1/120)
 assert.ok(c.v<50)
 if(kind===0)assert.ok(c.slip)
 if(kind===1)assert.ok(c.lateral)
 if(kind===2)assert.ok(c.v<25)
 assert.equal(race.shots.length,0)
})
