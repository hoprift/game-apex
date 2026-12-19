import * as T from 'three'
import {point} from './route.js'
import {introMs} from './race-timing.js'
const {smoothstep,lerp}=T.MathUtils
// Orbit around the customized car, blending into the live chase pose at the start.
export function showcase(cam,driver,mode,t){
 const intro=mode==='count'
 const result=mode==='end'
 const blend=intro?smoothstep(t,.12,2.4):0
 const angle=result?(driver.x>0?-1:1)*(2.38+.27*Math.sin(t*.51)):(.92+.055*Math.sin(t*.62))*(1-blend)
 const back=Math.max(6.7,5.75/cam.aspect)
 const local=new T.Vector3(back*Math.sin(angle),result?2.16:1.55+blend*1.1,back*Math.cos(angle))
 const {p,q}=point(driver.distance,driver.x)
 const target=p.clone()
 target.y+=.78
 const position=p.add(local.applyQuaternion(q))
 const look=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(position,target,new T.Vector3(0,1,0)))
 cam.position.lerpVectors(position,cam.position.clone(),blend)
 cam.quaternion.slerpQuaternions(look,cam.quaternion.clone(),blend)
 cam.fov=lerp(cam.aspect<1?62:49,cam.fov,blend)
 cam.updateProjectionMatrix()
}

// Each shot uses a fixed road tangent so bends don't whip the camera around.
const shots=[[.14,78,55],[.48,-58,42],[.79,44,68]]
export function flyover(camera,length,time,intro=false){
 // Finish above the starting straight so the grid is visible before lights out.
 const progress=intro?time*1000/introMs:0
 const grid=progress>=.56
 const [fraction,side,height]=grid?[0,-13,15]:shots[intro?2:Math.floor(time/6)%shots.length]
 const d=length*fraction,u=grid?(progress-.56)/.44:time%6/6
 const {p,right,angle}=point(d)
 const forward=new T.Vector3(-Math.sin(angle),0,-Math.cos(angle))
 camera.position.copy(p).addScaledVector(right,side*(1-.28*u)).addScaledVector(forward,grid?-22+15*u:-64+66*u)
 camera.position.y=p.y+height-(grid?7:13)*u
 camera.lookAt(p.addScaledVector(forward,grid?6:24*u))
 camera.fov=camera.aspect<1?68:54
 camera.updateProjectionMatrix()
 return d
}

export const photoAt=1.15,photoEnd=photoAt+1.5

export function broadcast(){
 const tape=[]
 let crossing=0,side=1
 function record(c,bots,time,force=false){
  if(!force&&tape.length&&time-tape.at(-1).time<1/45)return
  const cars=[c,...bots].map(v=>({
   distance:v.distance??v.d,x:v.x,yaw:v.yaw||0,lift:v.lift,tilt:v.tilt,landing:v.landing,
   v:v.v??v.speed,gear:v.gear,slip:v.slip||0,angle:v.angle||0,air:v.air,
   bodyRoll:v.bodyRoll||0,pitch:v.pitch||0,steer:v.steer||0,airRoll:v.airRoll||0,boost:v.boost,time
  }))
  tape.push({time,cars})
  while(tape.length&&time-tape[0].time>1)tape.shift()
 }
 return {
  reset(){tape.length=0;crossing=0},
  record,
  finish(c){crossing=c.lastLap;side=c.x>0?-1:1},
  replay(cam,t,meshes,place){
   const frames=tape
   // Hold the interpolated crossing until the results appear.
   const time=crossing+Math.min(0,(t-photoAt)*.64)
   let i=frames.findIndex(f=>f.time>=time)
   if(i<0)i=frames.length-1
   const a=frames[Math.max(0,i-1)],b=frames[i]
   const u=T.MathUtils.clamp((time-a.time)/(b.time-a.time||1),0,1)
   let driver
   meshes.forEach((mesh,j)=>{
    const v={...a.cars[j]}
    for(const k in v)if(k!=='gear'&&typeof v[k]==='number')v[k]=lerp(v[k],b.cars[j][k],u)
    place(mesh,v.distance,v.x,v,v.yaw)
    if(!j)driver=v
   })
   // Pass broadside at the line, then orbit the frozen car towards its nose.
   const {up,q}=point(driver.distance)
   const target=meshes[0].position.clone().addScaledVector(up,.72)
   const travel=smoothstep(t,0,photoEnd)
   const angle=(travel-smoothstep(photoAt,0,photoEnd))*1.36
   const radius=lerp(8.7,6.3,travel)*Math.max(1,1.08/cam.aspect)
   const offset=new T.Vector3(side*Math.cos(angle)*radius,lerp(.65,2.1,travel),-Math.sin(angle)*radius)
   cam.position.copy(target).add(offset.applyQuaternion(q))
   cam.lookAt(target)
   cam.fov=lerp(54,48,travel)
   cam.updateProjectionMatrix()
   return driver
  }
 }
}

export function confetti(root,rank){
 root.replaceChildren()
 const count=[0,135,38,19][rank]||0
 for(let i=0;i<count;i++){
  const bit=document.createElement('span')
  bit.style.left=Math.random()*100+'%'
  bit.style.background=['#ffc243','#ff3175','#60fff1','#fff','#ffec7c'][i%5]
  bit.style.animationDuration=2.2+Math.random()*2.9+'s'
  bit.style.animationDelay=Math.random()*1.7+'s'
  bit.style.setProperty('--sway',Math.random()*230-115+'px')
  root.appendChild(bit)
 }
}
