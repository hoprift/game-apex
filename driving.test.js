import {test} from 'node:test'
import {layout,deckGates,roadPoint,limits,dirt,forked,narrowing,patchAt} from './route.js'
import assert from 'node:assert/strict'
import {newDriver} from './driving.js'
import {driveCar,advanceBots} from './test-ticks.js'
import {length,point,biome,turn,driveLimit,jumps} from './route.js'
import profiles from './forma-media/motor-profiles.json' with {type:'json'}
import {engineRev} from './motor-mix.js'
import {islands,monteSole} from './sole-map.js'

test('Monte Sole islands have two continuous paths, clearance and AI traffic on both sides',()=>{
 try{
  loadCourse(monteSole)
  for(const {center,span} of islands){
   const start=center-span,end=center+span
   for(const side of [-1,1]){
    const x=side*4.75
    for(let d=start;d<end;d++){
     const [lo,hi]=limits(d+length,x)
     assert.ok(lo*hi>0&&lo<x&&x<hi)
     const delta=roadPoint(d,x).p.distanceTo(roadPoint(d+1,x).p)
     assert.ok(delta>.4&&delta<1.7)
     if(center===islands[0].center){
      assert.ok(roadPoint(d,side*1.32).p.distanceTo(point(center).p)>10)
     }
    }
    assert.ok(limits(end,x)[0]<0&&limits(end,x)[1]>0)
   }
   const bots=[0,1].map(i=>({i,x:0,d:start-100,speed:45,gridD:0}))
   const car=newDriver()
   for(let frame=0;frame<600&&bots.some(b=>b.d<center);frame++){
    advanceBots(bots,car,frame/60,1/60,length)
   }
   assert.ok(bots.every(b=>b.d>=center))
   assert.ok(bots[0].x<0&&bots[1].x>0)
  }
 }finally{loadCourse(courses[0])}
})

test('all cars have a profile and the three revised engines use only samples',()=>{
 assert.deepEqual(Object.keys(profiles).sort(),Object.keys(models).sort())
 for(const type of ['hyper','rally','safari']){
  assert.ok(profiles[type].band)
  assert.equal(profiles[type].order,undefined)
 }
})

test('engine pitch follows remote shifts, reverse and fifth-gear boost',()=>{
 for(const [i,speed] of [17,30,44,59].entries()){
  assert.equal(engineRev(speed),engineRev(speed,i+2))
  assert.ok(engineRev(speed)<engineRev(speed-.1))
 }
 assert.equal(engineRev(-8),engineRev(8,-1))
 assert.ok(engineRev(280/3.6,5)>engineRev(240/3.6,5))
})

test('held controls trigger launch and handbrake sounds only once',()=>{
 const heard=[]
 const car={...newDriver(),v:35,gear:3,onCue:name=>heard.push(name)}
 launch(car,0)
 launch(car,0)
 const input=new Set([' '])
 for(let i=0;i<8;i++)driveCar(car,input,1/60)
 assert.deepEqual(heard,['launch','hand'])
 driveCar(car,new Set(),1/60)
 driveCar(car,input,1/60)
 assert.deepEqual(heard,['launch','hand','hand'])
})

test('drift builds up and steering reverses the slide',()=>{
 const car={...newDriver(),v:40}
 const step=(input,frames)=>{
  for(let i=0;i<frames;i++)driveCar(car,new Set(input),1/60)
 }
 step('d ',29)
 assert.ok(car.slip>.8&&car.yaw>.38&&car.lateral>0)
 step('a',32)
 assert.ok(car.slip<.15&&car.lateral<0&&car.yaw<0)
 step('',80)
 assert.ok(Math.abs(car.slip)<.01)
})
test('Neon Coast stays green over three laps with rivals',()=>{
 const car=newDriver(),zones=new Set()
 const rivals=Array.from({length:5},(_,i)=>({d:15+i*10,i,x:i%2?4.5:-4.5}))
 const dt=1/60
 for(let frame=0;frame<18000&&car.distance<3*length;frame++){
  const keys=new Set('w')
  const curve=turn(car.distance+car.v*.23)
  const correction=curve*car.v*car.v*.14+car.x*1.6+car.lateral*.3
  if(Math.abs(correction)>1)keys.add(correction>0?'a':'d')
  if(Math.abs(curve)>.013)keys.add(' ')
  driveCar(car,keys,dt)
  advanceBots(rivals,car,frame*dt,dt)
  assert.ok(Math.abs(car.x)<=driveLimit+.01&&car.v>=0&&car.v<=car.spec.top)
  zones.add(biome(car.distance))
 }
 assert.ok(car.distance>=3*length)
 assert.deepEqual([...zones],[0])
 assert.ok(point(length).p.distanceTo(point(0).p)<.001)
})

