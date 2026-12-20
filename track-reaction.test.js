import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createTrackReaction as trackReaction} from '@kern/runtime'
import {crowdBeat} from './forma-media/trackside.js'
import {breakables} from './breakables.js'
import {courses,length} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {offlineField} from './stunts.js'

test('only high speed impacts spread, stay inside one stack and trigger once',()=>{
 loadCourse(courses.find(c=>c.id==='alpine'))
 const cargo=breakables(new Group())
 const [a,b,c,d]=cargo.objects
 const driver={v:50,distance:a.d,x:a.x,lift:0}
 let chains=0
 const draw=t=>cargo.draw(t,driver.distance,[driver],null,()=>chains++)
 draw(1);draw(1.05)
 assert.equal(chains,1)
 assert.ok(a.hit<b.hit&&b.hit<c.hit&&a.speed>b.speed)
 assert.equal(d.hit,null)
 driver.distance+=550
 draw(11)
 assert.equal(a.hit,null)
 cargo.reset()
 driver.v=10;driver.distance=a.d;driver.x=a.x+Math.sign(a.x)*.5
 draw(12)
 assert.equal(a.hit,12)
 assert.equal(b.hit,null)
 assert.equal(chains,1)
})

test('the crowd responds to a pass in a staggered wave, respecting cooldown and reduced motion',()=>{
 const sounds=[],r=trackReaction(s=>sounds.push(s))
 r.frame(4,3,20,3000,true,false)
 const pass=r.frame(4.5,2,43,3000,true,false)
 assert.equal(pass.strength,.68)
 assert.equal(sounds.length,1)
 assert.ok(crowdBeat(0,.25,1,0,0,0)>crowdBeat(0,.25,1,3,19,0))
 assert.equal(crowdBeat(100,.5,1,0,0,0),0)
 assert.equal(r.frame(5,2,60,3000,true,true).age,Infinity)
 r.reset()
 r.frame(4,3,20,3000,false,false)
 assert.equal(sounds.length,1)
})

test('a late drift into first gets both moments once on the final lap',()=>{
 loadCourse(courses.find(c=>c.id==='rio'))
 for(const laps of [1,2]){
  const c=Object.assign(newDriver(),{time:40,distance:length-100,v:50,x:0,slip:.6,driftPoints:60})
  const b={id:1,d:c.distance+1,x:4,speed:30}
  offlineField(c,[b],length*laps)
  c.distance+=2;c.time+=.1
  offlineField(c,[b],length*laps)
  c.time+=.1
  offlineField(c,[b],length*laps)
  assert.deepEqual(c.moments?.map(m=>m.key),laps===1?['driftPass','lateLead']:['driftPass'])
 }
})
