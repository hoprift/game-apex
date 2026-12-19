import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {courses,selectCourse,point,length} from './route.js'
import {flyover} from './broadcast.js'
import {introMs} from './race-timing.js'

test('intro shows the selected road and ends with the starting grid in frame',()=>{
 for(const course of courses){
  selectCourse(course)
  for(const aspect of [16/9,9/16]){
   const camera=new PerspectiveCamera(60,aspect,.08,440)
   for(const fraction of [0,.5,.6,.99]){
    const distance=flyover(camera,length,fraction*introMs/1000,true)
    camera.updateMatrixWorld()
    const target=point(distance).p.project(camera)
    assert.ok(Math.max(Math.abs(target.x),Math.abs(target.y),Math.abs(target.z))<1,course.id)
    assert.equal(distance===0,fraction>.5)
   }
  }
 }
})
