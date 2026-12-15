import test from 'node:test'
import assert from 'node:assert/strict'
import {bestLap,saveLap} from './records.js'
import {lapRecorder,ghostPose,loadGhost,saveGhost} from './ghost.js'

test('ghost follows lap time, including a flying start, reverse and airborne motion',()=>{
 const driver={type:'coupe',lapTimes:[60],lastLap:60,time:60,x:1,distance:2000}
 const recording=lapRecorder(driver,2000)
 Object.assign(driver,{time:60.1,distance:2006,x:2,yaw:.2,lift:1,airRoll:.3})
 recording.update()
 Object.assign(driver,{time:60.2,distance:2004})
 recording.update()
 const lap=recording.finish(55)
 const pose=ghostPose(lap,.05)
 assert.equal(pose.distance,3)
 assert.equal(pose.x,1.5)
 assert.equal(pose.lift,.5)
 assert.equal(pose.yaw,.1)
 assert.equal(pose.airRoll,.15)
 assert.equal(ghostPose(lap,.15).distance,5)
 assert.equal(ghostPose(lap,55).distance,2000)
 assert.equal(ghostPose(lap,55.01),undefined)
})

test('ghost storage separates modes and ignores stale or damaged traces',t=>{
 const store=new Map()
 mockStorage(t,{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)})
 const lap=lapRecorder({type:'rally',lapTimes:[]},2000).finish(67)
 saveGhost('rio',false,lap)
 assert.deepEqual(loadGhost('rio',false,2000,67),lap)
 assert.equal(loadGhost('rio',true,2000),undefined)
 assert.equal(loadGhost('rio',false,2000,62),undefined)
 assert.equal(loadGhost('rio',false,2100,67),undefined)
 saveGhost('rio',true,{...lap,frames:[[],[]]})
 assert.equal(loadGhost('rio',true,2000),undefined)
 mockStorage(t,{getItem(){throw Error()},setItem(){throw Error()}})
 saveGhost('rio',false,lap)
 assert.equal(loadGhost('rio',false,2000,67),undefined)
})

function mockStorage(t,value){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
 t.after(()=>{
  if(original)Object.defineProperty(globalThis,'localStorage',original)
  else delete globalThis.localStorage
 })
}

test('classic solo records survive reloads and only improve per course',async t=>{
 const store=new Map()
 mockStorage(t,{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)})
 assert.equal(bestLap('rio'),undefined)
 assert.equal(saveLap('rio',81.23,false,false).improved,true)
 assert.equal(saveLap('rio',85,false,false).improved,false)
 assert.equal(saveLap('rio',80,false,false).previous,81.23)
 saveLap('rio',44,false,true)
 saveLap('rio',43,true,false)
 saveLap('rio',39,true,true)
 saveLap('sole',65,false,false)
 const reload=await import('./records.js?reload')
 assert.equal(reload.bestLap('rio'),80)
 assert.equal(reload.bestLap('sole'),65)
})

test('unavailable storage does not interrupt a race or announce a record',t=>{
 mockStorage(t,{getItem(){throw Error()},setItem(){throw Error()}})
 assert.equal(bestLap('rio'),undefined)
 assert.equal(saveLap('rio',80,false,false),undefined)
})
