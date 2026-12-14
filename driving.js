import {setObstacles,approach,laneAt,contact} from './obstacles.js'
import {padAt,pads,setPads} from './pads.js'
import {pickup,inSector,course,grade,surface,extraWidth,divided,gateHit,selectCourse,turn,length,wrap,updateFlight,driveLimit} from './route.js'
import {handling} from './fleet.js'
import {MathUtils} from 'three'
const {clamp,damp}=MathUtils
const gears=[0,17,30,44,59]
export const launchWindow=.42
export const driftGoals=[36,90,160]
export const driftLevel=points=>driftGoals.filter(goal=>points>=goal).length
function burst(car,label,duration){
 if(duration<car.turbo)return
 car.turbo=duration
 car.turboLabel=label
}
export function launch(car,remaining){
 if(car.launched||remaining>launchWindow||remaining<-.18)return
 car.launched=true
 burst(car,'BLITZSTART',.68)
}
export function newDriver(type='coupe'){
 return {brakeHeld:false,furthest:0,rings:0,travel:0,springSpeed:0,angle:0,precision:0,type,spec:handling,distance:0,x:0,v:0,steer:0,lateral:0,slip:0,yaw:0,hit:0,pad:0,padTime:0,gear:1,shift:0,air:false,lift:0,tilt:0,landing:0,
  bodyRoll:0,pitch:0,yawRate:0,airPitch:0,airRoll:0,boost:false,nitro:35,draft:false,
  score:0,combo:0,chain:0,driftPoints:0,driftDir:0,dirty:false,corner:0,line:0,
  turbo:0,turboLabel:'',launched:false,message:'',notice:0,lapTimes:[],lastLap:0,time:0}
}

function gripFactor(d){
 if(!inSector(d))return 1
 return course.zone===1?.79:course.zone===9?.87:1
}

// Compute braking points backwards from each apex.
let n,bends,advice,plans
const index=d=>Math.floor(wrap(d)*n/length)%n
function profile(grip,brake,top){
 const speeds=bends.map(c=>Math.min(top,Math.sqrt(grip/Math.max(.0001,Math.abs(c)))))
 for(let i=2*n-1;i>=0;i--){
  speeds[i%n]=Math.min(speeds[i%n],Math.sqrt(speeds[(i+1)%n]**2+2*brake*length/n))
 }
 return speeds
}
export function loadCourse(next){
 if(next)selectCourse(next)
 setObstacles()
 setPads()
 n=Math.ceil(length)
 bends=Array.from({length:n},(_,i)=>{
  const d=i*length/n
  return turn(d)/gripFactor(d)
 })
 advice=profile(handling.grip,handling.brake*.85,94)
 plans=Array.from({length:5},(_,i)=>profile(22+i*1.95,22+i*2.1,64+i*2.7))
}
loadCourse()
export const brakeSpeed=d=>advice[index(d)]
function reward(c,name,amount){
 c.nitro=Math.min(100,c.nitro+amount)
 c.message=name+'  +'+amount+'%';c.notice=1.05
}
function breakChain(c){
 c.dirty=true;c.combo=c.chain=c.driftPoints=0
 c.turbo=c.precision=0
}
function skills(c,curve,dt){
 const slide=Math.abs(c.slip)
 if(c.hit>0||c.contact){breakChain(c);return}
 if(slide>.24&&!c.air&&c.v>12){
  const angle=Math.abs(c.yaw-Math.atan2(c.lateral,c.v+7))
  c.driftPoints+=dt*c.v*slide*(2+6*angle)
 }else if(slide<.15&&c.driftPoints>0){
  const level=driftLevel(c.driftPoints)
  if(level&&c.v>10&&!c.air){
   const perfect=c.precision>.46&&level>1
   burst(c,perfect?'PERFEKTER DRIFT':'DRIFT-TURBO '+level,perfect?1.12:[0,.32,.55,.8][level])
   c.perfect=perfect
   c.combo=Math.min(5,c.chain>0?c.combo+1:1)
   c.chain=3.1
   const earned=Math.round(c.driftPoints*c.combo)
   c.score+=earned
   reward(c,'DRIFT ×'+c.combo+' · '+earned,Math.min(32,Math.round(6+earned/22)))
  }
  c.driftPoints=c.precision=0
 }
 if(slide<.24)c.chain=Math.max(0,c.chain-dt)
 if(!c.chain)c.combo=0
 if(Math.abs(curve)>.008&&c.v>20&&!c.air){
  const apex=-Math.sign(curve)*4.2
  c.corner+=dt*c.v
  if(Math.abs(c.x-apex)<1.55)c.line+=dt*c.v
 }else if(Math.abs(curve)<.005||c.air){
  if(c.corner>35&&!c.dirty){
   const ideal=c.line>c.corner*.36
   reward(c,ideal?'IDEALLINIE':'SAUBERE KURVE',ideal?14:7)
  }
  c.corner=c.line=0;c.dirty=false
 }
}

