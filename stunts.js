import {collectRaceMoments,driftBonus,racePacket} from '@kern/runtime'
import {kern} from './kern.js'
import  {limits,forked,citySplit,dirt,divided,onDeck} from './route.js'
export function offlineField(c,bots,goal){
    const {p,keys}=racePacket(c,bots),d=c.distance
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
    collectRaceMoments(c,bots,p,keys)
    return p[26]
}
