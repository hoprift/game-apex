import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newDriver,driveCar} from './driving.js'
import {offlineField} from './stunts.js'
import {limits} from './route.js'
import {driftDisplay} from './drift-display.js'

test('a clean transfer banks the extra half of its points only on release',()=>{
 const c=Object.assign(newDriver(),{v:37,gear:3,distance:60})
 function run(keys,count){
  const held=new Set(keys)
  for(let i=0;i<count*2;i++)driveCar(c,held,1/120)
 }
 run('wd ',31)
 run('wa ',31)
 assert.equal(c.switches,1)
 assert.equal(c.score,0)
 assert.equal(c.styleCue,'switch')
 const points=c.driftPoints
 run('d',12)
 run('w',23)
 assert.ok(c.score>=Math.floor(points*1.5))
 assert.equal(c.switches,0)
})

test('Kern pays for a clean drifting pass once and rejects a collision',()=>{
 for(const contact of [false,true]){
  const c=Object.assign(newDriver(),{distance:60,v:40,slip:.7,driftPoints:14,contact})
  const other={d:60.1,x:4,speed:30}
  offlineField(c,[other],300)
  c.distance+=.2
  offlineField(c,[other],300)
  offlineField(c,[other],300)
  assert.equal(c.score,contact?0:150)
 }
})

test('wall drift uses clearances, cooldown, storage cap and actual slip',()=>{
 for(const slip of [0,.5]){
  const c=Object.assign(newDriver(),{distance:60,v:40,slip,driftPoints:14,nitro:96})
  for(let i=0;i<80;i++){
   c.x=limits(c.distance,0)[1]-.2
   c.time+=1/120
   c.distance+=40/120
   offlineField(c,[],300)
  }
  assert.equal(c.nitro,slip?100:96)
  if(slip)assert.equal(c.wallGain,4)
 }
})

test('perfect charge lights up pink, style cues do not retrigger on replay',()=>{
 const render=driftDisplay(),calls=[]
 const c={time:1,styleAt:1,styleCue:'pass',onCue:(...a)=>calls.push(a)}
 assert.equal(render(c,1,true,true).color,'#49efff')
 assert.equal(render(c,2,true,true).color,'#ffca38')
 c.precision=.5
 assert.equal(render(c,2,true,true).color,'#ff508e')
 assert.equal(render(c,2,false,true).light,null)
 assert.deepEqual(calls,[['driftStyle','pass']])
})
