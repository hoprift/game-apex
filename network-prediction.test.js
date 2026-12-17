import test from 'node:test'
import assert from 'node:assert/strict'
import {predictionWindow} from './network-prediction.js'

test('one acknowledged held control still drives ticks ahead of the snapshot',()=>{
 const window=predictionWindow()
 const held={gas:1}
 for(let i=0;i<12;i++)window.advance(held)
 const turns=[]
 window.reconcile(6,m=>turns.push(m))
 assert.equal(window.tick,12)
 assert.deepEqual(turns,Array(6).fill(held))
 window.reconcile(12,()=>assert.fail('confirmed input replayed'))
 assert.equal(window.tick,12)
})

test('network outage bounds prediction and preserves the exact tick of a turn',()=>{
 const window=predictionWindow()
 for(let i=1;i<=48;i++)assert.ok(window.advance(i))
 assert.equal(window.advance(49),false)
 const steps=[]
 window.reconcile(6,m=>steps.push(m))
 assert.deepEqual(steps,Array.from({length:24},(_,i)=>7+i))
 assert.equal(window.tick,30)
 window.reconcile(51,()=>assert.fail('late controls replayed'))
 assert.equal(window.tick,51)
})

test('resume and a new grid clear the previous prediction history',()=>{
 const window=predictionWindow()
 window.advance({gas:1})
 window.reset(17)
 assert.equal(window.tick,17)
 window.reconcile(18,()=>assert.fail('input from disconnected socket'))
 window.reset()
 assert.equal(window.tick,0)
})
