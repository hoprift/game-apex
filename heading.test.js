import test from 'node:test'
import assert from 'node:assert/strict'
import {courses,selectCourse,turn,point,length} from './route.js'

test('fast steering curvature matches the full road frame on all courses',()=>{
 for(const course of courses){
  selectCourse(course)
  for(let i=-5;i<=205;i++){
   const d=length*i/200
   assert.equal(turn(d),Math.sin(point(d+9).angle-point(d-9).angle)/18)
  }
 }
})
