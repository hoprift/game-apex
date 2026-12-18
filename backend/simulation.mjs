import {createRace,encodeFrame} from '../server/race.mjs'
let race
globalThis.load=data=>{race=createRace(JSON.parse(data))}
globalThis.control=(data,remaining)=>{
    const m=JSON.parse(data)
    if(m.type==='input')race.input(m.id,m,remaining)
    if(m.type==='leave')race.leave(m.id)
    if(m.type==='suspend')race.suspend(m.id)
}
globalThis.step=()=>{
    const changed=race.step()
    if(changed||race.done||race.tick%6===0)
        return JSON.stringify(encodeFrame(race.snapshot(),changed||race.done))
}
