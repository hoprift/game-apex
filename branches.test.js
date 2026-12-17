import {courses,layout,drivingTurn} from './route.js'
import {loadCourse,newDriver,driveCar,advanceBots,brakeSpeed} from './driving.js'
import {blocks,length,halfWidth,narrowing,limits,widening,driveLimit,roadPoint} from './route.js'
import {chase} from './effects.js'
import * as T from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'

test('both lines stay drivable from the entry through the merge, with a finite chase camera',()=>{
 const camera=new T.PerspectiveCamera(63,16/9,.1,440)
 for(const c of courses){
  loadCourse(c)
  const {fork,span,cut}=layout
  const splits=[[fork,fork+span,0],[cut,cut+160,-1.6]]
  if(c.express)splits.push([183,258,9.5])
  for(const {center,span} of blocks())splits.push([center-span,center+span,0])
  for(const [a,b,divider] of splits)for(const side of [-1,1]){
   const x=divider===9.5?(side===1?14:4):side*4.4
   const info=c.id+' '+a+' '+side
   const car=Object.assign(newDriver(),{distance:a-15,x,v:31,gear:3})
   const bot={d:a-18,x,i:1,speed:32,gridD:a-200,style:(a===fork?side===layout.side:divider===9.5?side>0:side<0)?'risk':'blocker'}
   const ghost=newDriver()
   for(let frame=0;frame<3600&&(car.distance<b+10||bot.d<b+10);frame++){
    if(car.distance<b+10){
     const steer=drivingTurn(car.distance+car.v*.18,car.x)*car.v**2*.285+(car.x-x)*2.7+car.lateral*.35
     const keys=new Set(car.v>Math.min(49,brakeSpeed(car.distance+9,car.x))?'s':'w')
     if(Math.abs(steer)>1)keys.add(steer>0?'a':'d')
     driveCar(car,keys,1/120)
     chase(camera,car,1/120)
     assert.ok(Number.isFinite(camera.position.length()+camera.quaternion.length()),info)
    }
    if(bot.d<b+10){
     ghost.distance=bot.d-200
     advanceBots([bot],ghost,frame/120,1/120)
    }
    for(const [d,offset] of [[car.distance,car.x],[bot.d,bot.x]]){
     if(d>a+2&&d<b-2)assert.ok((offset-divider)*side>0,info+' at '+d+' x '+offset)
    }
   }
   assert.ok(car.distance>b&&bot.d>b,info)
  }
 }
})

test('wider approaches and town streets join the fixed decks and shortcuts smoothly',()=>{
 for(const c of courses){
  loadCourse(c)
  let wide=0
  for(let d=0;d<length;d++){
   const gain=widening(d)
   if(halfWidth-narrowing(d)===12)wide++
   assert.ok(Math.abs(gain-widening(d-1))<.08,c.id+' taper '+d)
   assert.ok(Math.abs(gain-widening(d+length))<1e-8)
  }
  assert.equal(halfWidth,12)
  assert.deepEqual(limits(0,0),[-10.9,10.9],c.id)
  assert.ok(wide>length/2,c.id)
  assert.equal(widening(layout.fork+50),0)
  assert.equal(widening(layout.cut+60),0)
  assert.equal(widening(c.sector.start),[4,5].includes(c.zone)?2.5:0,c.id)
  for(const {center} of blocks())for(const s of [-1,1]){
   const edge=limits(center,s*5)[s>0?1:0]
   assert.equal(edge,s*(driveLimit))
   assert.ok(roadPoint(center,edge).p.distanceTo(roadPoint(center,s*1.32).p)>8.5)
  }
 }
})