import {simulate} from './simulate.js'
test('braking beats full throttle with identical steering and rivals',()=>{
 const careful=simulate(true),flat=simulate(false)
 assert.equal(careful.jumps,9)
 assert.ok(careful.hits<flat.hits)
 assert.ok(careful.t<flat.t&&careful.rank<flat.rank)
})
test('ramp launches and returns car to asphalt',()=>{
 const car={...newDriver(),distance:jumps[0]-30,v:50,gear:4}
 let high=0
 for(let i=0;i<130;i++){
  driveCar(car,new Set('w'),1/60)
  high=Math.max(high,car.lift)
 }
 assert.ok(high>2)
 assert.equal(car.air,false)
 assert.equal(car.lift,0)
})

test('glancing contact retains forward speed, steep impacts do not',()=>{
 const scrape={...newDriver(),distance:2650,x:driveLimit-.01,v:50,lateral:2}
 const crash={...scrape,lateral:18}
 for(const car of [scrape,crash])driveCar(car,new Set('w'),1/120)
 assert.ok(scrape.v>49&&scrape.hit===0)
 assert.ok(crash.v<35&&crash.hit>0)
})

test('pads activate once on crossing and leave a path around them',()=>{
 for(const [x,pad] of [[4,1],[0,-1],[-4,0]]){
  const car={...newDriver(),distance:94.9,v:40,x,gear:3}
  driveCar(car,new Set('w'),1/120)
  assert.equal(car.pad,pad)
  const speed=car.v
  assert.ok(pad===1?Math.abs(speed-48)<.2:pad===-1?speed<30:Math.abs(speed-40)<1)
  driveCar(car,new Set('w'),1/120)
  assert.ok(Math.abs(car.v-speed)<1)
 }
})
test('all roads stay upright with a continuous centerline',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   for(let d=0;d<length;d+=.5){
    const {p,up,right}=point(d)
    assert.ok(up.y>.94&&Math.abs(right.y)<.2&&Math.abs(up.dot(right))<1e-6,c.name)
    assert.ok(p.distanceTo(point(d+.5).p)<.6,c.name)
   }
  }
 }finally{loadCourse(courses[0])}
})

