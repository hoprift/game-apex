import {obstacles} from './obstacles.js'
import {blocks,citySplit,interior,forked,dirt,inSector,wrap,stations,course,jumps,baseLength} from './route.js'

// Positive pads add speed, negative pads slow a car. All lanes remain passable.
const coast=[
 [95,0,-1],[95,4,1],[340,-4,1],[420,2,-1],[560,4,1],[760,-3,1],
 [835,4,-1],[1170,-4,1],[1215,1,-1],[1215,5,1],[1740,-3,1],
 [1900,4,-1],[2020,-2,-1],[2440,4,1],[2510,-2,1],[2740,0,-1],[2740,-5,1],[3160,1,1]
]
export let pads=coast
export function setPads(){
 buildPads()
 pads=pads.filter(([d])=>!citySplit(d)&&!forked(d)&&!dirt(d)&&!interior(d)&&!(course.zone===5&&d>1880&&d<2500)&&!(course.zone===9&&d>1420&&d<1840))
 // A tight inside line and a wider exit pay off on opposite sides.
 for(const b of blocks())if(b.name){
  const side=b.center%3===0?1:-1
  pads.push([b.center-12,side*3.35,1],[b.center+18,-side*6.2,1])
 }
}
function buildPads(){
 if(course.id==='coast2'){
  pads=coast.map(([d,x,e])=>[stations(d),x,e]).filter(([d])=>!inSector(d))
  return
 }
 pads=jumps.map((d,i)=>[d-50,i%2?3:-3,1])
 for(const o of obstacles){
  // Reward the open lane just past a fixed barricade.
  if(o.x)pads.push([o.d+14,-Math.sign(o.x)*3.8,1])
 }
 for(let d=110+course.zone*13,i=0;d<baseLength-175;d+=238+course.zone*5,i++){
  if(citySplit(d)||inSector(d)||jumps.some(lip=>d>lip-80&&d<lip+175)||obstacles.some(o=>Math.abs(d-o.d)<62))continue
  const side=(i+course.zone)%2?1:-1
  pads.push([d,side*2.7,-1],[d,-side*4,1])
 }

}
export function padAt(from,to,x){
 const d=wrap(from)
 for(const [center,lane,effect] of pads){
  if(d<center&&d+to-from>=center&&Math.abs(x-lane)<=1.55)return effect
 }
 return 0
}
