import {wrap,length,inSector,limits,forked,citySplit,dirt,divided,onDeck} from './route.js'

export function stunt(c,name,points){
 const flow=c.time<c.flowUntil?Math.min(5,c.flow+1):1
 c.flow=flow
 c.flowUntil=c.time+4
 const earned=points*flow
 c.score+=earned
 c.stunt={name,earned,flow,until:c.time+1.6}
}

export function drivingStunts(c,field,goal,dt){
 const passes=c.passes??=new Map()
 const clean=!c.contact&&!c.hit&&!c.power&&c.gear!==-1&&c.distance>=c.furthest&&c.v>25
 if(c.hit||c.contact||c.power){c.flowUntil=0;c.lastPass=null}
 const d=c.distance
 const open=!forked(d)&&!citySplit(d)&&!dirt(d)&&!divided(d)
 const [lo,hi]=limits(d,c.x)
 const clearance=Math.min(c.x-lo,hi-c.x)-1.6*Math.abs(Math.sin(c.yaw))
 c.edgeTime=clean&&open&&!c.air&&clearance>0&&clearance<.48?(c.edgeTime||0)+dt:0
 if(c.edgeTime>.26&&d>(c.nextEdge??0)){
  stunt(c,'LACKKRATZER',80)
  c.nextEdge=d+160
 }
 let left=false,right=false
 for(const b of field){
  if(b.gone||b.finish){passes.delete(b);continue}
  const gap=b.d-d,dx=b.x-c.x
  const state=passes.get(b)??{next:0}
  const crossed=state.gap>0&&gap<=0&&gap> -3&&state.gap<3
  state.gap=gap
  passes.set(b,state)
  if(!clean||b.power||onDeck(d,c.x)!==onDeck(b.d,b.x))continue
  if(open&&!c.air&&!b.air&&Math.abs(gap)<3&&Math.abs(dx)>2.33&&Math.abs(dx)<3.7){
   if(dx<0)left=true
   else right=true
  }
  if(!crossed||c.time<state.next||b.speed<0||c.v<=b.speed)continue
  state.next=c.time+6
  if(c.air&&c.lift>1.3+(b.lift||0))stunt(c,'AIR OVERTAKE',240)
  if(c.lastPass&&c.lastPass.bot!==b&&c.time-c.lastPass.time<2.5)stunt(c,'DOPPELSCHLAG',180)
  c.lastPass={bot:b,time:c.time}
  if(goal-d<25)c.finishRival=b
  if(!b.samples&&b.style){
   b.counterUntil=c.time+3.2
   b.reactionUntil=c.time+1
   b.reaction=c.air?'?!':'!'
  }
 }
 if(left&&right&&c.v>38&&d>(c.nextGap??0)){
  stunt(c,'DRAUFGÄNGER',200)
  c.nextGap=d+100
 }
 if(clean&&d>=goal&&c.finishRival&&!c.finishRival.gone&&!c.finishRival.finish&&goal-c.finishRival.d<12){
  stunt(c,'FOTOFINISH',350)
  c.finishRival=null
 }
}

export function driftShow(c){
 if(inSector(c.distance)||Math.min(wrap(c.distance),length-wrap(c.distance))<95)stunt(c,'SHOWTIME',150)
}