import {models} from './fleet.js'
function run(car,buttons,frames){
 const keys=new Set(buttons)
 for(let i=0;i<frames;i++)driveCar(car,keys,1/60)
}
test('models share acceleration, braking and boost while solo handling varies',()=>{
 const cars=Object.keys(models).map(type=>newDriver(type))
 for(const [keys,frames] of [[['w'],100],[['w','shift'],30],[['s'],12]]){
  for(const c of cars){
   run(c,keys,frames)
   assert.equal(c.v,cars[0].v)
   assert.equal(c.nitro,cars[0].nitro)
   assert.equal(c.spec.top,240/3.6)
  }
 }
 for(const c of cars)run(c,['w','a',' '],20)
 assert.ok(new Set(cars.map(c=>c.yaw)).size>=6)
 const partyCars=Object.keys(models).map(type=>newDriver(type,true))
 for(const c of partyCars){
  run(c,['w'],120);run(c,['w','a',' '],20)
  assert.deepEqual({...c,type:'coupe'},partyCars[0])
 }
})
test('every grid slot matches normal and timed starts through gear changes',()=>{
 try{
 for(const course of courses){
  loadCourse(course)
  for(const timed of [false,true]){
  const c=newDriver(),dt=1/60
  const field=Array.from({length:5},(_,i)=>({i,d:9+7*i,x:i%2?4.5:-4.5,speed:0,lift:0}))
  if(timed)launch(c,0)
  // Compare before any grid slot reaches the first boost pad.
  for(let n=0;n<120;n++){
   driveCar(c,new Set(['w']),dt)
   advanceBots(field,c,c.time,dt,length)
   for(const b of field){
    assert.equal(b.speed,c.v,[course.id,timed,n,b.i].join(' '))
    assert.equal(b.reserve,b.i===3?2.8:1.75)
   }
  }
  }
 }
 }finally{loadCourse(courses[0])}
})
test('nitro adds thrust, is finite, and braking overrides it',()=>{
 const c=newDriver()
 run(c,['w','shift'],30)
 assert.ok(c.boost&&c.nitro<22&&c.v>12&&c.v<13)
 const charge=c.nitro
 run(c,['shift','s'],3)
 assert.ok(!c.boost&&charge===c.nitro)
 run(c,['w','shift'],50)
 assert.ok(c.nitro===0&&!c.boost)
})
test('linking two clean slides rewards combo and contact resets it',()=>{
 const c=Object.assign(newDriver(),{v:37,gear:3,distance:60})
 run(c,['w',' ','d'],31)
 run(c,['a'],12);run(c,['w'],19)
 assert.ok(c.score>0&&c.combo===1&&c.nitro>35)
 const first=c.score
 run(c,['w',' ','d'],30)
 run(c,['a'],10);run(c,['w'],20)
 assert.ok(c.combo===2&&c.score>first)
 Object.assign(c,{distance:340,x:driveLimit-.01,lateral:8})
 run(c,['d'],1)
 assert.equal(c.combo,0)
})
test('draft and a close clean pass award nitro only once',()=>{
 const c=Object.assign(newDriver(),{v:44,x:0})
 const b={d:12,i:1,speed:30,x:0}
 advanceBots([b],c,1,1/120)
 assert.ok(c.draft&&c.nitro>35)
 c.distance=b.d+.3;c.x=b.x+3
 advanceBots([b],c,2,1/120)
 const saved=c.nitro
 assert.ok(saved>47&&!c.draft)
 advanceBots([b],c,2.1,1/120)
 assert.equal(saved,c.nitro)
})
test('a level landing earns charge, a tilted one does not',()=>{
 const car=()=>Object.assign(newDriver(),{v:44,gear:4,distance:jumps[0],air:true,lift:.1,vertical:-5})
 const clean=car(),tilted=car()
 tilted.airRoll=.34
 run(clean,[],2);run(tilted,['d'],2)
 assert.ok(!clean.air&&clean.nitro===51)
 assert.ok(!tilted.air&&tilted.nitro===35&&tilted.v<clean.v)
})
test('all models cross three laps with valid timing and finite movement',()=>{
 for(const type of Object.keys(models)){
  const c=newDriver(type)
  for(let i=0;i<21000&&c.distance<length*3;i++){
   const keys=new Set(['w'])
   const steer=turn(c.distance+c.v*.18)*c.v*c.v*.28+c.x*2+c.lateral*.32
   if(Math.abs(steer)>1)keys.add(steer>0?'a':'d')
   if(c.nitro>22&&Math.abs(steer)<3)keys.add('shift')
   driveCar(c,keys,1/60)
  }
  assert.equal(c.lapTimes.length,3,type)
  assert.ok(Math.abs(c.lapTimes.reduce((a,b)=>a+b)-c.lastLap)<.001)
  assert.ok(c.time>=c.lastLap&&c.time-c.lastLap<=1/60)
 }
})

