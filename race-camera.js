import {raceComposite} from './race-composite.js'
import {vehicleImpact} from '@kern/runtime'
import {MathUtils} from 'three'
import {chase,mountedCamera,speedPass} from './effects.js'

const {damp,clamp,smoothstep}=MathUtils

// Keep presentation state local. The simulation may replace or reconcile the
// driver at any time, and an impact must never become a full braking impulse.
export function raceCamera(){
 let previous,speed,load=0,gear,shiftTime=1,hit=0,shock=0
 const intact={engine:1,steering:1,chassis:1}
 const lens={fov:60,shake:true}
 return (camera,player,car,view,mode,dt,prefs,reduced)=>{
  const driving=mode==='race'||mode==='paused'
  const mounted=driving&&view!=='chase'
  const amount=driving&&!reduced?prefs.dynamics/100:0
  const step=mode==='race'?dt:0
  if(previous!==car||!driving){
   previous=car
   speed=car.v
   gear=car.gear
   load=0
   shiftTime=1
   hit=car.hit
   shock=0
  }
  if(step>0){
   // Estimate a single camera impulse from the speed lost at contact.
   // Never persist damage or feed it back into the authoritative race.
   shock*=Math.exp(-14*step)
   if(car.hit>hit&&speed>car.v&&car.spec?.mass){
    const side=car.wallSide<0?'left':car.wallSide>0?'right':'front'
    const condition=vehicleImpact(intact,car.spec.mass,speed-car.v,side)
    shock=Math.max(shock,1-condition.chassis)
   }
   hit=car.hit
   const acceleration=car.air||car.hit>0?0:clamp((car.v-speed)/step,-30,22)
   load=damp(load,acceleration/(acceleration<0?30:22),10,step)
   if(gear>0&&car.gear>0&&gear!==car.gear&&car.v>8)shiftTime=0
   gear=car.gear
   speed=car.v
   shiftTime+=step
  }
  lens.shake=prefs.shake&&!reduced
  lens.fov=prefs.fov
  chase(camera,car,step,lens)
  if(mounted)mountedCamera(camera,player,car,view,lens.shake)
  if(!amount)return

  // Forma supplies a smoothed speed/boost envelope. Treat the user's FOV as
  // the resting lens and taper the extra angle on wide and portrait views.
  const scale=amount*(mounted?.78:1)*(camera.aspect<1?.75:1)
  const change=clamp(car.cam.fov*.62+1.6*load,-1.6,14)
  camera.fov=prefs.fov+change*scale*(1-.65*smoothstep(prefs.fov,78,110))
  camera.updateProjectionMatrix()
  // Rigid mounts may pitch, but cannot move through the bonnet.
  if(!mounted)camera.translateZ(scale*load*.42)
  const shift=lens.shake&&shiftTime<.18?Math.sin(shiftTime*2*Math.PI/.18)*Math.exp(-shiftTime*10):0
  const landing=lens.shake?Math.sin(clamp(car.landing/.23,0,1)*Math.PI):0
  camera.rotateX(scale*(.012*load-.016*shift-.017*landing-(lens.shake?.024*shock:0)))
  camera.translateY(-scale*(.038*shift+(mounted?.046:.065)*landing))
 }
}

// Reuse the Forma radial streak pass. Fade in with road speed, leaving the
// bloom profile intact when streaks are disabled.
export function raceSpeedPass(renderer){
 const draw=speedPass(renderer)
 let composite
 const frame={cam:{kick:0}}
 return (scene,camera,car,bloom,enabled,streaks,style)=>{
  frame.time=car.time
  frame.v=car.v
  frame.slip=car.slip
  frame.cam.kick=streaks?car.cam.kick*(.48+.65*smoothstep(car.v,9,65)):0
  if(enabled&&style?.ao){
   composite??=raceComposite(renderer)
   composite(scene,camera,frame,style)
  }else draw(scene,camera,frame,bloom,enabled)
 }
}
