import {routePace,stopLine,specialHazard,eventLane,checkpoints,beach,submerged,pass} from './specials.js'
import {setObstacles,approach,laneAt,contact} from './obstacles.js'
import {padAt,pads,setPads} from './pads.js'
import {citySplit,layout,drivingTurn,onDeck,forked,dirt,limits,deckHeight,pickup,inSector,course,grade,surface,deckGates,divided,gateLane,gateHit,selectCourse,turn,length,wrap,updateFlight} from './route.js'
import {chassis,roadContact,gripFactor} from './chassis.js'
import {handling,setupFor} from './fleet.js'
import {MathUtils} from 'three'
import {ROCKET} from './action.js'
import {driftShow} from './stunts.js'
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
 car.onCue?.('launch')
 burst(car,'BLITZSTART',.68)
}
export function newDriver(type='coupe',equal=false){
 return {brakeHeld:false,furthest:0,rings:0,travel:0,springSpeed:0,angle:0,precision:0,type,spec:equal?handling:setupFor(type),transfer:0,prevGas:0,prevSteer:0,kick:0,unsettled:0,wheelspin:0,scrape:0,near:0,distance:0,x:0,v:0,steer:0,lateral:0,slip:0,yaw:0,hit:0,pad:0,padTime:0,gear:1,shift:0,air:false,lift:0,tilt:0,landing:0,
  bodyRoll:0,pitch:0,yawRate:0,airPitch:0,airRoll:0,boost:false,nitro:35,draft:false,tow:0,curbSide:0,
  score:0,combo:0,chain:0,driftPoints:0,driftDir:0,dirty:false,corner:0,line:0,
  turbo:0,turboLabel:'',launched:false,message:'',notice:0,lapTimes:[],lastLap:0,time:0}
}

// Compute braking points backwards from each apex.
let n,advice,plans,upperAdvice,upperPlans
const index=d=>Math.floor(wrap(d)*n/length)%n
function profile(bends,grip,brake,top){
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
 const bends=Array.from({length:n},(_,i)=>{
  const d=i*length/n
  if(citySplit(d))return drivingTurn(d,-4.75)
  return turn(d)/gripFactor(d)
 })
 const raised=bends.map((bend,i)=>{
  const d=i*length/n
  if(citySplit(d))return drivingTurn(d,4.75)
  return forked(d)?drivingTurn(d,layout.side*4.75):bend
 })
 const speeds=path=>Array.from({length:5},(_,i)=>profile(path,handling.grip*(.46+i*.085),handling.brake*(.62+i*.075),54+i*4))
 advice=profile(bends,handling.grip*.92,handling.brake*.82,handling.nitroTop)
 upperAdvice=profile(raised,handling.grip*.92,handling.brake*.82,handling.nitroTop)
 plans=speeds(bends)
 upperPlans=speeds(raised)
}
loadCourse()
const alternate=(d,x)=>onDeck(d,x)||citySplit(d)&&x>0
export const brakeSpeed=(d,x=0)=>(alternate(d,x)?upperAdvice:advice)[index(d)]
function reward(c,name,amount){
 c.nitro=Math.min(100,c.nitro+amount)
 c.message=name+'  +'+amount+'%';c.notice=1.05
}
function breakChain(c){
 c.driftLinks=0;c.dirty=true;c.combo=c.chain=c.driftPoints=0
 c.turbo=c.precision=0
}
function skills(c,curve,dt){
 if(!pass(c.distance)||c.time>(c.linkUntil??0))c.driftLinks=0
 const slide=Math.abs(c.slip)
 if(c.hit>0||c.contact){breakChain(c);return}
 if(slide>.24&&!c.air&&c.v>12){
  const angle=Math.abs(c.yaw-Math.atan2(c.lateral,Math.max(12,c.v)))
  c.driftPoints+=dt*c.v*slide*(2+6*angle)
 }else if(slide<.15&&c.driftPoints>0&&!(c.kick>0&&c.driftDir)){
  const level=driftLevel(c.driftPoints)
  if(level&&c.v>10&&!c.air){
   const perfect=c.precision>.46&&level>1
   c.onCue?.('drift',perfect)
   burst(c,perfect?'PERFEKTER DRIFT':'DRIFT-TURBO '+level,perfect?1.12:[0,.32,.55,.8][level])
   c.perfect=perfect
   c.combo=Math.min(5,c.chain>0?c.combo+1:1)
   c.chain=pass(c.distance)?8:3.1
   if(pass(c.distance)){
    c.driftLinks=(c.driftLinks??0)+1;c.linkUntil=c.time+8
    if(c.driftLinks>=2){
     burst(c,'BERGDRIFT ×2',1.45)
     c.driftLinks=0;c.score+=500
    }
   }
   const earned=Math.round(c.driftPoints*c.combo)
   c.score+=earned
   if(perfect)driftShow(c)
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
   if(ideal&&c.prevGas>.65&&slide<.18)burst(c,'KURVENAUSGANG',.34)
   reward(c,ideal?'IDEALLINIE':'SAUBERE KURVE',ideal?14:7)
  }
  c.corner=c.line=0;c.dirty=false
 }
}

