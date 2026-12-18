import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeControls} from '@kern/runtime'
import {expandInput,validInput} from '../party.mjs'

test('compact controls keep exact analog values and cannot bypass validation',()=>{
 const input={type:'input',race:1,seq:7,axis:-.123456789,gas:1,brake:0,hand:true,nitro:false,fire:-1}
 const unpack=m=>expandInput(JSON.parse(encodeControls(m,true)))
 assert.deepEqual(unpack(input),input)
 assert.ok(validInput(unpack(input),6))
 assert.ok(!validInput(unpack(input),7))
 assert.ok(!validInput(unpack({...input,axis:2}),6))
 assert.equal(expandInput(['i1',1]),null)
 assert.equal(expandInput(input),input)
})
