import runs from './medal-runs.json' with {type:'json'}

export function medalTargets(courseId){
 const run=runs[courseId]
 if(!run)return
 return {
  silver:Math.ceil(run.ms*1.25/1000),
  gold:Math.ceil(run.ms*1.09/1000),
  diamond:run.ms/1000
 }
}

// Only expand the selected lap. The replay uses the same units as lapRecorder.
export function developerGhost(courseId){
 const run=runs[courseId]
 if(!run)return
 const bytes=Uint8Array.from(atob(run.data),c=>c.charCodeAt(0))
 const data=new DataView(bytes.buffer)
 const frames=[]
 for(let offset=0;offset<data.byteLength;offset+=20){
  const ms=offset+20===data.byteLength?run.ms:frames.length*100
  const frame=[ms,data.getInt32(offset,true)]
  for(let i=4;i<20;i+=2)frame.push(data.getInt16(offset+i,true))
  frames.push(frame)
 }
 return {length:run.length,type:'coupe',time:run.ms/1000,frames,developer:true}
}

export function raceGhost(courseId,length,personal){
 const targets=medalTargets(courseId)
 if(!targets||Math.abs(runs[courseId].length-length)>.01)return personal
 const ms=Math.round(personal?.time*1000)
 if(personal&&(ms>targets.gold*1000||ms<runs[courseId].ms))return personal
 return developerGhost(courseId)
}
