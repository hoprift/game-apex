import test from 'node:test'
import assert from 'node:assert/strict'
import {medalProgress} from './medal-progress.js'

test('solo medals persist per course, upgrade once and use the best classic lap',()=>{
 const values=new Map()
 const targets={bronze:90,silver:80,gold:70,diamond:65.123}
 const run=(laps,action=false)=>medalProgress(values,'rio',laps,action,targets)
 assert.equal(run([NaN]).level,0)
 assert.equal(run([]).level,0)
 assert.equal(run([90.001]).level,0)
 assert.equal(run([91],true).level,0)
 assert.deepEqual(run([90]),{previous:0,level:1,best:90})
 assert.equal(run([55],true).level,1)
 assert.equal(run([80]).level,2)
 assert.equal(run([72,70]).level,3)
 assert.equal(run([65.1229]).level,3)
 assert.deepEqual(run([65.122]),{previous:3,level:4,best:65.122})
 assert.deepEqual(run([60]),{level:4})
 assert.deepEqual(run([85]),{level:4})
 assert.deepEqual(run(),{level:4})
 assert.equal(medalProgress(values,'sole').level,0)
})
