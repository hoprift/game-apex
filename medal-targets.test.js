import test from 'node:test'
import assert from 'node:assert/strict'
import {courses,length} from './route.js'
import {loadCourse} from './driving.js'
import {ghostPose} from './ghost.js'
import {medalTargets,developerGhost,raceGhost} from './medal-targets.js'

test('each medal reference is a full playable standing-start lap',()=>{
 for(const course of courses){
  loadCourse(course)
  const {id}=course
  const lap=developerGhost(id)
  const {diamond,gold,silver}=medalTargets(id)
  assert.ok(diamond<gold&&gold<silver,id)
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
