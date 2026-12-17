import {newDriver,driveCar,advanceBots,brakeSpeed} from './driving.js'
import {length,drivingTurn,forked,dirt} from './route.js'
export function simulate(brake,opponents=true){
 const car=newDriver()
 const bots=Array.from({length:5},(_,i)=>({d:15+i*10,i,x:i%2?4.5:-4.5}))
 let hits=0,jumps=0,crestJumps=0,t=0
 // Allow longer, technical circuits to finish at the calmer race pace.
 const goal=3*length,timeout=Math.max(300,goal/30)
 for(;t<timeout&&car.distance<goal;t+=1/120){
  const c=drivingTurn(car.distance+car.v*.18,car.x)
  // Aim for the centre of the chosen lane instead of steering at the divider.
  const target=forked(car.distance)?(car.x>0?4.75:-4.75):dirt(car.distance)?(car.x< -1.6?-4.5:2.6):0
  const correction=c*car.v**2*.285+(car.x-target)*2.7+car.lateral*.35
  const keys=new Set(brake&&car.v>brakeSpeed(car.distance+9,car.x)?'s':'w')
  if(Math.abs(correction)>1)keys.add(correction>0?'a':'d')
  const air=car.air,oldHit=car.hit
  driveCar(car,keys,1/120)
  if(opponents)advanceBots(bots,car,t,1/120)
  if(!air&&car.air){
   if(car.crestAir)crestJumps++
   else jumps++
  }
  if(car.hit>oldHit&&car.hit!==.42)hits++
 }
 return {t,hits,jumps,crestJumps,laps:car.lapTimes.length,rank:1+bots.filter(b=>b.d>car.distance).length}
}

