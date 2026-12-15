import {MathUtils} from 'three'
import {beach,submerged} from './specials.js'
import {wrap,dirt,layout,patchAt,limits,inSector,course,banking} from './route.js'
const {clamp,damp,smoothstep}=MathUtils

export function gripFactor(d){
 if(dirt(d))return layout.grip
 if(!inSector(d))return 1
 return course.zone===1?.79:course.zone===9?.87:1
}

// Sample both wheel tracks. Patches and the waterline can catch just one side.
export function roadContact(d,x,time){
 const patch=patchAt(d),base=gripFactor(d)
 const a=wrap(d)
 const flood=course.id==='atlantis'&&a>457&&a<586?.5+.5*Math.sin(time*.36):0
 function track(at){
  const sand=beach(d,at),wet=sand&&submerged(d,at,time)
  const loose=patch&&Math.abs(at-patch.x)<patch.width
  const drag=wet?18:sand?3:dirt(d)&&['SAND','DÜNEN','STRAND'].includes(layout.surface)?2:0
  return {grip:base*(1-.28*flood)*(loose?.7:1)*(wet?.62:sand?.84:1),drag:drag+4*flood+(loose?6:0)}
 }
 const left=track(x-.88),right=track(x+.88)
 const [min,max]=limits(d,x)
 const stripe=course.zone===8||course.zone===6?.19:3.17
 const paint=!inSector(d)&&!dirt(d)&&(stripe<1||d%13<4.1)&&Math.abs(Math.abs(x)-stripe)<.12
 const curb=Math.min(x-min,max-x)<.48
 return {grip:(left.grip+right.grip)*.5,pull:(right.drag-left.drag)*.12-9.81*Math.sin(banking(d)),
  drag:(left.drag+right.drag)*.5,paint,curb,ice:course.zone===1&&base<1}
}

