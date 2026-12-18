import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeFrame} from '../race.mjs'
import {send} from '../party.mjs'

test('shared frame fields never contain another driver private state',()=>{
    const drivers=[1,2,3].map(id=>({id,seq:id+10,state:{power:id,rank:id,finish:0,private:'driver '+id},pose:[id],kind:null}))
    const frame=encodeFrame({race:3,tick:90,drivers,items:null},false)
    for(const {id,payload} of frame.drivers){
        const msg=JSON.parse(payload)
        assert.equal(msg.seq,id+10)
        assert.deepEqual(msg.self,drivers[id-1].state)
        assert.equal(msg.field.length,3)
        assert.equal(payload.match(/private/g).length,1)
    }
})
test('congestion sheds only replaceable frames and recovers after drain',()=>{
    const messages=[]
    const ws={readyState:1,bufferedAmount:70000,send:data=>messages.push(data),terminate(){this.closed=true}}
    assert.equal(send(ws,'old',true),false)
    send(ws,'result')
    ws.bufferedAmount=0
    send(ws,'new',true)
    ws.bufferedAmount=1048577
    send(ws,'overflow',true)
    assert.deepEqual(messages,['result','new'])
    assert.ok(ws.closed)
})

import {Worker} from 'node:worker_threads'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'

test('blocked race channel retains one regular frame and resumes at current tick',{timeout:15000},async()=>{
    const worker=new Worker(new URL('../worker.mjs',import.meta.url),{execArgv:[],workerData:{
        players:[1,2].map(id=>({id,car:{type:'coupe'}})),track:'alpine',laps:1,race:3,seed:42
    }})
    try{
        const [loaded]=await once(worker,'message')
        assert.equal(loaded.type,'loaded')
        const ticks=[]
        worker.on('message',m=>ticks.push(m.tick))
        worker.postMessage({type:'go',at:performance.timeOrigin+performance.now()})
        const [first]=await once(worker,'message')
        await wait(300)
        assert.deepEqual(ticks,[first.tick])
        worker.postMessage({type:'ack'})
        const [current]=await once(worker,'message')
        assert.ok(current.tick-first.tick>=12)
        assert.equal(current.race,3)
    }finally{await worker.terminate()}
})
