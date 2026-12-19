import {kern} from './kern.js'
import {updateTransfer} from './drift-style.js'
import {beach,submerged,pass} from './specials.js'
import {setObstacles,approach,laneAt,obstacles} from './obstacles.js'
import {pads,setPads} from './pads.js'
import {crests,ramp,citySplit,layout,drivingTurn,onDeck,forked,dirt,limits,deckHeight,inSector,course,grade,surface,deckGates,divided,selectCourse,turn,length,wrap} from './route.js'
import {roadContact,gripFactor} from './chassis.js'
import {handling,setupFor} from './fleet.js'
import {MathUtils} from 'three'
import {ROCKET} from './action.js'
import {planDuel} from './rival-tactics.js'
const {clamp,damp}=MathUtils
export const launchWindow=.42
export const driftGoals=[36,90,160]
export const driftLevel=points=>driftGoals.filter(goal=>points>=goal).length
function burst(car,label,duration){
 if(duration<car.turbo)return
 car.turbo=duration
 car.turboLabel=label
}
export function launch(car,remaining){
 const packet=new Float64Array([+!!car.launched,remaining,car.turbo??0,0])
 stage(10,packet)
 if(packet[3]){car.launched=true;car.onCue?.('launch');burst(car,'BLITZSTART',packet[2])}
}
export function newDriver(type='coupe',equal=false){
 return {brakeHeld:false,furthest:0,rings:0,travel:0,springSpeed:0,angle:0,precision:0,type,spec:equal?handling:setupFor(type),transfer:0,prevGas:0,prevSteer:0,kick:0,unsettled:0,wheelspin:0,scrape:0,near:0,distance:0,x:0,v:0,steer:0,lateral:0,slip:0,yaw:0,hit:0,pad:0,padTime:0,gear:1,shift:0,air:false,lift:0,tilt:0,landing:0,
  bodyRoll:0,pitch:0,yawRate:0,airPitch:0,airRoll:0,boost:false,nitro:35,draft:false,tow:0,curbSide:0,
  score:0,combo:0,chain:0,driftPoints:0,driftDir:0,dirty:false,corner:0,line:0,
  switches:0,slideSide:0,switchAt:0,styleCue:'',styleAt:-1,
  turbo:0,turboLabel:'',launched:false,message:'',notice:0,lapTimes:[],lastLap:0,time:0}
}

// Compute braking points backwards from each apex.
let n,advice,plans,upperAdvice,upperPlans
const index=d=>Math.floor(wrap(d)*n/length)%n
function profile(bends,grip,brake,top){
 const p=new Float64Array(bends.length+4)
 p.set([grip,brake,top,length]);p.set(bends,4)
 stage(9,p)
 return p.subarray(4)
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
 // Stagger the qualifying pace instead of placing every faster car ahead
 // of every slower car. Each slot keeps its own fixed plan for the race.
 const speeds=path=>[3,2,3.5,2.5,3.75].map(i=>profile(path,handling.grip*(.46+i*.085),handling.brake*(.62+i*.075),54+i*4))
 advice=profile(bends,handling.grip*.92,handling.brake*.82,handling.nitroTop)
 upperAdvice=profile(raised,handling.grip*.92,handling.brake*.82,handling.nitroTop)
 plans=speeds(bends)
 upperPlans=speeds(raised)
}

