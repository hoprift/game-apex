import {writeFileSync} from 'node:fs'
import {newDriver,driveCar,launch,loadCourse,brakeSpeed} from '../driving.js'
import {courses,length,drivingTurn,forked,dirt} from '../route.js'
import {lapRecorder} from '../ghost.js'

// Use only gamepad inputs, with the same physics and recording as the single-player race.
function run(ahead,line){
 const car=newDriver(),recorder=lapRecorder(car,length)
 launch(car,0)
 const keys=new Set()
 let hits=0
 for(let tick=1;tick<=length*6;tick++){
  const {distance:d,x,v,lateral,hit}=car
  const curve=drivingTurn(d+v*.18,x)
  const target=forked(d)?(x>0?4.75:-4.75):dirt(d)?(x< -1.6?-4.5:2.6):line
  const correction=curve*v**2*.285+(x-target)*2.7+lateral*.35
  keys.axis=Math.max(-1,Math.min(1,-correction))
  keys.clear()
  keys.add(v>brakeSpeed(d+ahead,x)?'s':'w')
  if(v>35&&car.turbo<=0&&brakeSpeed(d+30,x)>72)keys.add('shift')
  driveCar(car,keys,1/120)
  if(car.hit>hit&&car.hit!==.42)hits++
  if(car.lapTimes.length)return {...recorder.finish(car.lapTimes[0]),hits}
  if(tick%12===0)recorder.update()
 }
 throw Error('Reference driver stuck')
}

// Record 10 Hz instead of shipping full-rate lap data. Times are implicit except at the line.
function encode(frames){
 const bytes=Buffer.alloc(frames.length*20)
 for(const [i,[,distance,...pose]] of frames.entries()){
  bytes.writeInt32LE(distance,i*20)
  pose.forEach((value,k)=>bytes.writeInt16LE(value,i*20+4+2*k))
 }
 return bytes.toString('base64')
}

const table={}
for(const course of courses){
 loadCourse(course)
 const attempts=[run(9,0),run(3,-2.5),run(0,2.5),run(-5,0)]
 const {time,frames,hits}=attempts.sort((a,b)=>a.time-b.time)[0]
 console.log(course.id,Math.round(length),time.toFixed(3),Math.round(length/time*3.6),hits,frames.length)
 table[course.id]={length,ms:Math.round(time*1000),data:encode(frames)}
}
writeFileSync(new URL('../medal-runs.json',import.meta.url),JSON.stringify(table,null,1)+'\n')
