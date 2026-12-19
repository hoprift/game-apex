import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scoreNotes,tireTexture,passStrength} from './forma-media/race-sounds.js'

test('drift stages and medals have rising distinct signatures',()=>{
 for(const [event,count] of [['stage',3],['medal',4]]){
  let top=0
  for(let i=1;i<=count;i++){
   const notes=scoreNotes(event,i)
   assert.ok(notes.at(-1)>top)
   top=notes.at(-1)
  }
 }
 assert.deepEqual(scoreNotes('medal','diamond'),scoreNotes('medal',4))
 for(const key of ['nearMiss','slingshot','doublePass','comeback','photoFinish','cleanLap'])
  assert.ok(scoreNotes('moment',key).every(Number.isFinite))
 for(const key of ['pass','switch','wall'])assert.ok(scoreNotes('driftStyle',key).length)
})
test('surface overrides and passing intensity follow contact and relative motion',()=>{
 assert.equal(tireTexture('wet','KIES'),tireTexture('wet'))
 assert.notEqual(tireTexture('asphalt','SAVANNE'),tireTexture('asphalt'))
 assert.notEqual(tireTexture('asphalt','KIES'),tireTexture('sand'))
 assert.equal(passStrength(-2,11),passStrength(2,-11))
 assert.ok(passStrength(2,20)>passStrength(2,1))
 assert.ok(passStrength(5,20)<passStrength(2,20))
})
