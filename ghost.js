import {kern} from './kern.js'
// Times are relative to the lap, distances relative to its start line.
// Store centimetres and milliradians to keep a full lap small.
const fields=['x','yaw','lift','tilt','airRoll','pitch','bodyRoll','steer']
const limit=12000

const key=(course,action)=>'apex-ghost-v1-'+(action?'action-':'classic-')+course

export function loadGhost(course,action,length,best){
 try{
  const lap=JSON.parse(localStorage.getItem(key(course,action)))
  if(!lap||!Number.isFinite(lap.length)||Math.abs(lap.length-length)>.01||!Number.isFinite(lap.time)||lap.time<=0||
   (!action&&lap.time!==best)||typeof lap.type!=='string')return
  const {frames}=lap
  if(!Array.isArray(frames)||frames.length<2||frames.length>limit||
   frames[0][0]!==0||frames.at(-1)[0]!==Math.round(lap.time*1000))return
  if(frames.every((f,i)=>Array.isArray(f)&&f.length===fields.length+2&&
   f.every(Number.isSafeInteger)&&(!i||f[0]>frames[i-1][0])))return lap
 }catch{}
}

export function saveGhost(course,action,lap){
 if(!lap)return
 try{localStorage.setItem(key(course,action),JSON.stringify(lap))}catch{}
}

function ghostStep(row){
    if(!kern.raceStage(8,row))throw Error('Ungültige Ghost-Daten')
}
export function lapRecorder(driver,length){
    const frames=[],start=driver.lapTimes.length*length,row=new Float64Array(24)
    function sample(mode,time,d){
        if(frames.length>=limit)return
        row.set([mode,0,frames.at(-1)?.[0]??0,0,time,d])
        fields.forEach((key,i)=>row[6+i]=driver[key]??0)
        ghostStep(row)
        if(row[1]===2)frames.pop()
        if(row[1])frames.push(Array.from(row.subarray(4,14)))
    }
    sample(0,0,0)
    return {
        update(){sample(1,driver.time-driver.lastLap,driver.distance-start)},
        finish(time){
            if(frames.length>=limit)return
            sample(2,time,length)
            if(frames.length>=2)return {type:driver.type,length,time,frames}
        }
    }
}
const playback=new Float64Array(24)
export function ghostPose(lap,time){
    if(time<0||time>lap.time)return
    const frames=lap.frames,ms=time*1000
    let low=0,high=frames.length-1
    while(high-low>1){
        const mid=(low+high)>>1
        if(frames[mid][0]<=ms)low=mid
        else high=mid
    }
    playback.set([3,time])
    playback.set(frames[low],4);playback.set(frames[high],14)
    ghostStep(playback)
    const pose={distance:playback[5],landing:0,time}
    fields.forEach((key,i)=>pose[key]=playback[6+i])
    return pose
}
export function betterLap(time,previous){
    const p=new Float64Array(24)
    p.set([4,0,time,previous??0]);ghostStep(p)
    return !!p[1]
}
