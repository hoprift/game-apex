import {dispatch} from './transport.mjs'
globalThis.dispatch=dispatch
import {installParty} from '../server/party.mjs'
globalThis.performance={timeOrigin:0,now:clock}
const timers=new Map()
let next=0
globalThis.setTimeout=(fn,ms)=>{
    const id=++next
    timers.set(id,{fn,at:clock()+ms})
    return id
}
globalThis.clearTimeout=id=>timers.delete(id)
globalThis.setInterval=(fn,ms)=>{
    const repeat=()=>{fn();setTimeout(repeat,ms)}
    setTimeout(repeat,ms)
    return {unref(){}}
}
globalThis.poll=()=>{
    const now=clock()
    for(const [id,t] of timers)if(t.at<=now){timers.delete(id);t.fn()}
}
globalThis.boot=(privateRooms,grace)=>{
    const stats=installParty({
        permit:(ws,cost)=>ws.permit(cost),
        privateRooms,grace,draining:()=>globalThis.draining,
        invalid:()=>report('invalid'),
        event:()=>report('resume'),
        save({run,track,laps,action,players}){
            report(JSON.stringify({run,track,laps,action,players:players.map(
                ({id,account,place,time,earned,points})=>({id,account,place,time,earned,points})
            )}))
        }
    })
    globalThis.stats=()=>JSON.stringify(stats())
}