import {launch,launchWindow,driftLevel} from './driving.js'
test('a timed launch accelerates for free, early and late throttle stay normal',()=>{
 const timed=newDriver(),early=newDriver(),late=newDriver()
 launch(timed,launchWindow);launch(early,.6);launch(late,-.3)
 for(const c of [timed,early,late])run(c,['w'],30)
 assert.ok(timed.v>early.v+5&&timed.v<early.v+6&&timed.boost)
 assert.equal(early.v,late.v)
 assert.equal(timed.nitro,35)
 run(timed,['s'],1)
 launch(timed,0)
 assert.equal(timed.turbo,0)
})
test('clean drift tiers give increasing free acceleration and a wall cancels it',()=>{
 let last=0
 for(const [i,points] of [36,90,160].entries()){
  const c=Object.assign(newDriver(),{driftPoints:points,v:40,gear:3})
  assert.equal(driftLevel(points),i+1)
  run(c,['w'],1)
  assert.ok(c.turbo>last)
  last=c.turbo
  const charge=c.nitro
  run(c,['w','shift'],8)
  assert.ok(c.boost&&charge===c.nitro)
  Object.assign(c,{x:driveLimit-.01,lateral:9})
  run(c,['w'],1)
  assert.equal(c.turbo,0)
 }
})
test('overtake boost requires a clean pass at close range',()=>{
 for(const dx of [2.1,3,4]){
  const c=Object.assign(newDriver(),{v:44,x:dx,distance:20})
  const bot={d:19.8,i:1,speed:30,x:0,previousGap:.1,lift:0}
  advanceBots([bot],c,2,1/120)
  assert.equal(c.turbo>0,dx===3)
 }
})

test('all ramps have room to land on both sides at maximum nitro speed',()=>{
 for(const lip of jumps)for(const x of [-6,0,6]){
  const c=Object.assign(newDriver('muscle'),{distance:lip-20,x,gear:5,nitro:100})
  c.v=c.spec.nitroTop
  const keys=new Set(['w','shift'])
  let flying=false
  for(let i=0;i<150;i++){
   driveCar(c,keys,1/60)
   assert.ok(!c.contact&&!c.hit)
   if(c.air)flying=true
   else if(flying)break
  }
  assert.ok(flying&&!c.air&&c.v>c.spec.nitroTop-1&&Math.abs(c.x-x)<1)
 }
})

import {courses,updateFlight} from './route.js'
test('Moon Drift extends airtime and switching back restores normal gravity',()=>{
 function flight(course){
  loadCourse(course)
  const car=newDriver(),lip=jumps[0]
  let frames=0
  do{
   const from=lip-.5+frames++
   updateFlight(car,from,from+1,60,1/60)
  }while(car.air&&frames<180)
  return frames
 }
 try{
  const normal=flight(courses[0]),moon=flight(courses.find(c=>c.id==='moon'))
  assert.ok(moon>normal*1.1&&moon<normal*1.25)
  assert.equal(flight(courses[0]),normal)
 }finally{loadCourse(courses[0])}
})
import {loadCourse} from './driving.js'
test('each course supports three laps, racing opponents and full-speed jumps',()=>{
 try{
  for(const course of courses.slice(1)){
   loadCourse(course)
   const result=simulate(true)
   assert.equal(result.laps,3,course.name)
   assert.ok(result.rank>=1&&result.rank<=6,course.name)
   assert.equal(result.jumps,jumps.length*3)
   assert.ok(point(length).p.distanceTo(point(0).p)<.001)
   for(const lip of jumps)for(const x of [-6,0,6]){
    const c=Object.assign(newDriver('muscle'),{distance:lip-20,x,gear:5,nitro:100})
    c.v=c.spec.nitroTop
    run(c,['w','shift'],course.id==='moon'?126:110)
    assert.ok(!c.air&&!c.hit&&c.v>c.spec.nitroTop-1&&Math.abs(c.x-x)<2,course.name+' '+lip)
   }
  }
 }finally{loadCourse(courses[0])}
})