export const signedSpeed=car=>car.gear===-1?-car.v:car.v
export const reverseLimit=12
export function partyImpact(car,{dx,dv,back,hard}){
 const reverse=car.gear===-1
 const speed=signedSpeed(car)
 car.distance=Math.max(-length,car.distance-Math.sign(speed)*back)
 car.v=clamp(car.v+(reverse?-dv:dv),0,reverse?reverseLimit:car.spec.top+15)
 if(dx){
  const bypass=divided(car.distance)&&car.x>9.5
  const right=driveLimit+(divided(car.distance)&&!bypass?0:extraWidth(car.distance))
  car.x=clamp(car.x+dx,bypass?11:-driveLimit,right)
  car.lateral=Math.sign(dx)*Math.min(5,Math.abs(dx)*6+1.5)
  car.yawRate+=dx*.45
 }
 car.hit=Math.max(car.hit,hard?.42:.15)
 car.contact=true
 breakChain(car)
}
function engineThrust(v,shift){
 return shift<.085?handling.accel*(1-.82*(v/handling.top)**1.55):-6
}
function changeGear(car,v){
 if(car.gear<5&&v>=gears[car.gear]){car.gear++;car.shift=.17}
 if(car.gear>1&&v<gears[car.gear-1]-2.5){car.gear--;car.shift=.14}
}
const turboThrust=15
export function driveCar(car,keys,dt){
 let {distance,x,v,steer,lateral,slip,yaw,spec}=car
 const input=Number(keys.has('d'))-Number(keys.has('a'))
 const s=keys.has('s'),w=keys.has('w')
 // A held brake must never turn into throttle when the wheels stop.
 if(v===0&&!car.air&&s&&!w&&!car.brakeHeld){
  car.gear=-1;car.shift=0;car.driftDir=0;breakChain(car)
 }
 car.brakeHeld=s
 const reverse=car.gear===-1
 const braking=reverse?w:s,gas=reverse?s&&!w:w&&!s

 const curve=turn(distance+v*.085)
 const oldSpeed=v,oldDistance=distance
 car.time+=dt
 car.notice=Math.max(0,car.notice-dt)
 car.slow=Math.max(0,(car.slow||0)-dt)
 car.hit=Math.max(0,car.hit-dt);car.contact=false
 car.shift=Math.max(0,car.shift-dt)
 const correcting=input*steer<0||input*slip<-.1
 const response=correcting?1.65:input===0?1.28:1
 steer=damp(steer,input,response*spec.response*(1.15-.32*Math.min(1,v/75)),dt)

 // Handbrake initiates rotation. Throttle carries the slide until countersteer.
 const hand=keys.has(' ')&&v>13&&!car.air
 const counter=steer*slip<-.06
 if(hand&&Math.abs(steer)>.2&&!car.driftDir)car.driftDir=Math.sign(steer)
 if(!hand||counter)car.driftDir=0
 const holding=gas&&!counter&&Math.abs(slip)>.33&&Math.abs(curve)>.004&&steer*slip>.04
 const target=car.driftDir?car.driftDir*(.32+.57*Math.abs(steer)+(gas?.16:0)):holding?Math.sign(slip)*(.42+.46*Math.abs(steer)):0
 slip=damp(slip,target,counter?9:hand?6.6:(gas?3.9:4.7)/spec.drift,dt)
 const slide=Math.abs(slip)
 const ready=!reverse&&!braking&&!car.air&&car.hit<.25
 const free=car.turbo>0&&ready&&gas
 const manual=!free&&ready&&keys.has('shift')&&car.nitro>0
 car.boost=free||manual
 car.turbo=braking?0:Math.max(0,car.turbo-dt)
 if(manual)car.nitro=Math.max(0,car.nitro-29*dt)
 if(reverse){
  const accel=braking?-spec.brake:gas?9.5+9.81*grade(distance):-7
  v=clamp(v+dt*accel,0,reverseLimit)
  if(v===0&&!gas)car.gear=1
 }else if(!car.air){
  const drive=(gas||car.boost)&&car.hit<.39
  const thrust=drive?engineThrust(v,car.shift):-6
  const drag=car.boost?0:Math.max(0,v-spec.top)*2.7
  const slope=grade(distance)
  const accel=braking?-spec.brake:thrust-9.81*slope+(manual?24:free?(car.perfect&&car.turboLabel==='PERFEKTER DRIFT'?22:turboThrust):0)+(car.draft?2:0)-drag
  const cap=manual?spec.top+15:Math.max(v,spec.top)
  v=clamp(v+dt*(accel-slide*(gas?3.2:8)),0,cap)
  changeGear(car,v)
 }


 // Integrate momentum relative to the changing road tangent. Front tyre
 // saturation produces understeer, rear slip changes the body heading.
 const demand=curve*v*v
 const traction=(spec.grip+slide*3)*(braking?.9:1)*gripFactor(distance)
 const steerPower=Math.min(v*1.9,spec.grip*(1.24-.21*Math.min(1,v/70)))
 const steering=steerPower*(steer*(1-.28*slide)+slip*.27)
 const force=clamp(steering-(3.65-1.08*slide)*lateral,-traction,traction)
 if(!car.air)v=Math.max(0,v-dt*Math.max(0,Math.abs(demand)-traction)*.39)
 lateral+=dt*(demand+(car.air?0:force))
 lateral=clamp(lateral,-Math.min(32,v),Math.min(32,v))
 x+=lateral*dt
 const heading=(reverse?-1:1)*(Math.atan2(lateral,v+7)+slip*.68*spec.drift+steer*.078*Math.min(1,v/12))
 car.yawRate=damp(car.yawRate,(heading-yaw)*spec.response*.86,spec.response*1.45,dt)
 yaw=clamp(yaw+car.yawRate*dt,-1.05,1.05)
 car.bodyRoll=damp(car.bodyRoll,car.air?0:-force*.021/spec.spring,spec.spring*.65,dt)
 car.pitch=damp(car.pitch,clamp((v-oldSpeed)/dt,-35,35)*.019/spec.spring,spec.spring*.56,dt)

 const margin=Math.abs(Math.sin(yaw))*1.6
 const bypass=divided(distance)&&car.x>9.5
 const left=bypass?11: -driveLimit+margin
 const right=driveLimit+(divided(distance)&&!bypass?0:extraWidth(distance))-margin
 if(x<left||x>right){
  const side=x<left?-1:1,normal=Math.max(0,side*lateral)
  car.contact=true
  if(normal>5&&car.hit===0){
   const severity=clamp((normal-5)/10,0,1)
   car.hit=.28+.4*severity
   v*=1-.66*severity**1.08
   car.yawRate-=side*severity*1.7
  }
  x=clamp(x,left,right)
  lateral-=side*normal*(1+Math.min(.24,normal*.012))
  yaw=damp(yaw,0,12,dt)
  if(normal>0)v=Math.max(0,v-dt*(1.3+.06*v+.1*Math.abs(demand)+1.55*Math.max(0,side*demand-traction)))
 }
 distance+=(reverse?-1:1)*Math.sqrt(Math.max(.4*v*v,v*v-lateral*lateral))*dt/clamp(1+curve*x,.84,1.16)
 if(distance< -length){distance=-length;v=0}
 const fresh=distance>car.furthest
 car.furthest=Math.max(distance,car.furthest)
 if(!bypass)car.gateCrash=false
 if(gateHit(car.distance,distance,x,car.time)){
  v*=.68;car.hit=.32;car.gateCrash=true
 }else if(fresh&&bypass&&!car.gateCrash&&wrap(car.distance)<254&&wrap(distance)>=254){
  reward(car,'ABKÜRZUNG',15);burst(car,'EXPRESS',.55)
 }
 car.padTime=Math.max(0,car.padTime-dt)
 const effect=car.air||!fresh?0:padAt(car.distance,distance,x)
 if(effect){
  car.padTime=.85;car.pad=effect
  v=effect>0?Math.max(v,Math.min(spec.top,v+13)):v*.71
 }
 const obstacle=car.air?null:contact(oldDistance,distance,x,car.time)
 if(obstacle==='hit'){
  v*=.72;car.hit=.3;car.contact=true
  car.message='HINDERNIS  −28 %';car.notice=.85
 }else if(fresh&&obstacle==='close'&&v>30)reward(car,'KNAPP VORBEI',9)
 if(fresh&&inSector(distance)){
  const a=wrap(oldDistance)
  for(let i=0;i<3;i++){
   const ring=pickup(i,car.lapTimes.length)
   if(a<ring.d&&a+distance-oldDistance>=ring.d&&Math.abs(x-ring.x)<1.9){
    car.rings++
    reward(car,car.rings===3?'TRIPLE TURBO':'RING '+car.rings+'/3',car.rings===3?18:6)
    if(car.rings===3)burst(car,'TRIPLE TURBO',1.45)
   }
  }
 }
 const wasFlying=car.air
 updateFlight(car,car.distance,distance,v,dt)
 if(car.air){
  car.airPitch=damp(car.airPitch,(Number(braking)-Number(gas))*.17,4,dt)
  car.airRoll=damp(car.airRoll,steer*.36,4,dt)
  car.tilt+=car.airPitch
 }else if(wasFlying){
  if(Math.abs(car.airRoll)<.11&&Math.abs(car.airPitch)<.09&&Math.abs(lateral)<6&&!car.contact){
   reward(car,'PERFEKTE LANDUNG',16)
  }else if(Math.abs(car.airRoll)>.24){v*=.92;car.hit=.22}
  car.airRoll=car.airPitch=0
 }
 // Sprung mass follows the road with a damped rebound after touchdown.
 const spring=spec.spring*1.95
 if(wasFlying&&!car.air)car.springSpeed=-Math.min(5,1.8+v*.046)
 const ground=car.air?0:surface(distance)
 car.springSpeed+=dt*((ground-car.travel)*spring*spring-.84*spring*car.springSpeed)
 car.travel=clamp(car.travel+car.springSpeed*dt,-.14,.11)
 car.angle=Math.round(Math.abs(yaw-Math.atan2(lateral,v+7))*180/Math.PI)
 if(!car.air&&slide>.24&&car.angle>=22&&car.angle<=39&&gas)car.precision+=dt
 Object.assign(car,{distance,x,v,steer,lateral,slip,yaw})
 skills(car,curve,dt)
 if(distance>=(car.lapTimes.length+1)*length){
  const crossing=finishTime(car.time,dt,distance,(car.lapTimes.length+1)*length,oldDistance)
  car.rings=0
  car.lapTimes.push(crossing-car.lastLap);car.lastLap=crossing
 }
}

