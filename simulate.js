import {newDriver,driveCar,advanceBots,brakeSpeed} from './driving.js'
import {length,turn} from './route.js'
export function simulate(brake,opponents=true){
 const car=newDriver()
 const bots=Array.from({length:5},(_,i)=>({d:15+i*10,i,x:i%2?4.5:-4.5}))
 let hits=0,jumps=0,t=0
 for(;t<300&&car.distance<3*length;t+=1/60){
  const c=turn(car.distance+car.v*.18)
  const correction=c*car.v**2*.285+car.x*2.7+car.lateral*.35
  const keys=new Set(brake&&car.v>brakeSpeed(car.distance+9)?'s':'w')
  if(Math.abs(correction)>1)keys.add(correction>0?'a':'d')
  const air=car.air,oldHit=car.hit
  driveCar(car,keys,1/60)
  if(opponents)advanceBots(bots,car,t,1/60)
  if(!air&&car.air)jumps++
  if(car.hit>oldHit&&car.hit!==.42)hits++
 }
 return {t,hits,jumps,rank:1+bots.filter(b=>b.d>car.distance).length}
}

