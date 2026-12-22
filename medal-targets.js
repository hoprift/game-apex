import runs from './medal-runs.json' with {type:'json'}
// One chunk per reference lap. Vite needs a literal path for every import.
const recordings={
 coast2:()=>import('./medal-ghosts/coast2.js'),
 alpine:()=>import('./medal-ghosts/alpine.js'),
 mesa:()=>import('./medal-ghosts/mesa.js'),
 port:()=>import('./medal-ghosts/port.js'),
 dubai:()=>import('./medal-ghosts/dubai.js'),
 sakura:()=>import('./medal-ghosts/sakura.js'),
 lava:()=>import('./medal-ghosts/lava.js'),
 hawaii:()=>import('./medal-ghosts/hawaii.js'),
 savanna:()=>import('./medal-ghosts/savanna.js'),
 moon:()=>import('./medal-ghosts/moon.js'),
 sole:()=>import('./medal-ghosts/sole.js'),
 santorini:()=>import('./medal-ghosts/santorini.js'),
 vegas:()=>import('./medal-ghosts/vegas.js'),
 jungle:()=>import('./medal-ghosts/jungle.js'),
 atlantis:()=>import('./medal-ghosts/atlantis.js'),
 pirate:()=>import('./medal-ghosts/pirate.js'),
 factory:()=>import('./medal-ghosts/factory.js'),
 medieval:()=>import('./medal-ghosts/medieval.js'),
 leipzig:()=>import('./medal-ghosts/leipzig.js'),
 rio:()=>import('./medal-ghosts/rio.js'),
 cairo:()=>import('./medal-ghosts/cairo.js')
}
const samples={}
export async function loadReference(courseId){
 samples[courseId]??=(await recordings[courseId]()).default
}

export function medalTargets(courseId){
 const run=runs[courseId]
 if(!run)return
 return {
  bronze:run.bronze,
  silver:run.silver,
  gold:run.gold,
  diamond:run.ms/1000
 }
}

// Only expand the selected lap, after loadReference. The replay uses the same units as lapRecorder.
export function developerGhost(courseId){
 const run=runs[courseId]
 if(!run)return
 const bytes=Uint8Array.from(atob(samples[courseId]),c=>c.charCodeAt(0))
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
