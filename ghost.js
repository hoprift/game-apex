// Times are relative to the lap, distances relative to its start line.
// Store centimetres and milliradians to keep a full lap small.
const fields=['x','yaw','lift','tilt','airRoll','pitch','bodyRoll','steer']
const scale=[100,1000,100,1000,1000,1000,1000,100]
const limit=12000

export function lapRecorder(driver,length){
 const frames=[]
 const start=driver.lapTimes.length*length
 function sample(time,distance){
  if(frames.length>limit)return
  frames.push([Math.round(time*1000),Math.round(distance*100),
   ...fields.map((key,i)=>Math.round((driver[key]||0)*scale[i]))])
 }
 sample(0,0)
 return {
  update(){
   const time=driver.time-driver.lastLap
   if(time*1000-frames.at(-1)[0]>=65)sample(time,driver.distance-start)
  },
  finish(time){
   if(frames.length>=limit)return
   if(frames.at(-1)[0]>=Math.round(time*1000))frames.pop()
   sample(time,length)
   return {type:driver.type,length,time,frames}
  }
 }
}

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

export function ghostPose(lap,time){
 if(time<0||time>lap.time)return
 const frames=lap.frames,ms=time*1000
 let low=0,high=frames.length-1
 while(high-low>1){
  const mid=(low+high)>>1
  if(frames[mid][0]<=ms)low=mid
  else high=mid
 }
 const a=frames[low],b=frames[high]
 const u=Math.min(1,(ms-a[0])/(b[0]-a[0]))
 const value=i=>a[i]+(b[i]-a[i])*u
 const pose={distance:value(1)/100,landing:0,time}
 fields.forEach((key,i)=>pose[key]=value(i+2)/scale[i])
 return pose
}