import {gateLane} from './route.js'
test('the finish separates two crossings inside a single physics step',()=>{
 const cross=gap=>{
  const c=Object.assign(newDriver(),{time:40,v:48,distance:length-gap,gear:4})
  driveCar(c,new Set('w'),1/120)
  const expected=40+gap/(c.distance-length+gap)/120
  assert.ok(Math.abs(c.lastLap-expected)<1e-8)
  return c.lastLap
 }
 assert.ok(cross(.1)<cross(.3))
})
test('landing compresses springs, then rebounds without diverging',()=>{
 const c=Object.assign(newDriver(),{distance:750,v:62,gear:5,air:true,lift:.01,vertical:-7})
 run(c,['w'],3)
 assert.ok(c.travel<-.05)
 run(c,['w'],32)
 assert.ok(Math.abs(c.travel)<.05)
})
test('moving gate slows a collision but the other lane remains clear',()=>{
 const pass=Object.assign(newDriver(),{distance:220.7,x:11.5,v:48,gear:4})
 const crash={...pass,x:gateLane(1/60)}
 run(pass,['w'],1);run(crash,['w'],1)
 assert.ok(crash.hit>0&&crash.v<35&&pass.v>47)
})
test('strategist saves nitro for the last straight',()=>{
 const c=newDriver()
 const bot={style:'strategist',d:35,x:3,i:1,speed:45}
 advanceBots([bot],c,1,1/120,length)
 assert.ok(!bot.boost)
 bot.d=length-50
 advanceBots([bot],c,2,1/120,length)
 assert.ok(bot.boost&&bot.reserve<2.8)
})
test('a controlled drift earns a longer burst than an uncontrolled one',()=>{
 const start=Object.assign(newDriver(),{distance:450,v:38,gear:3,driftPoints:160})
 const precise={...start,precision:.6}
 run(start,['w'],1);run(precise,['w'],1)
 assert.ok(precise.perfect&&precise.turbo>start.turbo)
})

import {terrainField} from './terrain.js'
import {extraWidth,halfWidth} from './route.js'
test('the terrain stays below both lanes and the shortcut',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   const {heightAt}=terrainField()
   for(let d=0;d<length;d+=2){
    for(const lane of [-halfWidth,0,halfWidth+extraWidth(d)]){
     const {p}=point(d,lane)
     assert.ok(p.y-heightAt(p.x,p.z)>.1,c.name+' at '+d)
    }
   }
  }
 }finally{loadCourse(courses[0])}
})
test('long straights are reserved for jumps and each lap joins smoothly',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   let run=0
   assert.equal(c.bends.reduce((n,b)=>n+b[2],0),0)
   for(let d=0;d<length;d++){
    run=Math.abs(turn(d))<.001?run+1:0
    assert.ok(run<240,c.name+' at '+d)
    if(run>120)assert.ok(jumps.some(lip=>lip>=d-run-5&&lip<=d+25))
   }
  }
 }finally{loadCourse(courses[0])}
})

test('all grid slots hold their lateral position off the line, then racing resumes',()=>{
 const field=Array.from({length:5},(_,i)=>({i,d:9+7*i,x:i%2?4.5:-4.5,speed:0,lift:0}))
 const c=newDriver()
 for(let n=0;n<100;n++){
  driveCar(c,new Set(['w']),1/60)
  advanceBots(field,c,c.time,1/60,length)
  for(const b of field){
   assert.equal(b.x,b.i%2?4.5:-4.5)
   assert.equal(b.yaw,0)
  }
 }
 for(let n=0;n<160;n++)advanceBots(field,c,c.time+n/60,1/60,length)
 assert.ok(field.some(b=>Math.abs(b.x)<4))
})
test('rivals only finish at the chosen lap and the driver gets separate splits',()=>{
 for(const laps of [1,2,5,10]){
  const c=newDriver()
  const b={i:0,x:4.5,lift:0}
  for(let i=1;i<=laps;i++){
   Object.assign(c,{distance:i*length-.2,time:50*i,v:42,gear:3})
   Object.assign(b,{d:i*length-.3,speed:42})
   driveCar(c,new Set(['w']),1/120)
   advanceBots([b],c,c.time,1/120,laps*length)
   assert.equal(c.lapTimes.length,i)
   assert.equal(Boolean(b.finish),i===laps)
   assert.ok(Math.abs(c.lapTimes.at(-1)-50)<.01)
  }
 }
})
import {obstacles,contact,laneAt} from './obstacles.js'
import {grade} from './route.js'

