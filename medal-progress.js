// One monotonic tier per course. Rebalancing a reference lap never removes an award.
export function medalProgress(values,id,times,action,targets){
 const key='apex-solo-medal-v1-'+id
 const saved=Number(values.get(key))
 const previous=Number.isInteger(saved)&&saved>=1&&saved<=4?saved:0
 if(!times?.length||!times.every(t=>Number.isFinite(t)&&t>0))return {level:previous}
 const best=Math.round(Math.min(...times)*1000)/1000
 if(!targets||best>targets.bronze)return {level:previous}
 const level=action?1:best<targets.diamond?4:best<=targets.gold?3:best<=targets.silver?2:1
 if(level<=previous)return {level:previous}
 if(!values.set(key,level))return {level:previous}
 return {previous,level,best}
}
