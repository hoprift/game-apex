import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planRaceDuel} from '@kern/runtime'

function scenario(style,x=0){
 const bot={d:500,x,speed:45},rival={d:520,x:0,speed:42}
 const field=[bot,rival],player={distance:240,x:0,v:30}
 const row=new Float64Array(32)
 row.set([500,x,45,style,1,0,0,0,0,60,-7,7])
 row[15]=1.75;row[28]=1
 return {row,bot,field,player,step:()=>planRaceDuel(row,bot,field,player,3000,3000)}
}

test('inside pass respects occupied corridors, junctions and cars alongside',()=>{
 const {row,field,step}=scenario(0,1)
 row[6]=.012
 step()
 assert.ok(row[21]&&row[22]<-3)
 row[21]=0
 field.push({d:523,x:-3.5,speed:36})
 step()
 assert.ok(row[21]&&row[22]>3)
 row[22]=5
 step()
 assert.equal(row[22],5)
 row[21]=0
 field.push({d:498,x:3.5,speed:44})
 step()
 assert.equal(row[21],0)
})

test('attacks spend existing nitro, the tactician protects a sprint reserve',()=>{
 const attack=scenario(0,3.5),save=scenario(3,3.5)
 attack.step();save.step()
 assert.equal(attack.row[15]+attack.row[16],1.75)
 assert.ok(attack.row[16]>0)
 assert.equal(save.row[15],1.75)
 const distant=scenario(0,3.5)
 distant.player.distance=1500
 distant.step()
 assert.deepEqual(distant.row,attack.row)
})

test('drifter earns an exit burst from a sustained slide, interrupted by jumps',()=>{
 for(const air of [0,1]){
  const {row,step,field}=scenario(4)
  field.pop()
  row[6]=.014
  for(let i=0;i<65;i++){row[13]=i===42?air:0;step()}
  row[6]=0
  step()
  assert.equal(row[16],air?0:.48)
 }
})
