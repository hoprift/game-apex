import {MathUtils} from 'three'

// The valley floor, vineyards and ridge share one elevation across the map.
export const hillside=x=>108*MathUtils.smoothstep(x,265,940)
// Island centres, distances to the two tips and width of the central block.
export const islands=[
 {center:245,span:48,width:10,flat:0,hint:'BRUNNENPLATZ'},
 {center:3200,span:108,width:15,flat:37,hint:'↖ CAFÉS   ·   LOGGIA ↗'},
 {center:3480,span:88,width:11,flat:26,hint:'↖ BLUMENMARKT   ·   ALLEE ↗'}
]
export const islandAt=(d,lead=0)=>islands.find(i=>d>=i.center-i.span-lead&&d<i.center+i.span)
export function islandWidth(d){
 const i=islandAt(d)
 return i?i.width*(1-MathUtils.smoothstep(Math.abs(d-i.center),i.flat,i.span)):0
}
export const monteSole={
 id:'sole',name:'Monte Sole',zone:3,fog:0xffe6c6,
 sector:{start:77,end:175,name:'MERCATO',color:0xffd468},
 peaks:[],bends:[],jumps:[646],
 line:[[0,0],[0,-68],[9,-134],[-4,-224],[109,-315],[155,-433],
  [256,-395],[405,-395],[512,-395],[592,-395],[862,-270],[672,-145],
  [560,-222],[398,-101],[555,14],[756,-32],[946,87],[822,256],
  [625,166],[512,362],[334,253],[175,391],[39,275],[-86,184],[0,83]]
}
