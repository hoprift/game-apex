// Measure complete six-seat standings updates and the bare WASM round trip.
import {newDriver} from './driving.js'
import {offlineField} from './stunts.js'
import {kern} from './kern.js'
import {cpus} from 'node:os'
const n=30000
const driver=Object.assign(newDriver(),{time:3,distance:11,v:40})
const field=Array.from({length:5},(_,i)=>({i,d:18+i*4,x:4,speed:30}))
const packet=new Float64Array(32+12*field.length)
packet.set([3,0,0,0,0,0,11,0,40,700,0,1,11,1,0,-8,8,0])
field.forEach((b,i)=>packet.set([b.d,b.x,b.speed],32+12*i))
function median(fn){
    const sample=[]
    for(let i=0;i<9;i++){
        const start=performance.now()
        for(let j=0;j<n;j++)if(!fn())throw Error('Rejected')
        if(i>=2)sample.push(1000*(performance.now()-start)/n)
    }
    return sample.sort((a,b)=>a-b)[3]
}
console.log({node:process.version,cpu:cpus()[0].model,n,
    wasmStage7Us:median(()=>kern.raceStage(7,packet)),
    standingsUs:median(()=>offlineField(driver,field,700))})
