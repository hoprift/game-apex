// Presentation only. Race time stops on pause, replay time advances separately.
export function trackReaction(play){
 let at=-Infinity,lastSound=-Infinity,previousRank,lap=-1
 const state={age:Infinity,strength:0,label:'',color:''}
 function react(time,strength,label='',color=''){
  if(time-at<.65&&strength<state.strength)return
  at=time
  Object.assign(state,{strength,label,color})
 }
 return {
  react,
  reset(){at=lastSound=-Infinity;previousRank=undefined;lap=-1},
  frame(time,rank,distance,length,stands,reduced){
   const current=Math.floor(distance/length),d=distance-current*length
   if(previousRank>rank&&time>1)react(time,.68)
   previousRank=rank
   if(stands&&d>=15&&d<125&&current>lap){
    lap=current
    react(time,.52)
   }
   const age=time-at
   if(stands&&d<145&&age>=0&&age<1.6&&time-lastSound>2.4){
    play(.28+.38*state.strength)
    lastSound=time
   }
   state.age=reduced?Infinity:age
   return state
  }
 }
}
