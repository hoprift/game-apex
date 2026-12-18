import {test} from 'node:test'
import assert from 'node:assert/strict'
import {length} from './route.js'
import {finishField,finishTimeLabel,partyOrder} from './finish-order.js'
import {mapRoute,drawMarkers,placeFlag} from './race-feedback.js'

test('solo difficulty affects race pace and keeps the original pace on medium',()=>{
 const time=difficulty=>finishField([{i:2,d:23,x:-4.5,speed:0,difficulty}],0,650)()[0].finish
 assert.ok(time('easy')>time('medium'))
 assert.equal(time('medium'),time(undefined))
 assert.ok(time('medium')>time('hard'))
 assert.deepEqual(finishField([],60,length)(),[])
})

test('solo podium finishes trailing cars without modifying the replay',()=>{
 const bots=[
  {i:0,d:length+8,x:-3,speed:45,finish:59.8},
  {i:1,d:length-15,x:3,speed:45,finish:0},
  {i:2,d:length-100,x:-3,speed:30,finish:0}
 ]
 const original=structuredClone(bots)
 const settle=finishField(bots,60,length)
 assert.equal(settle(1)[1].finish,0)
 const result=settle()
 assert.equal(result[0].finish,59.8)
 assert.ok(result[1].finish>60&&result[1].finish<result[2].finish)
 assert.deepEqual(bots,original)
 assert.deepEqual(result,finishField(bots,60,length)())
})

test('party table preserves server placement and cumulative scores',()=>{
 const car={type:'pickup',plate:'RACE'}
 const room={points:[10,8],players:[
  {id:1,place:2,time:90,points:18},
  {id:2,place:1,time:86,points:15,car:{type:'coupe'}},
  {id:3,place:null}
 ]}
 const rows=partyOrder(room,1,car)
 assert.deepEqual(rows.map(p=>[p.place,p.time,p.earned,p.points,p.mine]),[[1,86,10,15,false],[2,90,8,18,true]])
 assert.equal(rows[1].car,car)
 assert.equal(room.players[0].place,2)
 assert.equal(finishTimeLabel(59.9998),'1:00.000')
 assert.equal(finishTimeLabel(90.002),'1:30.002')
 assert.equal(finishTimeLabel(null),'—')
})

test('start flag stays inside the minimap and points at distance zero',()=>{
 for(const x of [20,200,380])for(const y of [19,115,211]){
  const flag=placeFlag([[x,y],[200,100]])
  assert.deepEqual([flag.x,flag.y],[x,y])
  assert.ok(flag.cx>=23&&flag.cx<=377&&flag.cy>=18&&flag.cy<=212)
 }
})

test('minimap keeps packed racers on the route and skips disconnected racers',()=>{
 const positions=[]
 const ctx={beginPath(){},arc(x,y){positions.push([x,y])},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){}}
 const route=mapRoute(p=>p)
 const path=route.trace(ctx)
 path.moveTo(100,112)
 path.lineTo(300,112)
 path.lineTo(300,180)
 const pack=[200,200,201,202,203,204].map((x,i)=>({mesh:{position:[x,114]},gone:i===0}))
 drawMarkers(ctx,route.marker,pack,{position:[200,112]})
 assert.deepEqual(positions,[[200,112],[201,112],[202,112],[203,112],[204,112]])
 assert.deepEqual(route.marker([298,155]),[300,155])
})

test('minimap follows diagonal branches without connecting separate paths',()=>{
 const route=mapRoute(p=>p)
 const path=route.trace({moveTo(){},lineTo(){}})
 path.moveTo(0,0)
 path.lineTo(100,0)
 path.moveTo(100,100)
 path.lineTo(100,100)
 path.lineTo(200,200)
 assert.deepEqual(route.marker([149,151]),[150,150])
 assert.deepEqual(route.marker([100,30]),[100,0])
})