test('road hazards leave an escape lane and clear every takeoff and landing',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   assert.ok(obstacles.length>=4)
   for(const o of obstacles){
    assert.ok(jumps.every(lip=>o.d<lip-80||o.d>lip+175),c.name)
    for(let i=0;i<60;i++){
     const lane=laneAt(o,i/10)
     assert.ok(Math.max(lane+driveLimit,driveLimit-lane)>o.w+2)
    }
    const t=(Math.PI/2-o.d)/1.84
    const cross=(x,time)=>contact(o.d+length-2.5,o.d+length-1,x,time)
    assert.equal(cross(laneAt(o,t),t),'hit')
    if(o.vent)assert.equal(cross(0,t+Math.PI/1.84),undefined)
   }
  }
 }finally{loadCourse(courses[0])}
})

test('mountain pass has a sustained climb and descent and crests above 100 metres',()=>{
 try{
  loadCourse(courses.find(c=>c.id==='alpine'))
  assert.ok(point(length*.385).p.y>=100)
  assert.ok(grade(length*.21)>.15&&grade(length*.56)<-.15)
  assert.equal(grade(0),0)
 }finally{loadCourse(courses[0])}
})

import {pickup,inSector} from './route.js'
test('each special section awards a three-ring burst once and swaps lanes each lap',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   assert.ok(c.sector.start>0&&c.sector.end<length)
   const car=newDriver()
   const tones=[]
   car.onCue=(name,n)=>{if(name==='ring')tones.push(n)}
   for(let lap=0;lap<2;lap++){
    for(let i=0;i<3;i++){
     const {d,x}=pickup(i,lap)
     assert.ok(inSector(d))
     assert.ok(x===-pickup(i,lap+1).x)
     Object.assign(car,{distance:lap*length+d-.2,x,v:40,lateral:0})
     run(car,['w'],2)
     assert.equal(car.rings,i+1,c.name)
    }
    assert.equal(car.turboLabel,'TRIPLE TURBO')
    assert.ok(car.turbo>1)
    car.distance=(lap+1)*length-.2
    run(car,['w'],1)
    assert.equal(car.rings,0)
   }
   assert.deepEqual(tones,[1,2,3,1,2,3])
   const miss=Object.assign(newDriver(),{distance:pickup(0,0).d-.2,x:0,v:40})
   run(miss,['w'],2)
   assert.equal(miss.rings,0)
  }
 }finally{loadCourse(courses[0])}
})

import {readFileSync} from 'node:fs'
test('the party server and the browser use the same finish distances',()=>{
 const tracks=JSON.parse(readFileSync(new URL('./tracks.json',import.meta.url),'utf8'))
 try{
  for(const c of courses){
   loadCourse(c)
   assert.ok(Math.abs(tracks[c.id]-length)<.0001,c.name+' needs npm run tracks')
  }
 }finally{loadCourse(courses[0])}
})