export const signedSpeed=car=>car.gear===-1?-car.v:car.v
export const reverseLimit=12
function settleSlide(car){
 car.driftDir=car.kick=car.counterTime=car.oversteer=car.prevSteer=0
 car.slip*=.25
 car.lock=(car.lock||0)*.25
 car.releaseTime=.24
}
function sideContact(car,side,closing,offset,blocked,fresh){
 // Only remove motion into the other car. Repeated overlap corrections
 // must not add another kick when both vehicles are already separating.
 if(closing<=0)return
 const rebound=blocked||!fresh?0:Math.min(2.6,.45+closing*.18)
 car.lateral=side*Math.max(side*car.lateral,rebound)
 if(!fresh)return
 car.yawRate+=clamp(side*offset*closing*.028,-.65,.65)
 if(closing>5){
  settleSlide(car)
  car.hit=Math.max(car.hit,.18+.14*MathUtils.smoothstep(closing,5,14))
 }
}
export function partyImpact(car,{dx,dv,back,hard,fresh=true}){
 const reverse=car.gear===-1
 const speed=signedSpeed(car)
 car.distance=Math.max(-length,car.distance-Math.sign(speed)*back)
 car.v=clamp(car.v+(reverse?-dv:dv),0,reverse?reverseLimit:car.boost?car.spec.nitroTop:Math.max(car.v,car.spec.top))
 if(dx){
  car.x=clamp(car.x+dx,...limits(car.distance,car.x))
  const side=Math.sign(dx)
  car.rubUntil=car.time+.16
  car.rubSide=-side
  const [left,right]=limits(car.distance,car.x)
  const blocked=side>0?car.x>=right:car.x<=left
  sideContact(car,side,-car.lateral*side,0,blocked,fresh)
  if(fresh&&!blocked)car.lateral=side*Math.max(side*car.lateral,Math.min(1.6,Math.abs(dx)*2))
 }
 if(hard)settleSlide(car)
 if(hard&&dv>0)car.yawRate+=clamp((dx||car.steer)*dv*.06,-1,1)
 if(fresh)car.hit=Math.max(car.hit,hard?.42:.15)
 car.contact=true
 breakChain(car)
}
// Keep the acceleration curve independent of the electronic speed limits.
const powerReference=74
function engineThrust(v,shift){
 return shift<.085?handling.accel*(1-.82*(v/powerReference)**1.55):-6
}
function changeGear(car,v){
 if(car.gear<5&&v>=gears[car.gear]){car.gear++;car.shift=.17}
 if(car.gear>1&&v<gears[car.gear-1]-2.5){car.gear--;car.shift=.14}
}
const turboThrust=11,nitroThrust=18
// Follow the local road frame, including the selected side of a split.
function poweredDrive(car,old,v,gas,brake,input,dt){
 const rocket=car.power.kind===ROCKET
 const speed=rocket?100:brake?Math.max(0,v-32*dt):gas?Math.max(v,Math.min(78,v+55*gas*dt)):Math.max(0,v-6*dt)
 const d=old+speed*Math.min(car.power.left,dt)
 const [lo,hi]=limits(d,car.x)
 const axis=rocket?0:input
 const target=clamp(0,lo+.9,hi-.9)
 car.x=clamp(axis?car.x+axis*Math.min(speed,13)*dt:damp(car.x,target,2.8,dt),lo,hi)
 car.yaw=axis*.1
 car.steer=axis
 car.boost=rocket||speed>55
 car.gear=Math.max(1,car.gear)
 car.shift=Math.max(0,car.shift-dt)
 changeGear(car,speed)
 updateFlight(car,old,d,speed,dt)
 // Hand control back at a speed suitable for the next bend.
 const exit=car.power.left<=dt+1e-8
 return {d,speed:exit?Math.min(speed,Math.max(35,brakeSpeed(d+12,car.x))):speed}
}
export function driveCar(car,keys,dt){
 let {distance,x,v,steer,lateral,slip,yaw,spec}=car
 let input=Number(keys.has('d'))-Number(keys.has('a'))||keys.axis||0
 // Key presses overlap during a quick reversal. The Set retains press order.
 if(keys.has('a')&&keys.has('d')){
  for(const key of keys)if(key==='a'||key==='d')input=key==='d'?1:-1
 }
 const s=keys.has('s')?1:keys.brake||0,w=keys.has('w')?1:keys.gas||0
 if(car.power){
  const result=poweredDrive(car,distance,v,w,s,input,dt)
  car.time+=dt
  Object.assign(car,{distance:result.d,v:result.speed,furthest:Math.max(car.furthest,result.d),
   rearDistance:result.d,prevGas:car.power.kind===ROCKET?1:w,prevSteer:car.steer,
   hit:0,contact:false,slow:0,scrape:0,wallSide:0,lateral:0,slip:0,yawRate:0,
   airPitch:0,airRoll:0,bodyRoll:0,pitch:0,turbo:0,padTime:0,notice:0,driftDir:0,
   driftPoints:0,handbrake:false,wheelspin:0,unsettled:0,limiter:0})
  recordLap(car,distance,dt)
  return
 }
 // A held brake must never turn into throttle when the wheels stop.
 if(v===0&&!car.air&&s&&!w&&!car.brakeHeld){
  car.gear=-1;car.shift=0;car.driftDir=0;breakChain(car)
 }
 car.brakeHeld=s
 const reverse=car.gear===-1
 const braking=reverse?w:s,gas=braking?0:reverse?s:w

 const curve=drivingTurn(distance+v*.085,x)
 const oldSpeed=v,oldDistance=distance
 car.time+=dt
 car.notice=Math.max(0,car.notice-dt)
 car.slow=Math.max(0,(car.slow||0)-dt)
 car.hit=Math.max(0,car.hit-dt);car.contact=false
 car.shift=Math.max(0,car.shift-dt)
 const correcting=input*steer<0||input*slip<-.1
 const straight=(1-MathUtils.smoothstep(Math.abs(curve),.001,.004))*(1-MathUtils.smoothstep(Math.abs(slip),.05,.2))
 const response=correcting?(Math.abs(slip)>.2?2.45:1.65+.5*straight):input===0?1.35:Math.abs(steer)<.24&&v>32?.72+.38*straight:1
 steer=damp(steer,input,response*spec.response*(1.15-.32*Math.min(1,v/75)),dt)

 // Handbrake initiates rotation. Throttle carries the slide until countersteer.
 const hand=keys.has(' ')&&v>13&&!car.air
 if(hand&&!car.handbrake)car.onCue?.('hand')
 car.handbrake=hand
 const burnout=!reverse&&!car.air&&v<2&&keys.has(' ')&&gas
 car.wheelspin=damp(car.wheelspin,burnout?gas:0,10,dt)
 car.spin=(car.spin||0)+car.wheelspin*dt*25
 const road=roadContact(distance,x,car.time)
 const [min,max]=limits(distance,x)
 // One wheel pair rides up the kerb. Give the suspension a single entry
 // impulse, then follow the raised strip until the tyres return to asphalt.
 const curbSide=!car.air&&road.curb?(x-min<max-x?-1:1):0
 const curbLoad=curbSide?MathUtils.smoothstep(.48-Math.min(x-min,max-x),0,.38):0
 if(curbSide){
  if(curbSide!==car.curbSide)car.springSpeed+=Math.min(.95,.012*v+.06*Math.abs(lateral))
  road.grip*=1-.09*curbLoad
  road.drag+=curbLoad*v*.013
 }
 car.curbSide=curbSide
 car.unsettled=Math.max(0,car.unsettled-dt*2.8)
 car.scrape=Math.max(0,car.scrape-dt)
 car.near=Math.max(0,car.near-dt)
 car.releaseTime=Math.max(0,(car.releaseTime||0)-dt)
 const ready=!burnout&&!reverse&&!braking&&!car.air&&car.hit<.25
 // Use the braking line for the selected branch. Ease off progressively
 // before tight bends, leaving the last part of braking to the driver.
 const approachSpeed=brakeSpeed(distance+v*.3,x)
 const excessSpeed=v-approachSpeed
 // Ease the throttle back in after a late entry. Drivers who brake
 // before the bend can use the full engine immediately at the apex.
 const assist=MathUtils.smoothstep(excessSpeed,0,3)
 car.limiter=braking>=.65||reverse||car.air?0:Math.max(assist,(car.limiter||0)-dt*.72)
 const load=Math.max(car.limiter,MathUtils.smoothstep(excessSpeed,-4,4)*.55)
 const loaded=load>.3||car.exitTime>0&&Math.abs(curve)*v*v>spec.grip*.86
 const free=car.turbo>0&&ready&&gas>0&&!loaded
 const manual=!free&&ready&&keys.has('shift')&&car.nitro>0
 car.boost=free||manual
 car.turbo=braking?0:Math.max(0,car.turbo-(loaded&&!car.air?0:dt))
 if(manual)car.nitro=Math.max(0,car.nitro-29*dt)
 if(reverse){
  const accel=braking?-spec.brake*braking:gas?spec.accel*gas+9.81*grade(distance):-7
  v=clamp(v+dt*accel,0,reverseLimit)
  if(v===0&&!gas)car.gear=1
 }else if(burnout){v=0; lateral=0}
 else if(!car.air){
  const drive=(gas||car.boost)&&car.hit<.48
  const thrust=drive?engineThrust(v,car.shift)*(car.boost?1:gas):-5.6
  const tow=drive&&!car.boost?car.tow*gas:0
  const drag=car.boost?0:Math.max(0,v-spec.top)*2.7
  const slope=grade(distance)+(x*layout.side>0?(deckHeight(distance+1)-deckHeight(distance-1))/2:0)
  const power=thrust+4*tow+(manual?nitroThrust:free?(car.perfect&&car.turboLabel==='PERFEKTER DRIFT'?15:turboThrust):0)
  const pull=manual?power:MathUtils.lerp(power,-10,load)
  const brakeForce=Math.max(spec.brake*braking*Math.sqrt(road.grip),10*load)
  const accel=braking?-brakeForce:pull-9.81*slope-drag
  // Carry momentum briefly, then return to the normal limit even at full throttle.
  const cap=manual?spec.nitroTop:Math.max(v-10*dt,spec.top)
  const driftLoss=gas?3.2:8
  const control=1-MathUtils.smoothstep(Math.abs(slip),.7,.95)
  v=clamp(v+dt*(accel-Math.abs(slip)*driftLoss*(1-.12*control)-road.drag),0,cap)
  changeGear(car,v)
 }


 const dynamics=chassis(car,v,steer,curve,road,{hand,gas,brake:braking,reverse,input},dt)
 const {demand,traction,force}=dynamics
 lateral=dynamics.lateral;slip=dynamics.slip;yaw=dynamics.yaw
 const slide=Math.abs(slip)
 if(!car.air){
  // Scrub speed progressively when a drift exceeds the available grip.
  const excess=Math.max(0,Math.abs(demand)-traction)
  const scrub=car.recovery*Math.min(19,excess*1.55)
  v=Math.max(0,v-dt*(excess*.39+scrub+Math.min(11,excess*.9)*(1-car.recovery)))
 }
 x+=lateral*dt
 car.bodyRoll=damp(car.bodyRoll,car.air?0:curbSide*curbLoad*.048-force*.034*spec.roll/spec.spring,spec.spring*.65,dt)
 car.pitch=damp(car.pitch,clamp((v-oldSpeed)/dt,-35,35)*.033/spec.spring,spec.spring*.56,dt)

 const margin=Math.abs(Math.sin(yaw))*1.6
 const bypass=divided(distance)&&car.x>9.5
 const space=Math.min(margin,(max-min)*.4)
 const left=min+space,right=max-space
 if(x<left||x>right){
  const side=x<left?-1:1,normal=Math.max(0,side*lateral)
  const fresh=car.wallSide!==side||!car.releaseTime
  car.contact=true
  car.wallSide=side
  if(v>12)car.scrape=.12
  if(fresh){
   settleSlide(car)
   slip=car.slip
   if(side*steer>0)steer*=.35
  }else car.releaseTime=.24
  x=clamp(x,left,right)
  if(normal>0){
   // Separate the short impact from sustained scraping. Only damp motion
   // into the barrier, so countersteering can pull the car away immediately.
   const severity=MathUtils.smoothstep(normal,1.5,12)
   if(fresh){
    v*=1-.65*severity
    if(normal>5)car.hit=Math.max(car.hit,.29+.55*severity)
    else if(normal>1)car.onCue?.('bump',normal)
   }
   lateral=-side*Math.min(v,2.7,normal*(.07+.15*severity))
   if(side*car.yawRate>0)car.yawRate*=.35
   if(fresh)car.yawRate-=side*severity*.85
   if(side*yaw>0)yaw=damp(yaw,0,18+severity*8,dt)
   const pressure=Math.max(0,side*demand-traction)+Math.max(0,side*steer)*traction*.25*MathUtils.smoothstep(v,10,35)
   v=Math.max(0,v-dt*(1.3+.06*v+.1*Math.abs(demand)+4*pressure))
  }
 }
 const upper=onDeck(distance,car.x)
 const secret=dirt(distance)&&car.x< -1.6
 const sand=beach(distance,x)
 const wet=sand&&submerged(distance,x,car.time)
 const pace=routePace(distance,car.x,car.time,upper,secret,sand&&!wet)
 distance+=(reverse?-1:1)*Math.sqrt(Math.max(.4*v*v,v*v-lateral*lateral))*dt*(reverse?1:pace)/clamp(1+curve*x,.84,1.16)
 if(distance< -length){distance=-length;v=0}
 const impact=car.air?null:specialHazard(oldDistance,distance,x,car.time)
 if(impact==='GÜTERZUG'){
  distance=oldDistance+Math.max(0,stopLine-wrap(oldDistance))
  v=0
 }
 const previousBest=car.furthest
 const fresh=distance>previousBest
 car.furthest=Math.max(distance,car.furthest)
 const passed=mark=>{
  const target=Math.floor(oldDistance/length)*length+mark
  return previousBest<target&&oldDistance<target&&distance>=target
 }
 if(upper){
  for(const [offset,lane] of deckGates){
   if(!passed(layout.fork+offset))continue
   if(Math.abs(x-lane)>2.1){
    v*=.74;car.hit=.32;car.message='TOR VERFEHLT';car.notice=.8
   }else reward(car,'HÖHENROUTE',6)
  }
 }
 if(secret&&passed(layout.cut+5)){
  car.smash=car.time
  car.smashLap=Math.floor(distance/length)
  reward(car,'GEHEIMWEG',12)
  car.onCue?.('shortcut')
 }
 if(!bypass)car.gateCrash=false
 if(gateHit(car.distance,distance,x,car.time)){
  v*=.68;car.hit=.32;car.gateCrash=true
 }else if(bypass&&!car.gateCrash&&passed(254)){
  reward(car,'ABKÜRZUNG',15);burst(car,'EXPRESS',.55)
  car.onCue?.('shortcut')
 }
 car.padTime=Math.max(0,car.padTime-dt)
 const effect=car.air||!fresh?0:padAt(car.distance,distance,x)
 if(effect){
  car.padTime=.85;car.pad=effect
  car.onCue?.('pad',effect)
  v=effect>0?Math.max(v,Math.min(spec.top,v+8)):v*.71
 }
 if(impact&&car.time>=(car.clearAt??0)){
  car.clearAt=car.time+.85;v*=.61
  car.hit=.42;car.contact=true;car.message=impact+'  ·  KONTAKT';car.notice=.88
 }
 if(course.zone===9)for(const [i,[mark,lane]] of checkpoints.entries()){
  if(!passed(mark))continue
  if(i===0)car.safari=0
  if(Math.abs(x-lane)<=4.5){
   car.safari=(car.safari??0)+1
   reward(car,'SAVANNE '+car.safari+'/3',9)
   if(car.safari===3)burst(car,'SAFARI-TURBO',1.7)
  }else{v*=.84;car.message='TOR VERPASST';car.notice=.85}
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
    car.onCue?.('ring',car.rings)
    reward(car,car.rings===3?'TRIPLE TURBO':'RING '+car.rings+'/3',car.rings===3?18:6)
    if(car.rings===3){
     const jackpot=course.id==='vegas'
     if(jackpot){car.score+=777;car.message='JACKPOT  +777 PTS'}
     burst(car,'TRIPLE TURBO',jackpot?2.1:1.45)
    }
   }
  }
 }
 const wasFlying=car.air,crest=car.crestAir
 updateFlight(car,car.distance,distance,v,dt)
 if(car.air&&!car.crestAir){
  car.airPitch=damp(car.airPitch,(Number(braking)-Number(gas))*.17,4,dt)
  car.airRoll=damp(car.airRoll,steer*.36,4,dt)
  car.tilt+=car.airPitch
 }else if(wasFlying&&!crest){
  if(Math.abs(car.airRoll)<.11&&Math.abs(car.airPitch)<.09&&Math.abs(lateral)<6&&!car.contact){
   reward(car,'PERFEKTE LANDUNG',16)
   car.onCue?.('perfectLanding')
   v=Math.max(v,Math.min(spec.top,v+6))
   burst(car,'LANDUNGSBOOST',.46)
  }else{
   car.unsettled=clamp(Math.abs(car.airPitch)*4+Math.abs(car.airRoll)*2+Math.abs(lateral)*.03,0,1)
   if(Math.abs(car.airRoll)>.24){v*=.92;car.hit=.22}
  }
  car.pitch+=car.airPitch*.52;car.bodyRoll+=car.airRoll*.32
  car.airRoll=car.airPitch=0
 }
 // Sprung mass follows the road with a damped rebound after touchdown.
 const spring=spec.spring*1.95
 if(wasFlying&&!car.air)car.springSpeed=-Math.min(5,1.2+Math.abs(car.vertical)*.28+car.unsettled)
 const ground=car.air?0:surface(distance)+(curbSide?curbLoad*(.045+.023*Math.sin(distance*1.6)):road.paint?.013:0)-(road.drag>=2?.022:0)
 car.springSpeed+=dt*((ground-car.travel)*spring*spring-.84*spring*car.springSpeed)
 car.travel=clamp(car.travel+car.springSpeed*dt,-.14,.11)
 car.angle=Math.round(Math.abs(yaw-Math.atan2(lateral,Math.max(12,v)))*180/Math.PI)
 if(!car.air&&slide>.24&&car.angle>=22&&car.angle<=39&&gas)car.precision+=dt
 car.rearDistance=distance+car.spin
 Object.assign(car,{distance,x,v,steer,lateral,slip,yaw})
 skills(car,curve,dt)
 recordLap(car,oldDistance,dt)
}
function recordLap(car,oldDistance,dt){
 const distance=car.distance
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
export function updateDraft(car,bots,dt){
 // Follow the strongest wake only. Both distance and lateral offset fade
 // the pull, so moving out to pass releases it smoothly.
 let tow=0
 if(car.v>24&&!car.air&&!car.hit&&!car.contact&&car.gear!==-1)for(const b of bots){
  if(b.gone||b.finish||b.air||b.lift>.1||b.speed<18)continue
  const gap=relative(b.d,car.distance)
  if(gap<=5||gap>=32)continue
  const alignment=1-MathUtils.smoothstep(Math.abs(car.x-b.x),.55,2.1)
  tow=Math.max(tow,alignment*(1-MathUtils.smoothstep(gap,7,32)))
 }
 car.tow=tow
 car.draft=tow>.04
 if(car.draft&&!car.boost)car.nitro=Math.min(100,car.nitro+dt*11*tow)
}
const paceByLevel={easy:.78,medium:1,hard:1.12}
export function advanceBots(bots,car,elapsed,dt,goal=Infinity){
 for(const b of bots){
  if(b.finish){
   b.speed=Math.max(15,b.speed-12*dt);b.d+=dt*b.speed
   continue
  }
  const gap=relative(b.d,car.distance)
  const style=b.style??styles[b.i]
  b.time=elapsed
  if(b.power){
   const old=b.d
   Object.assign(b,poweredDrive(b,old,b.speed,1,0,0,dt))
   if(b.d>=goal)b.finish=finishTime(elapsed,dt,b.d,goal,old)
   continue
  }
  b.reserve??=style==='strategist'?2.8:1.75
  const spec=handling
  let speed=Math.min(spec.top,(alternate(b.d,b.x)?upperPlans:plans)[b.i][index(b.d)])
  const old=b.d
  const pace=paceByLevel[b.difficulty]??1
  // Allow the field to launch in parallel before opening up lateral movement.
  b.gridD??=old
  const freedom=MathUtils.smoothstep(old-b.gridD,40,90)
  const side=b.i%2?1:-1
  const curve=turn(old+12)
  let lane=side*3.4-clamp(curve*114,-2.1,2.1)
  const straight=Math.abs(curve)<.004&&Math.abs(turn(old+60))<.006
  const attacking=gap<0&&gap>-36
  const counter=attacking&&elapsed<b.counterUntil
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
  const deploy=counter||(style==='strategist'?last:attacking||last||style==='risk'&&old>280)
  if(counter&&gap< -7)lane=car.x+(car.x>0?-3.4:3.4)
  speed=Math.min(spec.top,speed*pace)
  // Match a timed start without spending the rival's nitro reserve.
  if(car.launched&&!b.launched)launch(b,0)
  const starting=b.turbo>0
  b.turbo=Math.max(0,(b.turbo??0)-dt)
  const nitro=!starting&&b.reserve>0&&straight&&!b.air&&deploy
  b.boost=starting||nitro
  if(nitro){b.reserve-=dt;speed=Math.min(spec.nitroTop,speed+(spec.nitroTop-spec.top))}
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
  const a=wrap(old)
  if(a>=layout.fork-108&&a<layout.fork+layout.span){
   if(forked(old)?b.x*layout.side>0:style==='risk'||style==='technician'||counter&&car.x*layout.side<0){
    lane=(deckGates.find(([offset])=>a<layout.fork+offset+3)??deckGates.at(-1))[1]
   }else lane=-3.3*layout.side
  }
  if(a>=layout.cut-88&&a<layout.cut+160)lane=style==='risk'||style==='hunter'&&(counter||dirt(old)&&b.x< -1.6)?-4.5:2
  lane=eventLane(old,b.x,b.speed,elapsed,style)??lane
  if(course.express&&a>=88&&a<258&&style==='risk'){
   const when=elapsed+(221-a)/Math.max(20,b.speed||0)
   lane=gateLane(when)>15?11.8:18.3
  }
  // Commit to the current side before the island. At low speed a late
  // lane change could otherwise carry the car across the divider.
  if(citySplit(old,78))lane=4.75*(citySplit(old,22)?Math.sign(b.x)||side:side)
  const [left,right]=limits(old,b.x)
  const drift=!b.air&&b.speed>31&&Math.abs(curve)>.009&&!block&&!citySplit(old)&&!forked(old)&&!dirt(old)
  const overcook=drift&&style==='risk'&&Math.sin(elapsed*1.6)>.64
  if(overcook){
   lane=Math.sign(curve)*(curve>0?right:-left)
   b.reaction='?!';b.reactionUntil=elapsed+.6
  }
  const target=drift?-Math.sign(curve)*(overcook?.46:style==='technician'?.26:.15):0
  b.slip=damp(b.slip||0,target,6,dt)
  b.bodyRoll=damp(b.bodyRoll||0,-b.slip*.19,7,dt)
  lane=clamp(lane,left+.25,right-.25)
  const oldX=b.x
  if(!b.air&&Math.abs(gap)>5){const step=dt*freedom*(style==='risk'?7:5);b.x+=clamp(lane-b.x,-step,step)}
  b.yaw=damp(b.yaw||0,b.slip+Math.atan2(b.x-oldX,dt*(b.speed+15||15)),7,dt)
  b.gear??=1
  b.shift=Math.max(0,(b.shift??0)-dt)
  if(!b.air){
   const v=b.speed??0
   const tow=counter&&gap< -5&&Math.abs(b.x-car.x)<2.1?4:0
   const accel=engineThrust(v,b.shift)*pace+tow-9.81*grade(b.d)+(starting?turboThrust:nitro?nitroThrust:0)
   b.speed=Math.max(0,v-dt*spec.brake,Math.min(v+dt*accel,speed))
   changeGear(b,b.speed)
  }
  b.x=clamp(b.x,left,right)
  const upper=onDeck(old,b.x)
  const sand=beach(old,b.x)
  const wet=sand&&submerged(old,b.x,elapsed)
  if(!b.air)b.speed=Math.max(0,b.speed-dt*roadContact(old,b.x,elapsed).drag)
  b.d+=b.speed*dt*routePace(old,b.x,elapsed,upper,dirt(old)&&b.x< -1.6,sand&&!wet)
  if(gateHit(old,b.d,b.x,elapsed)){b.speed*=.68;b.gateCrash=true}
  if(!divided(old))b.gateCrash=false
  if(divided(old)&&b.x>9.5&&!b.gateCrash&&a<254&&a+b.d-old>=254)b.turbo=Math.max(b.turbo,.55)
  if(upper)for(const [offset,lane] of deckGates){
   const gate=layout.fork+offset
   if(a<gate&&a+b.d-old>=gate&&Math.abs(b.x-lane)>2.1)b.speed*=.74
  }
  for(const other of bots){
   if(other===b||other.power||Math.abs(other.x-b.x)>2.35)continue
   const gapBefore=relative(other.d,old)
   if(gapBefore>0&&gapBefore<4.4+b.speed*dt){
    b.d=old+Math.max(0,gapBefore-4.4)
    b.speed=Math.min(b.speed,other.speed||0)
   }
  }
  const impact=b.air?null:specialHazard(old,b.d,b.x,elapsed)
  if(impact==='GÜTERZUG'){b.d=old+Math.max(0,stopLine-wrap(old));b.speed=0}
  else if(impact&&elapsed>=(b.clearAt??0)){b.speed*=.61;b.clearAt=elapsed+.85}
  if(course.zone===9)for(const [mark,target] of checkpoints){
   if(a<mark&&a+b.d-old>=mark&&Math.abs(b.x-target)>4.5)b.speed*=.84
  }
  const effect=b.air?0:padAt(old,b.d,b.x)
  if(effect)b.speed=effect>0?Math.max(b.speed,Math.min(spec.top,b.speed+8)):b.speed*.71
  if(!b.air&&contact(old,b.d,b.x,elapsed)==='hit')b.speed*=.72
  updateFlight(b,old,b.d,b.speed,dt)
  if(Math.floor(b.d/length)>Math.floor(old/length))b.reserve=style==='strategist'?2.8:1.75
  if(b.d>=goal){b.finish=finishTime(elapsed,dt,b.d,goal,old);continue}
  if(car.power){b.previousGap=undefined;b.touching=false;continue}
  const dx=car.x-b.x
  const separation=relative(b.d,car.distance)
  if(b.previousGap>0&&gap<=0&&gap>-3&&Math.abs(dx)>2.35&&Math.abs(dx)<3.65&&car.v>26&&!car.hit&&!car.contact&&!car.air&&!b.air&&elapsed>(b.rewardAt||0)){
   burst(car,'ÜBERHOLBOOST',.32)
   car.near=.32
   if(Math.abs(dx)<2.78)car.slow=.24
   reward(car,'KNAPP VORBEI',12);b.rewardAt=elapsed+6
  }
  b.previousGap=gap
  // Keep the contact through tiny gaps caused by overlap correction.
  if(Math.abs(separation)>4.5||Math.abs(dx)>2.58||Math.abs(car.lift-b.lift)>=1.35)b.touching=false
  if(Math.abs(separation)<4.16&&Math.abs(dx)<2.33&&Math.abs(car.lift-b.lift)<1.35){
   const fresh=!b.touching
   b.touching=true
   b.rewardAt=elapsed+6
   const share=spec.mass/(spec.mass+car.spec.mass)
   const direction=Math.sign(separation)
   const closing=(signedSpeed(car)-b.speed)*direction
   const depth=4.18-Math.abs(separation)
   const overlap=2.35-Math.abs(dx)
   // A bumper stays a bumper even after the speeds have equalised.
   // A glancing corner clips the side instead of stopping the pass.
   if(depth<overlap&&Math.abs(separation)>2.5){
    b.d+=direction*depth
    if(closing<=0)continue
    const impulse=closing*1.08*direction
    car.v=car.gear===-1?Math.max(0,car.v+impulse*share):clamp(car.v-impulse*share,0,Math.max(car.v,car.spec.top))
    b.speed=clamp(b.speed+impulse*(1-share),0,b.boost?spec.nitroTop:Math.max(b.speed,spec.top))
    if(closing>5){
     car.yawRate+=clamp(dx*closing*.024,-.8,.8)
     if(fresh)car.hit=Math.max(car.hit,.42)
     settleSlide(car)
     car.contact=true
     breakChain(car)
    }else if(fresh&&closing>1)car.onCue?.('bump',closing)
   }else{
    const side=Math.sign(dx)||1
    car.rubUntil=elapsed+.16
    car.rubSide=-side
    b.bodyRoll-=side*.045
    const [lo,hi]=limits(car.distance,car.x)
    const [botLo,botHi]=limits(b.d,b.x)
    const margin=Math.min(Math.abs(Math.sin(car.yaw))*1.6,(hi-lo)*.4)
    const room=Math.max(0,side>0?hi-margin-car.x:car.x-lo-margin)
    const botRoom=Math.max(0,side>0?b.x-botLo:botHi-b.x)
    const clearance=overlap+(fresh?.09:0)
    const push=Math.min(room,Math.max(clearance*share,clearance-botRoom))
    const sideSpeed=dt>0?(b.x-oldX)/dt:0
    car.x+=side*push
    b.x-=side*Math.min(botRoom,clearance-push)
    const sideClosing=side*(sideSpeed-car.lateral)
    sideContact(car,side,sideClosing,separation,room<=push,fresh)
    if(fresh&&sideClosing>1&&sideClosing<=5)car.onCue?.('bump',sideClosing)
    car.contact=true
    breakChain(car)
   }
  }
 }
 updateDraft(car,bots,dt)
}


