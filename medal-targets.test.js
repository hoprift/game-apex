import test from 'node:test'
import assert from 'node:assert/strict'
import {courses,length} from './route.js'
import {loadCourse} from './driving.js'
import {medalProgress} from './medal-progress.js'
import {ghostPose} from './ghost.js'
import {medalTargets,loadReference,developerGhost,raceGhost} from './medal-targets.js'

test('each medal reference is a full playable lap',async()=>{
 for(const course of courses){
  loadCourse(course)
  const {id}=course
  await loadReference(id)
  const lap=developerGhost(id)
  const {diamond,gold,silver,bronze}=medalTargets(id)
  assert.ok(diamond<gold&&gold<silver&&silver<bronze,id)
  assert.equal(lap.time,diamond)
  assert.ok(Math.abs(lap.length-length)<.01,id)
  assert.equal(ghostPose(lap,0).distance,0)
  assert.ok(Math.abs(ghostPose(lap,diamond).distance-length)<.01,id)
  for(let i=1;i<lap.frames.length;i++){
   const [time,d]=lap.frames[i]
   const [prev,start]=lap.frames[i-1]
   assert.ok(time>prev&&time-prev<=110,id)
   assert.ok(Math.abs(d-start)<=900,id)
   assert.ok(Object.values(ghostPose(lap,(prev+time)/2000)).every(Number.isFinite),id)
  }
  assert.ok(raceGhost(id,length)?.developer)
  assert.ok(raceGhost(id,length,{time:gold})?.developer)
  assert.equal(raceGhost(id,length+10),undefined)
  for(const time of [silver,diamond-.001]){
   const personal={time}
   assert.equal(raceGhost(id,length,personal),personal)
  }
 }
})

test('each course awards the displayed thresholds and requires beating Diamond',()=>{
 for(const {id} of courses){
  const targets=medalTargets(id)
  const {diamond,gold,silver,bronze}=targets
  const level=time=>medalProgress(new Map(),id,[time],false,targets).level
  assert.equal(level(bronze+.001),0,id)
  assert.equal(level(bronze),1,id)
  assert.equal(level(silver),2,id)
  assert.equal(level(gold),3,id)
  assert.equal(level(diamond),3,id)
  assert.equal(level(diamond-.001),4,id)
 }
})
