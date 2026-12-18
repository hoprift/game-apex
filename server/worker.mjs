import {parentPort,workerData} from 'node:worker_threads'
import {createRace,encodeFrame} from './race.mjs'
const race=createRace(workerData)
let start=Infinity,timer,inFlight=false,pending=false
const now=()=>performance.timeOrigin+performance.now()
function flush(finish=false){
    if(!finish&&(!pending||inFlight))return
    pending=false
    if(!finish)inFlight=true
    parentPort.postMessage(encodeFrame(race.snapshot(),finish))
}
function pump(){
    if(race.done)return
    const due=Math.min(race.tick+24,Math.floor((now()-start)*.12))
    while(race.tick<due){
        const changed=race.step()
        if(changed||race.done)flush(true)
        else if(race.tick%6===0)pending=true
        if(race.done)break
    }
    flush()
}
function run(){
    pump()
    if(!race.done){
        // Sleep through the countdown. Anchor wakeups to the simulation clock.
        timer=setTimeout(run,Math.max(1,start+(race.tick+1)/.12-now()))
    }
}
parentPort.on('message',m=>{
    if(m.type==='go'&&!timer){start=m.at;run()}
    if(m.type==='ack'){inFlight=false;flush()}
    if(m.type==='leave')race.leave(m.id)
    if(m.type==='suspend')race.suspend(m.id)
    if(m.type==='input'&&timer){
        pump()
        race.input(m.id,m,Math.max(0,(start-now())/1000))
    }
})
parentPort.postMessage({type:'loaded'})
