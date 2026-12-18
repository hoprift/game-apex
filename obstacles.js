import {course,layout,stations,wrap,forked,dirt} from './route.js'

// Guide distance, centre lane, half width, lateral travel in metres.
const layouts={
 cairo:[[245,5,2],[451,-5,2],[875,5,2],[1640,-5,2],[2410,5,2],[2790,-5,2],[3460,5,2],[4170,-5,2]],
 rio:[[260,5,2],[720,-5,2],[1330,5,2],[1840,-5,2],[2790,5,2],[3440,-5,2],[4410,5,2]],
 leipzig:[[240,5,2],[390,-5,2],[1180,5,2],[2780,-5,2],[3640,4,2]],
 santorini:[[265,5,2],[378,-5,2.1],[3020,4,2.4],[3660,-5,2]],
 vegas:[[325,5,2.4],[1210,-5,2],[2800,0,1.6,3],[3340,5,2]],
 jungle:[[308,-5,2],[412,5,2],[2320,4,2],[3160,-5,2]],
 atlantis:[[210,4,2],[415,-5,2],[2920,0,1.7,3],[3040,5,2]],
 pirate:[[244,5,2],[416,-4,2.5],[1930,0,1.8,3],[2930,-5,2]],
 factory:[[229,4,2.2],[385,-5,2.4],[1180,5,2.4],[2890,0,1.65,4]],
 medieval:[[280,5,2],[412,-5,2],[1930,4,2],[3220,-5,2]],

 sole:[[376,-5,3],[1080,6,2],[1550,5,3.5],[1820,-5,3],[2250,0,2.4],[2850,5,3]],
 coast2:[[924,-6,3],[1070,6,3],[2160,6,3],[2990,-6,3]],
 alpine:[[315,4,3.8],[890,-5,3],[1080,5,3],[1250,-5,3],[2220,0,2.2,3.6]],
 mesa:[[266,0,2.1],[890,5,3.4],[1070,-5,3.4],[1750,0,1.7,5],[2510,4,3.7],[2860,-5,3]],
 port:[[357,0,2.1,4],[840,-5,3],[976,5,3],[1130,-5,3],[1710,4,3.6],[2500,0,2.3,4]],
 dubai:[[940,0,2,5],[1210,-5,3],[1345,5,3],[2710,4,2.4]],
 sakura:[[255,5,2.9],[760,-5,3.1],[1310,5,2.8],[1610,0,1.8],[2530,5,2.8],[3370,0,1.6]],
 lava:[[244,0,1.9,5],[790,5,3.2],[1180,-4,3.2],[1370,0,2,5],[1590,5,3.4],[2110,0,2,4.8]],
 hawaii:[[288,-5,3],[870,0,1.5],[1210,5,3.5],[1460,-5,3.5],[1760,0,1.8,4],[2840,4.5,3],[3060,-4.5,3]],
 moon:[[345,5,3],[870,-5,3],[1100,0,2],[1820,5,3],[2710,5,3]],
 savanna:[[360,-5,3.3],[520,5,3.3],[680,-5,3.3],[1290,0,2],[1880,0,1.7,4],[2430,-5,3],[2630,5,3]]
}
export let obstacles=[]
export function setObstacles(){
 obstacles=layouts[course.id].map(([d,x,w,travel=0])=>({d:stations(d),x,w,travel,vent:course.zone===7&&!!travel})).map(o=>{
  if(forked(o.d))return {...o,x:-7*layout.side,w:1.3,travel:0,vent:false}
  if(dirt(o.d))return {...o,x:5,w:1.2,travel:0,vent:false}
  return o
 })
}
export const laneAt=(o,t)=>o.vent?0:o.x+o.travel*Math.sin(t*1.22+o.d)
export const eruption=(o,t)=>Math.sin(t*1.84+o.d)
export function approach(d,range){
 const a=wrap(d)
 return obstacles.find(o=>o.d>a&&o.d-a<range)
}
export function contact(from,to,x,time){
 const nose=wrap(from+2)
 const o=obstacles.find(o=>nose<o.d&&nose+to-from>=o.d)
 if(!o||o.vent&&eruption(o,time)<=0)return
 const clearance=Math.abs(x-laneAt(o,time))-o.w-1
 if(clearance<0){
  o.hit=time
  return 'hit'
 }
 if(clearance<.85)return 'close'
}
