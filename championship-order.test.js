import {test} from 'node:test'
import assert from 'node:assert/strict'
import {championshipOrder} from './finish-order.js'

test('only the final ceremony uses overall points and the shared finish snapshot',()=>{
 const standings=[{id:'a',points:18,place:1,car:{type:'surf'}},{id:'b',points:20,place:2,car:{type:'coupe'}},{id:'c',points:20,place:3,car:{type:'hyper'}}]
 const room={series:[1,2],completed:1,players:[],standings}
 assert.equal(championshipOrder(null),null)
 assert.equal(championshipOrder(room),null)
 room.completed=2
 const order=championshipOrder(room,'c')
 assert.deepEqual(order.map(p=>[p.place,p.car.type,p.mine]),[[1,'coupe',false],[1,'hyper',true],[3,'surf',false]])
 assert.deepEqual(standings.map(p=>p.place),[1,2,3])
})
