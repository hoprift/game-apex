import test from 'node:test'
import assert from 'node:assert/strict'
import {bestLap,saveLap} from './records.js'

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
