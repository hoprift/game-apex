import * as T from 'three'
import {point,length} from './route.js'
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

export function finishCamera(cam,driver,t){
 const {p,q}=point(driver.distance,driver.x)
 const offset=new T.Vector3(driver.x>0?-7:7,2.7,4-t*5).applyQuaternion(q)
 cam.position.copy(p).add(offset)
 cam.lookAt(p.add(new T.Vector3(0,.65,0)))
 cam.fov=cam.aspect<1?77:49
 cam.updateProjectionMatrix()
}

// Keep only the most recent two seconds. Replaying poses leaves the simulation untouched.
export function broadcast(){
 const tape=[]
 let crossing=0,focus=0,highlight=null,best=0
 function record(c,bots,time,force=false){
  if(!force&&tape.length&&time-tape.at(-1).time<1/45)return
  const cars=[c,...bots].map(v=>({
   distance:v.distance??v.d,x:v.x,yaw:v.yaw||0,lift:v.lift,tilt:v.tilt,landing:v.landing,
   v:v.v??v.speed,gear:v.gear,slip:v.slip||0,angle:v.angle||0,air:v.air,
   bodyRoll:v.bodyRoll||0,pitch:v.pitch||0,steer:v.steer||0,airRoll:v.airRoll||0,boost:v.boost,time
  }))
  tape.push({time,cars})
  if(!crossing&&time>2){
   const value=c.slow>0?300:c.driftPoints
   if(value>=120&&value>best&&!c.contact){
    best=value
    highlight={frames:tape.slice(-50),time,label:c.slow>0?'KNAPP VORBEI':'DRIFT  /  '+c.angle+'°'}
   }
  }
  while(tape.length&&time-tape[0].time>2.6)tape.shift()
 }
 return {
  reset(){tape.length=0;crossing=0;highlight=null;best=0},
  get highlight(){return highlight?.label},
  record,
  finish(c){crossing=c.lastLap;focus=c.x},
  replay(cam,t,meshes,place,clip=false){
   const frames=clip?highlight.frames:tape
   // Track the approach, freeze at the interpolated crossing, then let the field pass.
   const time=clip?highlight.time-.92+t*.55:crossing+Math.min(0,(t-1.15)*.64)+Math.max(0,t-1.98)*.53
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
   if(clip){
    const pose=a.cars[0]
    const {q,up}=point(pose.distance)
    const target=meshes[0].position.clone().addScaledVector(up,.6)
    cam.position.copy(target).add(new T.Vector3(pose.x>0?-4:4,1.4+t,Math.max(6,5/cam.aspect)).applyQuaternion(q))
    cam.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(cam.position,target,up))
    cam.fov=53;cam.updateProjectionMatrix()
    return driver
   }
   const {p,right,up,q}=point(length,focus)
   const side=focus>0?-1:1
   const range=Math.max(8,6/cam.aspect)
   cam.position.copy(p).addScaledVector(right,range*side).addScaledVector(up,4.6)
   const target=meshes[0].position.clone().addScaledVector(up,.65)
   const offset=new T.Vector3(0,0,1).applyQuaternion(q)
   cam.position.addScaledVector(offset,(target.z-p.z)*.92-1.8)
   cam.lookAt(target)
   cam.fov=51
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
