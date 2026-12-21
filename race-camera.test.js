import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Object3D} from 'three'
import {courses} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {raceCamera,raceSpeedPass} from './race-camera.js'

loadCourse(courses[0])
function setup(view='chase'){
 const camera=new PerspectiveCamera(60,16/9,.08,440)
 const player=new Object3D(),car=newDriver(),drive=raceCamera()
 const prefs={fov:66,shake:true,dynamics:100}
 function tick(mode='race',reduced=false,dt=1/60){
  drive(camera,player,car,view,mode,dt,prefs,reduced)
  return camera.fov
 }
 return {camera,car,tick,prefs}
}

test('impact response scales with contact, respects shake and leaves speed unchanged',()=>{
 const run=(shake,loss,mass)=>{
  const {camera,car,tick,prefs}=setup()
  prefs.shake=shake
  car.v=35
  tick()
  car.spec={...car.spec,mass}
  car.hit=.3
  car.v-=loss
  tick()
  assert.equal(car.v,35-loss)
  return camera.quaternion.clone()
 }
 // Keep the pre-existing track shake identical across each pair.
 assert.ok(run(true,20,1340).angleTo(run(true,20,400))>.005)
 assert.ok(run(true,1,1340).angleTo(run(true,1,400))<.00001)
 assert.ok(run(false,20,1340).angleTo(run(false,20,400))<.00001)
})

test('race FOV follows speed and boost, respects pause, comfort and replays',()=>{
 for(const view of ['chase','hood','bumper']){
  const {tick,car,prefs}=setup(view)
  assert.equal(tick(),prefs.fov)
  car.v=65
  for(let i=0;i<60;i++)tick()
  const cruise=tick()
  assert.ok(cruise>prefs.fov+4)
  car.boost=true
  for(let i=0;i<60;i++)tick()
  const boost=tick()
  assert.ok(boost>cruise+3&&boost<=prefs.fov+14)
  assert.equal(tick('paused'),boost)
  assert.equal(tick('race',true),prefs.fov)
  prefs.dynamics=0
  assert.equal(tick(),prefs.fov)
  prefs.dynamics=100
  assert.equal(tick('replay'),prefs.fov)
 }
})

test('chase inertia pulls back under throttle and compresses on braking',()=>{
 const a=setup(),b=setup()
 a.car.v=b.car.v=34
 a.tick()
 b.tick()
 b.prefs.dynamics=0
 for(const sign of [1,-1]){
  for(let i=0;i<30;i++){
   a.car.v=b.car.v+=sign*.32
   a.tick()
   b.tick()
  }
  const delta=a.camera.position.clone().sub(b.camera.position)
  delta.applyQuaternion(b.camera.quaternion.clone().invert())
  assert.ok(sign*delta.z>.25)
 }
})

test('gear and landing pulses settle and respect camera shake',()=>{
 const {camera,tick,car,prefs}=setup('hood')
 car.v=30
 tick()
 const rest=camera.rotation.x
 car.gear=2
 assert.ok(tick()>prefs.fov)
 assert.ok(camera.rotation.x<rest)
 for(let i=0;i<15;i++)tick()
 assert.equal(camera.rotation.x,rest)
 car.landing=.115
 tick()
 assert.ok(camera.rotation.x<rest)
 prefs.shake=false
 tick()
 assert.equal(camera.rotation.x,rest)
})

test('disabling nitro streaks preserves bloom without altering boost state',()=>{
 const draws=[]
 const renderer={compileAsync:async()=>{},render:scene=>draws.push(scene),getDrawingBufferSize:s=>s.set(800,600),setRenderTarget(){}}
 const draw=raceSpeedPass(renderer),car={v:70,cam:{kick:1}}
 draw('road',null,car,0,true,false)
 assert.deepEqual(draws,['road'])
 draw('road',null,car,.2,true,false)
 assert.equal(draws[2].material.uniforms.boost.value,0)
 assert.equal(draws[2].material.uniforms.bloom.value,.2)
 draw('road',null,car,0,true,true)
 assert.ok(draws[4].material.uniforms.boost.value>1)
 assert.equal(car.cam.kick,1)
})