import {partyImpact,signedSpeed,reverseLimit} from './driving.js'
test('a held brake stops, a fresh S reverses, W brakes before driving forward',()=>{
 const c=Object.assign(newDriver(),{v:30,gear:3})
 run(c,['s'],120)
 const stop=c.distance
 run(c,['s'],30)
 assert.equal(c.distance,stop)
 assert.equal(c.v,0)
 run(c,[],1)
 run(c,['s','shift'],120)
 assert.equal(c.gear,-1)
 assert.equal(signedSpeed(c),-reverseLimit)
 assert.ok(!c.boost&&c.distance<stop)
 run(c,['w'],8)
 assert.ok(signedSpeed(c)<0&&c.v<reverseLimit)
 run(c,['w'],60)
 assert.ok(signedSpeed(c)>0&&c.gear>=1)
})
test('reversing from the grid steers and never scores an extra lap',()=>{
 const c=newDriver()
 run(c,['s','a'],48)
 assert.ok(c.x<0&&c.distance<0&&c.gear===-1)
 run(c,['w'],90)
 assert.ok(c.distance>0)
 assert.equal(c.lapTimes.length,0)
})
test('party impacts transfer speed, separate cars and respect the road edge',()=>{
 const c=Object.assign(newDriver(),{distance:120,v:48,combo:3})
 partyImpact(c,{dx:0,dv:-17,back:1.5,hard:true})
 assert.equal(c.distance,118.5)
 assert.equal(c.v,31)
 assert.equal(c.combo,0)
 const [left]=limits(c.distance,-1)
 c.x=left+.1
 partyImpact(c,{dx:-.5,dv:0,back:0,hard:false})
 assert.equal(c.x,left)
 assert.equal(c.v,31)
})

test('both routes remain continuous with enough clearance across every fork',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   const {fork,span,side}=layout
   let prior=roadPoint(fork,side*4.75)
   for(let i=1;i<=span;i++){
    const d=fork+i
    const upper=roadPoint(d,side*4.75)
    const lower=roadPoint(d,-side*4.75)
    const delta=upper.p.distanceTo(prior.p)
    assert.ok(delta>.3&&delta<1.9,c.id+' discontinuity at '+i)
    if(Math.hypot(upper.p.x-lower.p.x,upper.p.z-lower.p.z)<9){
     assert.ok(upper.p.y-lower.p.y>6,c.id+' low overpass at '+i)
    }
    prior=upper
   }
  }
 }finally{loadCourse(courses[0])}
})

test('raised roads overlap with clearance, merge smoothly and constrain impacts',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   const {fork,cut}=layout
   for(const lip of jumps)assert.ok(!forked(lip)&&!dirt(lip))
   const {span,side,offset}=layout,mid=fork+span/2
   const upper=roadPoint(mid,4*side),lower=roadPoint(mid,-4*side)
   assert.equal(upper.up.y<0,c.id==='moon')
   const separation=Math.hypot(upper.p.x-lower.p.x,upper.p.z-lower.p.z)
   if(offset<0)assert.ok(upper.p.y-lower.p.y>=10&&separation<=1.01,c.id)
   else assert.ok(upper.p.y-lower.p.y>5&&separation>12,c.id)
   for(const d of [fork,fork+span]){
    assert.ok(roadPoint(d-.1,side*4).p.distanceTo(roadPoint(d+.1,side*4).p)<.4,c.id)
   }
   for(const x of [-4,4]){
    const car=Object.assign(newDriver(),{x,distance:length+fork+150})
    partyImpact(car,{dx:-x*2,dv:0,back:0,hard:false})
    assert.equal(Math.sign(car.x),Math.sign(x))
   }
   const [lo,hi]=limits(cut+50,-4)
   assert.ok(lo< -4&&hi> -4&&hi<0)
   assert.ok(narrowing(cut+80)>0||extraWidth(cut+80)>0)
  }
 }finally{loadCourse(courses[0])}
})

test('each shortcut rewards precision and breakaway screens only pay once per crossing',()=>{
 try{
  for(const c of courses){
   loadCourse(c)
   const cross=(d,x)=>{
    const car=Object.assign(newDriver(),{distance:d-.1,x,v:40,gear:3})
    run(car,['w'],1)
    return car
   }
   for(const [offset,x] of deckGates){
    const d=layout.fork+offset
    assert.equal(cross(d,x).nitro,41,c.id)
    assert.ok(cross(d,layout.side*(Math.abs(x)>4?1.6:8)).v<32,c.id)
   }
   const mark=layout.cut+5,car=cross(mark,-4)
   assert.equal(car.nitro,47,c.id)
   assert.ok(car.smash>0)
   car.distance=mark-.1
   run(car,['w'],1)
   assert.equal(car.nitro,47)
   assert.equal(cross(mark,2).nitro,35)
   const patch=patchAt(layout.cut+45)
   if(patch)assert.ok(cross(layout.cut+45,patch.x).v<cross(layout.cut+45,4).v)
  }
 }finally{loadCourse(courses[0])}
})

