import {collectMoments} from './race-moments.js'
import {kern} from './kern.js'
import {driftBonus} from './drift-style.js'
import  {limits,forked,citySplit,dirt,divided,onDeck} from './route.js'
const standings=new WeakMap()
// Rust stores overtakes and cooldowns by row. Keep those rows paired with
// their rivals, including after a reorder. Anonymous network views use fixed slots.
const rivalKey=(b,i)=>b.i??b.id??i
function packet(c,bots){
    const previous=standings.get(c)
    let same=previous?.keys.length===bots.length
    for(let i=0;same&&i<bots.length;i++)same=previous.keys[i]===rivalKey(bots[i],i)
    if(same)return previous.p

    const keys=bots.map(rivalKey),p=new Float64Array(32+12*bots.length)
    if(previous){
        const old=previous.p
        p.set(old.subarray(0,32))
        // Last overtake and the pending photo finish refer to one-based rows.
        for(const k of [22,24])if(old[k])p[k]=1+keys.indexOf(previous.keys[old[k]-1])
        keys.forEach((key,i)=>{
            const j=previous.keys.indexOf(key)
            if(j>=0){
                p[40+12*i]=old[40+12*j]
                p[41+12*i]=old[41+12*j]
            }
        })
    }
    standings.set(c,{keys,p})
    return p
}
export function offlineField(c,bots,goal){
    const p=packet(c,bots),d=c.distance
    p[0]=c.time;p[1]=c.flow??0;p[2]=c.flowUntil??0;p[3]=c.score;p[4]=p[5]=0
    p[6]=d;p[7]=c.x;p[8]=c.v;p[9]=goal;p[10]=+!!(c.hit||c.contact||c.power)
    p[11]=c.gear;p[12]=c.furthest;p[13]=+(!forked(d)&&!citySplit(d)&&!dirt(d)&&!divided(d))
    p[14]=+c.air;[p[15],p[16]]=limits(d,c.x);p[17]=c.yaw;p[21]=c.lift;p[25]=c.lastLap
    const upper=onDeck(d,c.x)
    for(let i=0;i<bots.length;i++){
        const b=bots[i],k=32+12*i
        p[k]=b.d;p[k+1]=b.x;p[k+2]=b.speed;p[k+3]=+!!b.air
        p[k+4]=b.lift??0;p[k+5]=b.finish??0;p[k+6]=+!!b.gone
        p[k+7]=+(!!b.power||upper!==onDeck(b.d,b.x))
        if(b.gone)p[k+8]=0
    }
    const lastWall=p[19]
    if(!kern.raceStage(7,p))throw Error('Ungültige Platzierung')
    c.flow=p[1];c.flowUntil=p[2];c.score=p[3]
    if(p[19]>lastWall)driftBonus(c,'wall')
    if(p[4]){
        const name=['','LACKKRATZER','AIR OVERTAKE','DOPPELSCHLAG','DRAUFGÄNGER','FOTOFINISH'][p[4]]
        c.stunt={name,earned:p[5],flow:c.flow,until:c.time+1.6}
    }
    bots.forEach((b,i)=>{
        if(!p[42+12*i])return
        driftBonus(c,'pass')
        b.counterUntil=p[42+12*i];b.reactionUntil=p[43+12*i];b.reaction=c.air?'?!':'!'
    })
    collectMoments(c,bots,p,standings.get(c).keys)
    return p[26]
}
