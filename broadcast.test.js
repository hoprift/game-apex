import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {courses,selectCourse,point,length} from './route.js'
import {broadcast,flyover} from './broadcast.js'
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

test('close finishes slow to 20%, frame both cars and preserve the original tape',()=>{
 for(const aspect of [16/9,9/16]){
  const film=broadcast(),me={x:4,v:60},rival={x:-4,speed:60}
  for(let i=0;i<=40;i++){
   me.distance=length-60+i*1.5
   rival.d=me.distance-9
   film.record(me,[rival],9+i/40,true)
  }
  film.finish({...me,lastLap:10})
  assert.equal(film.compare([10.201,0,undefined],.1),undefined)
  assert.equal(film.compare([10.1],.8),undefined)
  assert.equal(film.compare([10.2],.1,true).index,1)
  assert.equal(film.compare([9.98,10.05],.2,true).index,1)
  const cam=new PerspectiveCamera(60,aspect,.08,400)
  const meshes=[new Group(),new Group()]
  const positions=[]
  function sample(t){
   return film.replay(cam,t,meshes,(mesh,d,x)=>{
    positions[meshes.indexOf(mesh)]=d
    mesh.position.copy(point(d,x).p)
   })
  }
  const before=sample(film.freezeAt-.1)
  const frozen=sample(film.freezeAt)
  assert.ok(Math.abs(frozen.distance-before.distance-1.2)<.00001)
  assert.ok(Math.abs(positions[1]-length-1.2)<.00001)
  assert.deepEqual(sample(film.endAt),frozen)
  cam.updateMatrixWorld()
  for(const mesh of meshes){
   const {x,y,z}=mesh.position.clone().project(cam)
   assert.ok(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))<1)
  }
  assert.equal(rival.d,length-9)
  film.reset()
  assert.equal(film.duel,undefined)
 }
})
