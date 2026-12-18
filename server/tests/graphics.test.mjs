import test from 'node:test'
import assert from 'node:assert/strict'
import {shadowBudget} from '../../graphics.js'

test('adaptive shadows wait for stable recovery after overload',()=>{
 let active=true
 const seen=[1,.8,.7,.8,.9,.95,.8].map(scale=>active=shadowBudget(active,scale))
 assert.deepEqual(seen,[true,true,false,false,false,true,true])
})