loadCourse()
const alternate=(d,x)=>onDeck(d,x)||citySplit(d)&&x>0
export const brakeSpeed=(d,x=0)=>(alternate(d,x)?upperAdvice:advice)[index(d)]
function breakChain(c){
 c.switches=c.slideSide=c.switchAt=0
 c.driftLinks=0;c.dirty=true;c.combo=c.chain=c.driftPoints=0
 c.turbo=c.precision=0
}
export const signedSpeed=car=>car.gear===-1?-car.v:car.v
export const reverseLimit=12
export function partyImpact(car,{dx,dv,back,hard,fresh=true}){
 const p=state(car)
 const d=Math.max(-length,car.distance-Math.sign(signedSpeed(car))*back)
 const event=new Float64Array([dx,dv,back,+!!hard,+!!fresh,...limits(d,car.x),length,+!!car.boost])
 if(!kern.partyImpact(p,event))throw Error('Ungültiger Netzwerk-Kontakt')
 syncMotion(car,p)
 ;[car.distance,car.x,car.v,car.lateral]=p
 if(dx){car.rubUntil=car.time+.16;car.rubSide=-Math.sign(dx)}
 car.contact=true
 breakChain(car)
}
function poweredDrive(car,old,v,gas,brake,input){
 powerRow.set([car.power.kind,old,car.x,v,0,car.power.left,0,0,0,0,gas,brake])
 if(!kern.raceItems(powerRow))throw Error('Ungültiger Item-Antrieb')
 const d=powerRow[1]
 powerSteering(powerRow,car,d,powerRow[3],input)
 stage(12,powerRow)
 syncPower(car,powerRow)
 return {d,speed:powerRow[1]}
}
export function driveCar(car,keys,dt){
 if(dt!==1/120)throw Error('Kern requires 120 Hz')
 let {distance,x,v,steer,lateral,slip,yaw,spec}=car
 let input=Number(keys.has('d'))-Number(keys.has('a'))||keys.axis||0
 // Key presses overlap during a quick reversal. The Set retains press order.
 if(keys.has('a')&&keys.has('d')){
  for(const key of keys)if(key==='a'||key==='d')input=key==='d'?1:-1
 }
 const s=keys.has('s')?1:keys.brake||0,w=keys.has('w')?1:keys.gas||0
 if(car.power){
  car.switches=car.slideSide=car.switchAt=0
  const result=poweredDrive(car,distance,v,w,s,input)
  car.time+=dt
  playerCourse(car,distance,result.d,car.x,result.speed,w,s,car.steer,0,true)
  Object.assign(car,{distance:result.d,v:result.speed,furthest:Math.max(car.furthest,result.d),
   rearDistance:result.d,prevGas:car.power.kind===ROCKET?1:w,prevSteer:car.steer,
   hit:0,contact:false,slow:0,scrape:0,wallSide:0,lateral:0,slip:0,yawRate:0,
   airPitch:0,airRoll:0,bodyRoll:0,pitch:0,turbo:0,padTime:0,notice:0,driftDir:0,
   driftPoints:0,handbrake:false,wheelspin:0,unsettled:0,limiter:0})
  recordLap(car)
  return
 }
 const p=state(car)
 const curve=drivingTurn(distance+v*.085,x),oldSpeed=v,oldDistance=distance
 car.time+=dt
 for(const key of ['notice','slow','scrape','near'])car[key]=Math.max(0,(car[key]??0)-dt)
 const road=roadContact(distance,x,car.time)
 const [min,max]=limits(distance,x)
 const curbSide=!car.air&&road.curb?(x-min<max-x?-1:1):0
 const curbLoad=curbSide?MathUtils.smoothstep(.48-Math.min(x-min,max-x),0,.38):0
 if(curbSide&&curbSide!==car.curbSide)car.springSpeed+=Math.min(.95,.012*v+.06*Math.abs(lateral))
 car.curbSide=curbSide
 const sand=beach(distance,x)
 routeSample(playerRoute,0,distance,x,car.time,sand)
 stage(11,playerRoute)
 const pace=playerRoute[0]
 const slope=grade(distance)+(x*layout.side>0?(deckHeight(distance+1)-deckHeight(distance-1))/2:0)
 p.set([input,w,s,+keys.has(' '),curve,slope,road.grip*(1-.09*curbLoad),road.drag+curbLoad*v*.013,road.pull,min,max,pace],24)
 p[38]=+keys.has('shift');p[48]=brakeSpeed(distance+v*.3,x);p[50]=+road.ice
 if(!kern.raceMotion(p))throw Error('Ungültiger Fahrzustand')
 const gas=p[46],braking=p[47],hand=keys.has(' ')&&v>13&&!car.air
 if(hand&&!car.handbrake)car.onCue?.('hand')
 car.handbrake=hand
 car.wheelspin=damp(car.wheelspin,!car.air&&v<2&&keys.has(' ')&&p[12]>0?gas:0,10,dt)
 car.spin=(car.spin||0)+car.wheelspin*dt*25
 if(car.gear!==-1&&p[12]===-1)breakChain(car)
 syncMotion(car,p)
 ;[distance,x,v,lateral,yaw,,steer,slip]=p
 if(distance< -length){distance=-length;v=0}
 car.boost=!!p[45]
 car.contact=car.releaseTime===.24
 if(car.contact&&oldSpeed>12)car.scrape=.12
 // Keep body movement separate from tire grip and the contact footprint.
 const rollLoad=p[44]*.034*spec.roll/spec.spring+slip*.022
 const bank=car.air?0:curbSide*curbLoad*.048-clamp(rollLoad,-.15,.15)
 car.bodyRoll=damp(car.bodyRoll,bank,spec.spring*.65,dt)
 const dive=clamp((v-oldSpeed)/dt,-35,35)*.028/spec.spring-.008*car.transfer
 car.pitch=damp(car.pitch,car.air?0:dive,spec.spring*(braking?.72:.56),dt)
 const wasFlying=car.air
 const events=playerCourse(car,oldDistance,distance,x,v,gas,braking,steer,lateral,false)
 distance=events[1];v=events[3]
 // Sprung mass follows the road with a damped rebound after touchdown.
 const spring=spec.spring*1.95
 if(wasFlying&&!car.air)car.springSpeed=-Math.min(5,1.2+Math.abs(car.vertical)*.28+car.unsettled)
 const ground=car.air?0:surface(distance)+(curbSide?curbLoad*(.045+.023*Math.sin(distance*1.6)):road.paint?.013:0)-(road.drag>=2?.022:0)
 car.springSpeed+=dt*((ground-car.travel)*spring*spring-(car.springSpeed>0?1.18:.98)*spring*car.springSpeed)
 car.travel=clamp(car.travel+car.springSpeed*dt,-.14,.11)
 // Drop stored energy at the bump stops instead of rebounding twice.
 if((car.travel===-.14&&car.springSpeed<0)||(car.travel===.11&&car.springSpeed>0))car.springSpeed=0
 car.rearDistance=distance+car.spin
 Object.assign(car,{distance,x,v,steer,lateral,slip,yaw})
 skills(car,curve)
 recordLap(car)
}
function recordLap(car){
 if(car.crossing){
  const crossing=car.crossing
  car.rings=0
  car.lapTimes.push(crossing-car.lastLap);car.lastLap=crossing
 }
}

