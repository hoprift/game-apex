import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {courses,selectCourse} from '../../route.js'
import {roadFinish} from '../../road-fx.js'
import {smoke} from '../../smoke.js'

test('road feedback follows the active circuit and sector',()=>{
 try{
  for(const [zone,finish] of [[0,'asphalt'],[1,'ice'],[9,'wet']]){
   const track=courses.find(c=>c.zone===zone)
   selectCourse(track)
   const {start,end}=track.sector
   assert.equal(roadFinish({distance:(start+end)/2,x:0,time:1}),finish)
  }
 }finally{selectCourse(courses[0])}
})

test('boost, landing and drift reuse the sprite budget and clear on reset',()=>{
 const scene=new Scene()
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 let update
 try{update=smoke(scene)}finally{delete globalThis.document}
 const visible=()=>scene.children.filter(p=>p.visible)
 const car={v:55,distance:10,x:0,time:1,slip:0,wheelspin:0,yaw:0,boost:false,landing:0}
 update(car,1/60,false)
 assert.equal(visible().length,0)
 car.boost=true
 update(car,1/60,false)
 assert.equal(visible().length,6)
 assert.ok(visible().every(p=>p.material.color.getHex()===0x42caff))
 car.landing=.2
 update(car,1/60,false)
 assert.equal(visible().length,16)
 car.slip=.9
 for(let i=0;i<180;i++)update(car,1/60,false,.6)
 assert.ok(visible().length>0&&visible().length<=30)
 update(car,0,true)
 assert.equal(visible().length,0)
 assert.equal(scene.children.length,76)
})