test('all eight motors reach identical straight-line limits with and without nitro',()=>{
 for(const type of Object.keys(models))for(const boost of [false,true]){
  const c=Object.assign(newDriver(type),{v:240/3.6-(boost?0:1),gear:5,nitro:100})
  for(let i=0;i<60;i++){
   c.distance=0
   driveCar(c,new Set(boost?['w','shift']:['w']),1/60)
  }
  assert.equal(c.v,(boost?280:240)/3.6,type)
  if(boost){
   for(let i=0;i<90;i++){
    c.distance=0
    driveCar(c,new Set('w'),1/60)
   }
   assert.equal(c.v,240/3.6,type)
  }
 }
})
test('standing burnout holds the grid, analog inputs scale acceleration and steering',()=>{
 const c=newDriver()
 run(c,['w',' '],30)
 assert.ok(c.wheelspin>.95&&c.distance===0&&c.nitro===35)
 const half=Object.assign(new Set(),{axis:.35,gas:.5})
 const full=newDriver()
 for(let i=0;i<60;i++)driveCar(c,half,1/60)
 run(full,['w','d'],60)
 assert.ok(c.v>full.v*.48&&c.v<full.v*.53&&c.steer>.34&&c.steer<.36)
 assert.ok(c.wheelspin<.01&&c.transfer<0)
 const v=c.v
 driveCar(c,Object.assign(new Set(),{brake:.5}),1/60)
 assert.ok(Math.abs((v-c.v)*60-8)<.001)
})
test('brief countersteer reduces angle without throwing the car out of a bend',()=>{
 for(const [distance,v,inside,outside] of [[1510,36,'a','d'],[1620,32,'a','d'],[2140,39,'d','a'],[2910,36,'d','a']]){
  for(const type of Object.keys(models))for(const hand of [false,true]){
   const c=Object.assign(newDriver(type),{distance,furthest:distance,v,gear:3})
   const label=[distance,type,hand].join(' ')
   let entry
   for(let i=0;i<216;i++){
    const counter=i>=72&&i<96
    const keys=new Set(['w',counter?outside:inside])
    if(i<(hand?98:52))keys.add(' ')
    driveCar(c,keys,1/120)
    if(i===71)entry=c.angle
    if(i===95)assert.ok(c.angle<entry-8&&c.slip*(inside==='d'?1:-1)>.25,label)
    assert.ok(!c.contact&&Math.abs(c.x)<3,label)
   }
   assert.ok(c.driftPoints>0&&c.angle>20,label)
  }
 }
})
test('a handbrake transfer preserves unbanked points through zero slip',()=>{
 const c=Object.assign(newDriver(),{v:37,gear:3,distance:60})
 run(c,['w','d',' '],31)
 const points=c.driftPoints
 run(c,['w','a',' '],31)
 assert.ok(points>36&&c.slip<-.8&&c.score===0&&c.driftPoints>points)
 run(c,['d'],12);run(c,['w'],23)
 assert.ok(c.score>points&&c.combo===1)
})
test('standing acceleration and braking stay consistent at common update rates',()=>{
 for(const hz of [60,120,144]){
  const c=newDriver()
  while(c.v<100/3.6&&c.time<5)driveCar(c,new Set('w'),1/hz)
  assert.ok(c.time>4&&c.time<4.3)
  Object.assign(c,{distance:0,v:100/3.6})
  for(let i=0;i<hz*2;i++)driveCar(c,new Set('s'),1/hz)
  assert.ok(c.v===0&&c.distance>23&&c.distance<25)
 }
})