export const styles=['blocker','technician','risk','strategist','hunter']
const relative=(a,b)=>wrap(a-b+length*.5)-length*.5
const paceByLevel={easy:.78,medium:1,hard:1.12}
export function advanceBots(bots,car,elapsed,dt,goal=1e7){
 if(dt!==1/120)throw Error('Kern requires 120 Hz')
 advanceField(bots,car,elapsed,goal)
}

// Reuse fixed-width buffers for each car and grid.
const packets=new WeakMap()
function state(car){
    if(!packets.has(car))packets.set(car,new Float64Array(80))
    const p=packets.get(car), s=car.spec
    p.set([car.distance,car.x,car.v,car.lateral,car.yaw,car.yawRate,car.steer,car.slip,
        car.transfer,car.lock??0,car.kick,car.driftDir,car.gear,car.shift,+car.brakeHeld,car.turbo,
        s.accel,s.brake,s.top,s.grip,s.response,s.drift,s.rough,s.aero])
    p.set([car.nitro,s.nitroTop,0,car.lift,car.vertical??0,+car.air,0,21,0,0,0,0],36)
    p.set([1,car.limiter??0,0,car.hit,car.recovery??0,car.exitTime??0,car.counterTime??0,
        car.oversteer??0,car.releaseTime??0,car.wallSide??0,0,0,car.unsettled],48)
    p.set([car.prevSteer,car.prevGas,car.coast??0,0,0,+(!!car.perfect&&car.turboLabel==='PERFEKTER DRIFT'),car.tow],73)
    return p
}
function syncMotion(c,p){
    ;[c.yawRate,c.steer,c.slip,c.transfer,c.lock,c.kick,c.driftDir,c.gear,c.shift,c.brakeHeld,c.turbo]=p.subarray(5,16)
    c.nitro=p[36]
    c.limiter=p[49]
    ;[c.hit,c.recovery,,c.counterTime,c.oversteer,c.releaseTime,c.wallSide]=p.subarray(51,58)
    c.unsettled=p[60]
    ;[c.prevSteer,c.prevGas,c.coast]=p.subarray(73,76)
}
const powerRow=new Float64Array(12)
const grids=new WeakMap()
const slices=new WeakMap()
function rowsOf(buffer,width,start=0){
    let rows=slices.get(buffer)
    if(!rows){
        rows=Array.from({length:(buffer.length-start)/width},(_,i)=>buffer.subarray(start+i*width,start+(i+1)*width))
        slices.set(buffer,rows)
    }
    return rows
}
function gridStep(bots,car,elapsed,goal){
    if(grids.get(bots)?.contacts.length!==bots.length*16)grids.set(bots,{grid:new Float64Array(10+bots.length*32),contacts:new Float64Array(bots.length*16),
        routes:new Float64Array(bots.length*24),motion:new Float64Array(bots.length*12),pace:new Float64Array(bots.length*6),power:new Float64Array(bots.length*12)})
    const {grid,contacts,routes,motion}=grids.get(bots)
    grid.set([length,goal,elapsed,car.distance,car.x,car.v,handling.top,handling.nitroTop,handling.accel,handling.brake])
    for(const [i,b] of bots.entries()){
        const old=b.d,a=wrap(old),style=b.style??styles[b.i]
        const row=rowsOf(grid,32,10)[i]
        const link=rowsOf(contacts,16)[i]
        // Keep contact history attached to the rival even when the field is reordered.
        link[10]=+(b.previousGap!=null&&!!b.touching)
        link[11]=b.previousGap??0
        link[12]=Math.max(0,(b.rewardAt??0)-elapsed+1/120)
        link[4]=b.x;link[9]=old;link[8]=0
        row.fill(0)
        ;[row[10],row[11]]=limits(old,b.x)
        row[0]=old;row[1]=b.x;row[2]=b.speed??0
        if(b.finish||b.power){row[31]=1;continue}
        if(b.gridD==null){b.gridD=old;b.slideTicks=0}
        b.reserve??=style==='strategist'?2.8:1.75
        if(car.launched&&!b.launched)launch(b,0)
        const gate=deckGates.find(([offset])=>a<layout.fork+offset+3)??deckGates.at(-1)
        routes.set([a,b.x,b.speed??0,elapsed,course.zone,styles.indexOf(style),layout.fork,layout.span,
            layout.side,layout.cut,gate?.[1]??0,+!!course.express,+!!citySplit(old,78),+!!citySplit(old,22),
            b.i,relative(old,car.distance),b.counterUntil??0,car.x],24*i)
        const block=approach(old,108)
        const center=block?laneAt(block,elapsed+(block.d-a)/Math.max(20,b.speed||0)):0
        const pad=pads.find(([d])=>wrap(d-old)<=36)
        row.set([styles.indexOf(style),paceByLevel[b.difficulty]??1,b.gridD,turn(old+12),turn(old+60),turn(old+65),
            (alternate(old,b.x)?upperPlans:plans)[b.i][index(old)]],3)
        row.set([grade(old),+!!b.air,b.counterUntil??0,b.reserve,b.turbo??0,b.shift??0,b.slip??0,b.bodyRoll??0,b.yaw??0,
            0,0,+!!block,center,block?block.w+1.6:0,pad?.[1]??0,pad?.[2]??0,
            +(!block&&!citySplit(old)&&!forked(old)&&!dirt(old))],12)
    }
    stage(2,routes)
    for(let i=0;i<bots.length;i++){
        const row=rowsOf(grid,32,10)[i]
        row[21]=routes[18+i*24]
        row[22]=routes[19+i*24]
        if(!row[31])planDuel(row,bots[i],bots,car,length,goal)
    }
    if(!kern.raceGrid(grid))throw Error('Ungültiges KI-Feld')
    return grids.get(bots)
}
export function resolveContacts(car,bots,contacts,elapsed){
    const p=state(car)
    p.set(limits(car.distance,car.x),33)
    p[38]=+!!car.boost;p[45]=+!!car.contact
    for(const [i,b] of bots.entries()){
        const row=rowsOf(contacts,16)[i]
        if(car.power||b.power||b.finish||b.gone){
            row.fill(0);b.previousGap=undefined;b.touching=false;b.rewardAt=0
            continue
        }
        row.set([b.d,b.x,b.speed,b.lift??0])
        row.set(limits(b.d,b.x),5)
        row[7]=+!!b.air;row[8]=1
    }
    if(!kern.raceContacts(p,contacts,length))throw Error('Ungültiger Verkehr')
    syncMotion(car,p)
    ;[car.distance,car.x,car.v,car.lateral]=p
    car.tow=p[79];car.draft=car.tow>.04
    if(p[46]){
        car.near=.32
        if(p[46]===2)car.slow=.24
        if(car.turbo===.32)car.turboLabel='ÜBERHOLBOOST'
        car.message='KNAPP VORBEI  +12%';car.notice=1.05
    }
    if(p[47]){car.contact=true;breakChain(car)}
    for(const [i,b] of bots.entries()){
        const row=rowsOf(contacts,16)[i]
        if(!row[8])continue
        b.d=row[14];b.x=row[15];b.speed=row[2]
        b.touching=!!row[10];b.previousGap=row[11];b.rewardAt=elapsed+row[12]
        if(row[13]===2){
            car.rubUntil=elapsed+.16;car.rubSide=b.x>car.x?1:-1
            b.bodyRoll+=car.rubSide*.045
        }
    }
}

