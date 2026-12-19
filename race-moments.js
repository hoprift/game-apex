// Run alongside Kern scoring in solo play and on the party server. Only a
// short event history travels with the driver, never rival tracking state.
const races=new WeakMap()
function award(c,state,key,points=0){
    c.moments??=[]
    c.moments.push({id:++state.serial,time:c.time,key,points})
}
export function collectMoments(c,bots,p,keys){
    let state=races.get(c)
    if(!state){
        state={serial:0,lap:0,dirty:false,drafts:new Map(),best:Infinity,worst:0,gains:0}
        races.set(c,state)
    }
    while(c.moments?.length&&c.moments[0].time<c.time-1.6)c.moments.shift()
    if(c.obstacleNearAt===c.time)award(c,state,'nearMiss')
    if(c.contact||c.hit||c.scrape||c.rubUntil>c.time){
        state.dirty=true
        state.drafts.clear()
    }
    if(c.lapTimes.length>state.lap){
        if(!state.dirty)award(c,state,'cleanLap')
        state.dirty=false
        state.lap=c.lapTimes.length
    }

    // Only credit the car whose wake was used. Kern requires a 5–32 m
    // gap, so retain that rival while the player pulls out to pass.
    let passes=0
    for(let i=0;i<bots.length;i++){
        const b=bots[i],key=keys[i]
        if(b.finish||b.gone||p[39+12*i]){
            state.drafts.delete(key)
            continue
        }
        const gap=b.d-c.distance
        if(c.draft&&gap>5&&gap<32&&Math.abs(c.x-b.x)<2.1&&!b.air&&b.speed>=18){
            state.drafts.set(key,c.time)
        }
        // Kern emitted a validated pass, including its per-rival cooldown.
        if(p[42+12*i]){
            passes++
            if(c.time-state.drafts.get(key)<1.8)award(c,state,'slingshot')
            state.drafts.delete(key)
        }
    }
    if(p[4]===3)award(c,state,'doublePass',p[5])

    // Exclude the starting grid and require actual overtakes, so a dropped
    // connection or simply starting at the back cannot trigger a comeback.
    if(c.time<3)return
    const rank=p[26]
    if(passes&&c.styleCue==='pass'&&c.styleAt===c.time)award(c,state,'driftPass')
    const remaining=p[9]-c.distance
    if(passes&&state.rank>1&&rank===1&&remaining>=0&&remaining<=200&&!state.lateLead){
        award(c,state,'lateLead')
        state.lateLead=true
    }
    state.rank=rank
    state.best=Math.min(state.best,rank)
    if(rank>state.worst&&rank>=state.best+2){
        state.worst=rank
        state.gains=0
    }
    state.gains+=passes
    if(passes&&state.worst>=state.best+2&&state.worst>=rank+2&&state.gains>=2){
        award(c,state,'comeback')
        state.worst=state.best=rank
        state.gains=0
    }
}
