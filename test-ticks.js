import {driveCar as drive,advanceBots as advance} from './driving.js'

// Exercise Kern at fixed 120 Hz while retaining the original tests' render cadence.
const step=1/120
const remainders=new WeakMap()
export function driveCar(car,keys,seconds){
 let due=(remainders.get(car)??0)+seconds*120
 while(due>=1-1e-10){drive(car,keys,step);due--}
 remainders.set(car,due)
}
export function advanceBots(bots,car,time,seconds,goal){
 for(let i=0;i<Math.round(seconds*120);i++)advance(bots,car,time+i*step,step,goal)
}