function stage(id,p){
    if(!kern.raceStage(id,p))throw Error('Ungültiger Rennzustand · '+id)
}
const courseBatches=new Map()
function courseBatch(count){
    let batch=courseBatches.get(count)
    if(batch?.source===obstacles&&batch.course===course)return batch
    const scene=[deckGates.length,pads.length,obstacles.length]
    for(const [d,x] of deckGates)scene.push(layout.fork+d,x)
    for(const pad of pads)scene.push(...pad)
    for(const o of obstacles)scene.push(o.d,o.x,o.w,o.travel,+!!o.vent)
    const p=new Float64Array(scene.length+64*count)
    p.set(scene)
    const rows=Array.from({length:count},(_,i)=>p.subarray(scene.length+i*64,scene.length+(i+1)*64))
    batch={source:obstacles,course,p,rows}
    courseBatches.set(count,batch)
    return batch
}
function courseInput(row,c,old,d,x,v,time,mode,goal,gas=0,braking=0,steer=0,lateral=0){
    const from=wrap(old)
    row.set([old,d,x,v,length,time,course.zone,mode,+onDeck(old,c.x),+(dirt(old)&&c.x< -1.6),+!!course.express,
        layout.cut,c.furthest??old,c.spec?.top??handling.top,ramp(old),ramp(d),crests.find(mark=>mark>from)??length+1,
        course.gravity??21,c.lift??0,c.tilt??0,c.vertical??0,+!!c.air,+!!c.crestAir,+!!c.orbit,c.landing??0,
        +!!c.contact,c.hit??0,c.clearAt??0,+!!c.gateCrash,c.turbo??0,c.nitro??0,c.rings??0,c.safari??0,c.score??0,
        c.padTime??0,c.pad??0,gas,braking,steer,lateral,c.airPitch??0,c.airRoll??0,c.pitch??0,c.bodyRoll??0,
        c.unsettled??0,c.lapTimes?.length??0,+(course.id==='vegas'),c.x])
    row.set([+onDeck(old,x),course.sector.start,course.sector.end,goal,+(c.style==='strategist')],58)
}
function courseOutput(c,r){
    ;[c.lift,c.tilt,c.vertical]=r.subarray(18,21)
    c.air=!!r[21];c.crestAir=!!r[22];c.orbit=!!r[23];c.landing=r[24]
    if(r[55])obstacles[r[55]-1].hit=r[5]
    if(r[7]!==2){
        c.clearAt=r[27];c.gateCrash=!!r[28];c.turbo=r[29]
    }
    if(!c.lapTimes){
        c.d=r[1];c.speed=r[3]
        if(r[56])c.finish=r[56]
        if(r[57])c.reserve=r[57]
        return
    }
    c.crossing=r[56]
    if(r[7]===2)return
    c.furthest=r[12];c.contact=!!r[25];c.hit=r[26]
    ;[c.nitro,c.rings,c.safari,c.score,c.padTime,c.pad]=r.subarray(30,36)
    ;[c.airPitch,c.airRoll,c.pitch,c.bodyRoll,c.unsettled]=r.subarray(40,45)
    if(r[50])c.turboLabel=['','EXPRESS','SAFARI-TURBO','TRIPLE TURBO','LANDUNGSBOOST'][r[50]]
    if(r[51]===1){c.smash=c.time;c.smashLap=Math.floor(r[1]/length)}
    if(r[51])c.onCue?.('shortcut')
    if(r[52])c.onCue?.('pad',r[52])
    if(r[53])c.onCue?.('ring',r[53])
    if(r[54])c.onCue?.('perfectLanding')
    if(r[48]===8)c.obstacleNearAt=c.time
    if(r[48]){
        const labels=['','TOR VERFEHLT','HÖHENROUTE','GEHEIMWEG','ABKÜRZUNG','SAVANNE '+c.safari+'/3',
            'TOR VERPASST','HINDERNIS  −28 %','NITRO',c.rings===3?'TRIPLE TURBO':'RING '+c.rings+'/3',
            'PERFEKTE LANDUNG','JACKPOT  +777 PTS','GÜTERZUG  ·  KONTAKT','CONTAINER  ·  KONTAKT','VERKEHR  ·  KONTAKT']
        c.message=labels[r[48]]+(r[49]&&r[48]<11?'  +'+r[49]+'%':'')
        c.notice=r[48]===1?.8:r[48]>=12?.88:r[49]?1.05:.85
    }
}
function playerCourse(c,old,d,x,v,gas,braking,steer,lateral,powered){
    const {p,rows:[r]}=courseBatch(1)
    courseInput(r,c,old,d,x,v,c.time,powered?2:0,(c.lapTimes.length+1)*length,gas,braking,steer,lateral)
    stage(1,p)
    courseOutput(c,r)
    return r
}
const playerRoute=new Float64Array(6)
function routeSample(row,k,d,x,time,sand){
    row.set([+(course.id==='factory'),+(course.id==='pirate'),+onDeck(d,x),+(dirt(d)&&x< -1.6),
        +(sand&&!submerged(d,x,time)),time],k)
}
function powerSteering(row,c,d,speed,input){
    row.set([c.power.kind,speed,c.x,...limits(d,c.x),input,c.power.left,c.gear??1,c.shift??0,brakeSpeed(d+12,c.x)])
}
function syncPower(c,row){
    c.x=row[2];c.steer=row[5];c.gear=row[7];c.shift=row[8];c.yaw=row[10];c.boost=!!row[11]
}
function advanceField(bots,car,elapsed,goal){
    if(!bots.length)return
    const {grid,contacts,motion,pace,power}=gridStep(bots,car,elapsed,goal)
    const {p,rows}=courseBatch(bots.length)
    let powered=0
    for(const [i,b] of bots.entries()){
        const old=b.d,row=rowsOf(grid,32,10)[i]
        b.time=elapsed
        if(!b.finish&&!b.power){
            b.x=row[1];b.speed=row[2]
            b.reserve=row[15];b.turbo=row[16];b.shift=row[17];b.slip=row[18];b.bodyRoll=row[19];b.yaw=row[20]
            b.boost=!!row[29]
            if(row[30]){b.reaction='?!';b.reactionUntil=elapsed+.6}
        }
        routeSample(pace,i*6,old,b.x,elapsed,beach(old,b.x))
        motion.set([old,b.x,b.speed??0,+!!b.air,roadContact(old,b.x,elapsed).drag,1,length,
            b.finish?1:b.power?2:0,b.gear??1,b.shift??0,0,0],12*i)
        if(b.power&&!b.finish)power.set([b.power.kind,old,b.x,b.speed,0,b.power.left,0,0,0,0,1,0],12*powered++)
    }
    stage(11,pace)
    for(let i=0;i<bots.length;i++)motion[12*i+5]=pace[6*i]
    stage(3,motion)
    if(powered){
        const active=power.subarray(0,powered*12)
        if(!kern.raceItems(active))throw Error('Ungültiger KI-Antrieb')
        let j=0
        for(const [i,b] of bots.entries())if(b.power&&!b.finish){
            const r=active.subarray(j*12,12*++j)
            motion[12*i]=r[1]
            powerSteering(r,b,r[1],r[3],0)
        }
        stage(12,active)
    }
    let j=0
    for(const [i,b] of bots.entries()){
        const m=rowsOf(motion,12)[i],r=rows[i]
        if(b.finish){b.d=m[0];b.speed=m[2];r[7]=3;continue}
        b.gear=m[8];b.shift=m[9]
        if(b.power){
            const a=power.subarray(12*j,12*++j)
            syncPower(b,a)
            m[2]=a[1]
        }
        courseInput(r,b,b.d,m[0],b.x,m[2],elapsed,b.power?2:1,goal)
    }
    stage(1,p)
    for(const [i,b] of bots.entries())if(!b.finish)courseOutput(b,rows[i])
    if(car.spec)resolveContacts(car,bots,contacts,elapsed)
}
const skillRow=new Float64Array(40)
function skills(c,curve){
    const p=skillRow
    p.set([c.time,c.flow??0,c.flowUntil??0,c.score,0,0,+pass(c.distance),c.driftLinks??0,c.linkUntil??0,
        c.hit,+c.contact,+c.dirty,c.combo,c.chain,c.driftPoints,c.turbo,c.precision,c.slip,+c.air,c.v,c.yaw,c.lateral,
        c.prevGas,curve,c.kick,c.driftDir,c.corner,c.line,c.nitro,+(inSector(c.distance)||Math.min(wrap(c.distance),length-wrap(c.distance))<95),+!!c.perfect])
    p[36]=c.angle;p[37]=c.x
    stage(6,p)
    c.flow=p[1];c.flowUntil=p[2];c.score=p[3]
    if(p[4])c.stunt={name:'SHOWTIME',flow:c.flow,earned:p[5],until:c.time+1.6}
    c.driftLinks=p[7];c.linkUntil=p[8];c.dirty=!!p[11]
    ;[c.combo,c.chain,c.driftPoints,c.turbo,c.precision]=p.subarray(12,17)
    ;[c.corner,c.line,c.nitro]=p.subarray(26,29)
    c.perfect=!!p[30];c.angle=p[36]
    const earned=updateTransfer(c,p[32])
    if(p[31])c.turboLabel=['','DRIFT-TURBO 1','DRIFT-TURBO 2','DRIFT-TURBO 3','PERFEKTER DRIFT','BERGDRIFT ×2','KURVENAUSGANG'][p[31]]
    if(p[32]){
        c.onCue?.('drift',c.perfect)
        c.message='DRIFT ×'+c.combo+' · '+earned+'  +'+p[33]+'%';c.notice=1.05
    }
    if(p[34]){c.message=(p[34]===14?'IDEALLINIE':'SAUBERE KURVE')+'  +'+p[34]+'%';c.notice=1.05}
}
