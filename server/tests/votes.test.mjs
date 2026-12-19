import test from 'node:test'
import assert from 'node:assert/strict'
import {installParty} from '../party.mjs'
import {dispatch} from '../../backend/transport.mjs'

// Drive the production lobby through its Rust transport callbacks. Only the
// clock, sockets and physics thread are stubbed, including the finish frame.
test('post-race votes select the next worker track in single races and cups',()=>{
    const rooms={},launches=[]
    let stamp=0
    Object.assign(globalThis,{
        clock:()=>stamp,randomHex:n=>'a'.repeat(n*2),queuedBytes:()=>0,
        transmit(id,kind,text){
            if(kind!==0)return
            const m=JSON.parse(text)
            if(m.type==='room')rooms[id]=m
        },
        launch:(id,json)=>{launches[id]=JSON.parse(json)},command(){},stopWorker(){}
    })
    installParty({permit:()=>true})
    const send=(id,type,props={})=>dispatch('message',id,JSON.stringify({type,race:rooms[id]?.race,...props}))
    const vote=(id,track,props)=>send(id,'vote',{track,...props})
    const race=track=>{
        const players=rooms[1].players
        for(const p of players)send(p.id,'lobbyReady',{ready:true})
        send(1,'start')
        const id=rooms[1].race
        assert.equal(rooms[1].votes,undefined)
        assert.equal(launches[id].track,track)
        dispatch('worker',id,JSON.stringify({type:'loaded'}))
        for(const p of players)send(p.id,'ready')
        assert.equal(rooms[1].phase,'racing')
        stamp+=60000
        const drivers=players.map(({id},i)=>({id,rank:i+1,finish:45+i,earned:10-2*i,payload:'{}'}))
        dispatch('worker',id,JSON.stringify({finish:true,race:id,drivers}))
        assert.deepEqual(rooms[1].votes,{})
        assert.deepEqual(rooms[1],rooms[2])
    }
    for(const id of [1,2,3]){
        dispatch('open',id)
        send(id,id===1?'create':'join',{name:'P'+id,track:'alpine',laps:1,code:'AAAAAA'})
    }
    vote(1,'mesa')
    race('alpine')
    vote(1,'mesa',{race:0})
    vote(2,'unknown')
    vote(3,'mesa',{id:1})
    assert.deepEqual(rooms[2].votes,{3:'mesa'})
    assert.equal(rooms[2].track,'mesa')
    dispatch('close',3,'1000')
    assert.equal(rooms[1].track,'alpine')
    vote(1,'mesa')
    race('mesa')
    send(1,'setup',{track:'alpine',laps:1,series:[{track:'alpine',laps:1},{track:'mesa',laps:2}]})
    assert.equal(rooms[1].votes,undefined)
    race('alpine')
    vote(1,'alpine')
    vote(2,'mesa')
    assert.equal(rooms[1].track,'mesa')
    send(2,'lobbyReady',{ready:true})
    vote(2,'alpine')
    assert.equal(rooms[1].track,'mesa')
    send(2,'lobbyReady',{ready:false})
    vote(2,'alpine')
    assert.equal(rooms[1].track,'alpine')
    assert.equal(rooms[1].laps,2)
    race('alpine')
    assert.equal(rooms[1].series[1].track,'alpine')
    assert.equal(rooms[1].standings[0].points,20)
    assert.equal(rooms[1].standings[0].car.type,'coupe')
    vote(2,'mesa')
    race('mesa')
    assert.equal(rooms[1].standings[0].points,10)
    for(const id of [1,2])dispatch('close',id,'1000')
})