// Single-track model in the rotating road frame. Forces are divided by mass
// (m/s²), wheelbase 2.7 m. The steering assist recentres on key release.
export function chassis(c,v,steer,curve,road,{hand,gas,brake,reverse,input},dt){
 const {spec,lateral,yaw}=c
 const speed=Math.max(12,v),moving=Math.min(1,v/12)
 const path=Math.atan2(lateral,speed)
 const demand=curve*v*v
 const load=clamp((c.v-v)/dt/16,-1,1)
 c.transfer=damp(c.transfer,load,9,dt)
 const nose=.5+.115*c.transfer
 const grip=spec.grip*(road.grip+(1-road.grip)*spec.rough)*(1+spec.aero*(v/74)**2)
 const normal=grip*(1-.32*c.unsettled)
 const throttle=gas?Math.max(0,(v-c.v)/dt):0
 const braking=brake*spec.brake
 // Brake bias follows the front load. Keep steering authority under ABS.
 const circle=(limit,long)=>Math.sqrt(Math.max((limit*.32)**2,limit**2-long**2))
 const front=circle(normal*nose,braking*.61+throttle*.38)
 const rear=circle(normal*(1-nose),braking*.39+throttle*.62)
 const traction=front+rear
 const turn=Math.abs(steer)
 // In a bend, a short opposite input straightens the body first. Holding
 // the opposite lock with the handbrake still transfers to the next slide.
 const intoBend=c.driftDir*curve<-.003&&Math.abs(c.slip)>.2
 const opposite=intoBend&&input*c.driftDir<-.08
 c.counterTime=opposite?(c.counterTime||0)+dt:0
 const trim=opposite&&c.counterTime<(hand?.23:.42)
 const flick=steer*c.prevSteer<-.19&&v>19&&Math.abs(lateral)>5.5&&(!c.driftDir||hand)&&!c.recovery
 const lift=c.prevGas>.65&&!gas&&!brake&&turn>.55&&v>24
 const punch=gas>.75&&(c.coast||0)>.09
 c.coast=!gas&&!brake?(c.coast||0)+dt:0
 c.prevGas=gas
 c.prevSteer=damp(c.prevSteer,steer,3.8,dt)
 const counter=steer*c.slip<-.055
 const power=gas*turn*smoothstep(Math.abs(demand)/grip,.52,.9)
 const initiate=!c.releaseTime&&(hand||flick||lift||(power>.65&&punch))
 const carrying=c.driftDir&&Math.abs(c.slip)>.28&&gas&&Math.abs(curve)>.003&&(turn>.08||intoBend&&Math.abs(input)>.08)
 const direction=Math.sign(steer)
 if(!trim&&!reverse&&!c.air&&turn>.16&&initiate&&(!counter||hand||flick)&&(!intoBend||input*steer>0)){
  c.driftDir=direction
  c.kick=hand?.16:flick?.24:lift?.14:.08
 }
 c.kick=Math.max(0,c.kick-dt)
 const catching=counter&&direction!==c.driftDir&&(!intoBend||opposite)
 if(catching&&turn>.52)c.kick=0
 const starting=c.kick>0
 const hold=carrying&&!starting&&(!catching||turn<.52||trim)
 const target=trim?c.driftDir*.38*gas:starting?c.driftDir*(hand?.91+.06*gas:.54+.22*gas):
  hold?Math.sign(c.slip)*gas*(catching?.4:.46+.37*turn)*spec.drift:0
 if(!starting&&!hold&&!trim)c.driftDir=0
 const transfer=starting&&target*c.slip<0
 const slip=damp(c.slip,c.air?c.slip:target,trim||catching||transfer?12:starting?7:(road.ice?2.45:4.7)/spec.drift,dt)
 const slide=Math.abs(slip)
 const beta=(reverse?-yaw:yaw)-path
 const rate=(reverse?-1:1)*c.yawRate-curve*v
 const axle=1.35*rate/speed
 const delta=steer*(.19+.08*(1-smoothstep(v,10,65)))
 // A sustained full-throttle slide runs wide until the driver catches it.
 c.oversteer=damp(c.oversteer||0,slide>.92&&gas>.9&&!counter?1:0,catching?10:2.8,dt)
 const bias=slip*(.63+.08*c.oversteer)
 c.lock=damp(c.lock||0,bias,spec.response*.55,dt)
 const assist=(road.ice?1.55:3.85)*lateral/grip
 // During a slide the driver assist unwinds lock and catches the rear axle.
 const frontSlip=beta-axle+delta-c.lock*.84-assist*.14
 const rearSlip=beta+axle-c.lock*.82+delta*.62-assist*.14
 const tyre=(angle,limit)=>limit*Math.tanh(angle*10)
 const f=tyre(frontSlip,front),r=tyre(rearSlip,rear)*(1-.68*slide-.12*c.oversteer)
 // Support the curve's lateral acceleration while the rear is sliding.
 // Dampen sideways velocity, never steer toward a fixed lane or road centre.
 const bend=smoothstep(Math.abs(curve),.0015,.005)
 const sliding=Math.max(slide,hand&&turn>.16?.32:0)
 const support=reverse||c.air||v<12?0:bend*smoothstep(sliding,.06,.32)
 const outward=Math.sign(curve)*lateral
 const correcting=outward>0&&input*curve<0
 // Keep lateral control through zero slip during a transfer. Let go
 // progressively on exit so the drift boost cannot snap the car wide.
 if(support>.5)c.exitTime=.85
 else c.exitTime=Math.max(0,(c.exitTime||0)-dt)
 const exit=correcting?bend*smoothstep(c.exitTime,0,.4):0
 c.recovery=Math.max(support,exit,(c.recovery||0)-dt*(bend?1.25:3))
 const away=c.releaseTime>0&&input*c.wallSide<0
 const blend=reverse||c.air?0:Math.max(c.recovery*.9,away?.94:0)
 const lock=trim?steer*.35:steer*.65+input*.35
 const turningIn=lock*Math.sign(curve)<0
 const correction=turningIn?smoothstep(outward,0,4):0
 // Budget bend following and line changes separately. Saturating the
 // combined force used to leave no authority to change line at all.
 const follow=clamp(-demand,-traction*1.17,traction*1.17)
 const command=away?input*18:lock*(8+correction*12)
 const line=clamp(command-lateral*5.2,-traction,traction)
 const guided=follow+line
 const force=moving*((f+r)*(1-blend)+guided*blend+road.pull)
 c.scrub=c.air?0:moving*smoothstep(Math.max(Math.abs(f)/Math.max(.1,front),Math.abs(r)/Math.max(.1,rear)),.64,.99)
 const rotation=(f-r)*.5
 const heading=path*.88+bias+steer*.078
 const response=spec.response*(trim||catching?1.45:1)
 const torque=rotation+(heading-(reverse?-yaw:yaw))*response**2-1.6*response*c.yawRate*(reverse?-1:1)
 if(!c.air)c.yawRate+=dt*(reverse?-1:1)*torque
 else c.yawRate=damp(c.yawRate,0,4,dt)
 const nextYaw=clamp(yaw+c.yawRate*dt,-1.05,1.05)
 const nextLateral=clamp(lateral+dt*(demand+(c.air?0:force)),-Math.min(32,v),Math.min(32,v))
 return {slip,force,traction,demand,yaw:nextYaw,lateral:nextLateral}
}
