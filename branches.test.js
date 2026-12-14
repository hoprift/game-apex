import {courses,layout,drivingTurn} from './route.js'
import {loadCourse,newDriver,driveCar,advanceBots,brakeSpeed} from './driving.js'
import {islands} from './sole-map.js'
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
  if(c.id==='sole')for(const {center,span} of islands)splits.push([center-span,center+span,0])
  for(const [a,b,divider] of splits)for(const side of [-1,1]){
   const x=divider===9.5?(side===1?14:4):side*4.4
   const info=c.id+' '+a+' '+side
   const car=Object.assign(newDriver(),{distance:a-15,x,v:31,gear:3})
   const bot={d:a-18,x,i:1,speed:32,gridD:a-200,style:(a===fork?side===layout.side:divider===9.5?side>0:side<0)?'risk':'blocker'}
   const ghost=newDriver()
   for(let frame=0;frame<1800&&(car.distance<b+10||bot.d<b+10);frame++){
    if(car.distance<b+10){
     const steer=drivingTurn(car.distance+car.v*.18,car.x)*car.v**2*.285+(car.x-x)*2.7+car.lateral*.35
     const keys=new Set(car.v>Math.min(49,brakeSpeed(car.distance+9,car.x))?'s':'w')
     if(Math.abs(steer)>1)keys.add(steer>0?'a':'d')
     driveCar(car,keys,1/60)
     chase(camera,car,1/60)
     assert.ok(Number.isFinite(camera.position.length()+camera.quaternion.length()),info)
    }
    if(bot.d<b+10){
     ghost.distance=bot.d-200
     advanceBots([bot],ghost,frame/60,1/60)
    }
    for(const [d,offset] of [[car.distance,car.x],[bot.d,bot.x]]){
     if(d>a+2&&d<b-2)assert.ok((offset-divider)*side>0,info+' at '+d+' x '+offset)
    }
   }
   assert.ok(car.distance>b&&bot.d>b,info)
  }
 }
})
