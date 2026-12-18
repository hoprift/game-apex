function apply(op,p,stage=0,dt=0,event){
    const out=nativeStep(op,p,stage,dt,event)
    if(!out)return false
    p.set(out)
    return true
}
export const kern={
    raceMotion:p=>apply(0,p),
    raceStage:(stage,p)=>apply(1,p,stage),
    raceItems:p=>apply(2,p),
    roadPairs:(p,lap,dt)=>apply(3,p,lap,dt),
    partyImpact:(p,event)=>apply(4,p,0,0,event)
}
