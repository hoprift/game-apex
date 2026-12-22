import {writeFileSync} from 'node:fs'
import {newDriver,driveCar,launch,loadCourse,brakeSpeed} from '../driving.js'
import {pads} from '../pads.js'
import {courses,length,wrap,drivingTurn,forked,dirt} from '../route.js'
import {lapRecorder} from '../ghost.js'

// Use only gamepad inputs, with the same physics and recording as the single-player race.
function run(ahead,line,look=0,nitro=72){
 const car=newDriver(),laps=[]
 let recorder=lapRecorder(car,length)
 launch(car,0)
 const keys=new Set()
 let startTick=0
 for(let tick=1;tick<=length*12;tick++){
  const {distance:d,x,v,lateral}=car
  const curve=drivingTurn(d+v*.18,x)
  const pos=wrap(d)
  const pad=look&&pads.find(([at,,effect])=>effect>0&&at>=pos-3&&at<pos+look)
  const target=forked(d)?(x>0?4.75:-4.75):dirt(d)?(x< -1.6?-4.5:2.6):pad?pad[1]:line
  const correction=curve*v**2*.285+(x-target)*2.7+lateral*.35
  keys.axis=Math.max(-1,Math.min(1,-correction))
  keys.clear()
  keys.add(v>brakeSpeed(d+ahead,x)?'s':'w')
  if(v>35&&car.turbo<=0&&brakeSpeed(d+30,x)>nitro)keys.add('shift')
  driveCar(car,keys,1/120)
  if(car.lapTimes.length>laps.length){
   laps.push(recorder.finish(car.lapTimes.at(-1)))
   if(laps.length===2)return laps
   startTick=tick
   recorder=lapRecorder(car,length)
  }else if((tick-startTick)%12===0)recorder.update()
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

// Each line starts from the grid and continues into one flying lap.
const strategies=[
 [9,0],[3,-2.5],[0,2.5],[-5,0],[6,0,65],[0,0,90],[3,2.5,75],[3,-2.5,75],
 [10,0,95,58],[5,1.5,105,66],[2,-1.5,100,60],[8,-3,85,62],
 [0,3,70,62],[11,2,80,54],[10,-2,110,56],[12,0,0,60]
]
const table={}
for(const course of courses){
 loadCourse(course)
 const attempts=strategies.map(args=>run(...args))
 const byTime=(a,b)=>a.time-b.time
 const standing=attempts.map(pair=>pair[0]).sort(byTime)
 const laps=attempts.flat().sort(byTime)
 const ms=lap=>Math.round(lap.time*1000)
 // Pick a real replay close to the fastest lap, with a proven faster challenger.
 const fastest=ms(laps[0])
 const challengers=laps.filter(lap=>ms(lap)>fastest)
 const gap=lap=>Math.abs(ms(lap)-fastest*1.012)
 const reference=challengers.sort((a,b)=>gap(a)-gap(b))[0]
 const gold=Math.ceil(standing[3].time)
 const median=(standing[7].time+standing[8].time)/2
 const silver=Math.ceil(median*1.08)
 const bronze=Math.ceil(median*1.22)
 if(!reference||ms(reference)>=gold*1000||gold>=silver||silver>=bronze)throw Error(course.id)
 console.log(course.id,fastest,ms(reference),ms(standing[0]),gold,silver,bronze)
 table[course.id]={length,ms:ms(reference),gold,silver,bronze}
 writeFileSync(new URL('../medal-ghosts/'+course.id+'.js',import.meta.url),'export default '+JSON.stringify(encode(reference.frames))+'\n')
}
writeFileSync(new URL('../medal-runs.json',import.meta.url),JSON.stringify(table,null,1)+'\n')
