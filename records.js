import {game as session} from './hoprift-session.js'
import {betterLap} from './ghost.js'
// Older per-car records mixed classic, action and party laps.
const key=course=>'apex-solo-classic-lap-v1-'+course

export function bestLap(course){
 const time=Number(session.values.get(key(course)))
 if(Number.isFinite(time)&&time>0)return time
}

export function saveLap(course,time,online,action){
 if(online||action||!Number.isFinite(time)||time<=0)return
 const previous=bestLap(course)
 if(!betterLap(time,previous))return {previous,improved:false}
 if(session.values.set(key(course),time))return {previous,improved:true}
}