export function finishTime(time,dt,d,goal,old){
 return time-dt*clamp((d-goal)/Math.max(.000001,d-old),0,1)
}
export const styles=['blocker','technician','risk','strategist','hunter']
const relative=(a,b)=>wrap(a-b+length*.5)-length*.5
export function advanceBots(bots,car,elapsed,dt,goal=Infinity){
 car.draft=false
 for(const b of bots){
  if(b.finish){
   b.speed=Math.max(15,b.speed-12*dt);b.d+=dt*b.speed
   continue
  }
  const gap=relative(b.d,car.distance)
  const style=b.style??styles[b.i]
  b.time=elapsed
  b.reserve??=style==='strategist'?2.8:1.75
  const spec=handling
  let speed=Math.min(spec.top,plans[b.i][index(b.d)])
  const old=b.d
  // Allow the field to launch in parallel before opening up lateral movement.
  b.gridD??=old
  const freedom=MathUtils.smoothstep(old-b.gridD,40,90)
  const side=b.i%2?1:-1
  const curve=turn(old+12)
  let lane=side*3.4-clamp(curve*114,-2.1,2.1)
  const straight=Math.abs(curve)<.004&&Math.abs(turn(old+60))<.006
  const attacking=gap<0&&gap>-36
  const last=goal-old<430
  if(style==='blocker'&&gap>6&&gap<23)lane=clamp(car.x,-5,5)
  if(style==='technician'){
   lane=clamp(-curve*340+turn(old+65)*170,-4.7,4.7)
   speed=Math.min(spec.top,speed*(straight?1:1.065))
  }
  if(style==='risk'){
   lane*=1.24
   if(Math.abs(curve)>.011&&Math.sin(elapsed*1.6)>.64){
    lane=Math.sign(curve)*6.8;speed*=.83
   }
  }
  if(style==='hunter'&&gap<0&&gap>-30&&gap<-10)lane=car.x
  const deploy=style==='strategist'?last:attacking||last||style==='risk'&&old>280
  // Match a timed start without spending the rival's nitro reserve.
  if(car.launched&&!b.launched)launch(b,0)
  const starting=b.turbo>0
  b.turbo=Math.max(0,(b.turbo??0)-dt)
  const nitro=!starting&&b.reserve>0&&straight&&!b.air&&deploy
  b.boost=starting||nitro
  if(nitro){b.reserve-=dt;speed=Math.min(spec.top+15,speed+15)}
  // Pick a clear side to pass. Stay in lane alongside the player.
  let nearest=28,blocker
  for(const other of bots){
   if(b===other)continue
   const ahead=relative(other.d,b.d)
   if(ahead>0&&ahead<nearest&&Math.abs(other.x-b.x)<2.7){
    nearest=ahead;blocker=other
   }
  }
  if(gap<0&&-gap<nearest&&Math.abs(car.x-b.x)<2.7){
   nearest=-gap;blocker=car
  }
  if(blocker){
   const clearance=style==='risk'?2.65:3.5
   lane=blocker.x>0?blocker.x-clearance:blocker.x+clearance
   if(nearest<7&&Math.abs(blocker.x-b.x)<2.35)speed=Math.min(speed,blocker.speed??blocker.v)
  }else if(Math.abs(curve)<.009){
   for(const [d,x,e] of pads){
    if(wrap(d-b.d)>36)continue
    if(e>0&&Math.abs(x-b.x)<3.5)lane=x
    if(e<0&&Math.abs(x-lane)<1.9)lane=x>0?x-3:x+3
   }
  }
  const block=approach(b.d,108)
  if(block){
   const center=laneAt(block,elapsed+(block.d-wrap(b.d))/Math.max(20,b.speed||0))
   const safe=block.w+1.6
   if(Math.abs(lane-center)<safe||Math.abs(b.x-center)<safe){
    const dir=Math.abs(center)>1.6?-Math.sign(center):Math.sign(b.x-center)||side
    lane=center+dir*safe
   }
  }
  // Reserve lateral clearance before changing lanes next to another car.
  for(const other of bots){
   if(other===b||Math.abs(relative(other.d,b.d))>=5)continue
   lane=other.x>b.x?Math.min(lane,other.x-2.5):Math.max(lane,other.x+2.5)
  }
  lane=clamp(lane,-driveLimit+.4,driveLimit-.4)
  const oldX=b.x
  if(!b.air&&Math.abs(gap)>5){const step=dt*freedom*(style==='risk'?7:5);b.x+=clamp(lane-b.x,-step,step)}
  b.yaw=damp(b.yaw||0,Math.atan2(b.x-oldX,dt*(b.speed+15||15)),7,dt)
  b.gear??=1
  b.shift=Math.max(0,(b.shift??0)-dt)
  if(!b.air){
   const v=b.speed??0
   const accel=engineThrust(v,b.shift)-9.81*grade(b.d)+(starting?turboThrust:nitro?24:0)
   b.speed=Math.max(0,v-dt*spec.brake,Math.min(v+dt*accel,speed))
   changeGear(b,b.speed)
  }
  b.d+=b.speed*dt
  for(const other of bots){
   if(other===b||Math.abs(other.x-b.x)>2.35)continue
   const gapBefore=relative(other.d,old)
   if(gapBefore>0&&gapBefore<4.4+b.speed*dt){
    b.d=old+Math.max(0,gapBefore-4.4)
    b.speed=Math.min(b.speed,other.speed||0)
   }
  }
  const effect=b.air?0:padAt(old,b.d,b.x)
  if(effect)b.speed=effect>0?Math.min(spec.top,b.speed+13):b.speed*.71
  if(!b.air&&contact(old,b.d,b.x,elapsed)==='hit')b.speed*=.72
  updateFlight(b,old,b.d,b.speed,dt)
  if(Math.floor(b.d/length)>Math.floor(old/length))b.reserve=style==='strategist'?2.8:1.75
  if(b.d>=goal){b.finish=finishTime(elapsed,dt,b.d,goal,old);continue}
  const dx=car.x-b.x
  if(gap>5&&gap<24&&Math.abs(dx)<1.5&&car.v>24&&!car.air&&!b.air)car.draft=true
  if(b.previousGap>0&&gap<=0&&gap>-3&&Math.abs(dx)>2.35&&Math.abs(dx)<3.65&&car.v>26&&!car.hit&&!car.contact&&!car.air&&!b.air&&elapsed>(b.rewardAt||0)){
   burst(car,'ÜBERHOLBOOST',.32)
   if(Math.abs(dx)<2.78)car.slow=.24
   reward(car,'KNAPP VORBEI',12);b.rewardAt=elapsed+6
  }
  b.previousGap=gap
  if(Math.abs(gap)<4.16&&Math.abs(dx)<2.33&&Math.abs(car.lift-b.lift)<1.35){
   b.rewardAt=elapsed+6
   const share=spec.mass/(spec.mass+car.spec.mass)
   const closing=(signedSpeed(car)-b.speed)*Math.sign(gap)
   if(Math.abs(gap)>3.55&&closing>0){
    const impulse=closing*1.08*Math.sign(gap)
    car.v=car.gear===-1?Math.max(0,car.v+impulse*share):clamp(car.v-impulse*share,0,Math.max(car.v,car.spec.top))
    b.speed=Math.max(0,b.speed+impulse*(1-share))
    b.d+=Math.sign(gap)*(4.18-Math.abs(gap))
    if(closing>5){car.hit=.42;breakChain(car)}
   }else{
    const side=Math.sign(dx)||1
    const overlap=2.34-Math.abs(dx)
    car.x=clamp(car.x+side*overlap*share,-driveLimit,driveLimit)
    b.x=clamp(car.x-side*2.34,-driveLimit,driveLimit)
    if(car.lateral*side<0)car.lateral*=-.22
    breakChain(car)
   }
  }
 }
 if(car.draft&&!car.boost)car.nitro=Math.min(100,car.nitro+dt*9)
}


