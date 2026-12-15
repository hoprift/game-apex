// Older per-car records mixed classic, action and party laps.
const key=course=>'apex-solo-classic-lap-v1-'+course

export function bestLap(course){
 try{
  const time=Number(localStorage.getItem(key(course)))
  if(Number.isFinite(time)&&time>0)return time
 }catch{}
}

export function saveLap(course,time,online,action){
 if(online||action||!Number.isFinite(time)||time<=0)return
 const previous=bestLap(course)
 if(previous&&previous<=time)return {previous,improved:false}
 try{
  localStorage.setItem(key(course),String(time))
  return {previous,improved:true}
 }catch{}
}
