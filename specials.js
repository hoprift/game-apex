import {tide as pirateTide} from './expansion.js'
import {MathUtils} from 'three'
import {extraWidth,moonLip,course,layout,wrap,onDeck} from './route.js'

// Geometry, AI and contacts all use the same time and race-distance coordinates.
export const trainD=1270
export const stopLine=trainD-4.5
export const trainFront=t=>((t*18+78)%270)-81
export const trainClosed=t=>trainFront(t)>-11&&trainFront(t)<72
export const cranes=[1507,1586,1656]
export function crane(i,t){
 const wave=Math.sin(t*1.14+i*2.35)
 return {x:5.25*MathUtils.clamp(wave*2,-1,1),y:1.55+6*(1-MathUtils.smoothstep(Math.abs(wave),.27,.63))}
}
export const cityCars=Array.from({length:15},(_,i)=>({x:[-6,0,6][(i*7+Math.floor(i/3))%3],offset:i*39,speed:20}))
export function traffic(car,t){
 const u=(car.offset+t*car.speed)%585
 return {d:1900+u,x:car.x,visible:u>10&&u<573}
}
export const checkpoints=[[1518,5],[1627,13],[1742,6]]
export const tide=t=>MathUtils.smoothstep(-Math.cos(t*Math.PI/11),-.45,.45)
export const ebb=t=>tide(t)<.5
export const submerged=(d,x,t)=>x>=9.55+(extraWidth(d)+.5)*(1-tide(t))
export function beach(d,x){
 const a=wrap(d)
 return course.zone===8&&a>=2180&&a<2380&&x>9.6
}
export const pass=d=>course.zone===6&&wrap(d)>2980&&wrap(d)<3880
export function specialHazard(from,to,x,t){
 const a=wrap(from),b=a+to-from
 if(b<=a)return
 if(course.zone===2&&a<trainD&&b>=stopLine&&!onDeck(from,x)&&trainClosed(t))return 'GÜTERZUG'
 if(course.zone===4){
  for(const [i,d] of cranes.entries())if(a<d&&b>=d){
   const load=crane(i,t)
   if(load.y<3&&Math.abs(load.x-x)<4.25)return 'CONTAINER'
  }
 }
 if(course.zone===5&&b>1900&&a<2485){
  for(const vehicle of cityCars){
   const pos=traffic(vehicle,t)
   if(pos.visible&&a<pos.d+3.8&&b>pos.d-3.8&&Math.abs(x-pos.x)<2.13)return 'VERKEHR'
  }
 }
}
export function eventLane(d,x,speed,t,style){
 const a=wrap(d),eta=target=>t+(target-a)/Math.max(20,speed)
 if(course.zone===2&&a>layout.fork-145&&a<layout.fork&&trainClosed(eta(trainD)))return 4.5
 if(course.zone===4){
  const i=cranes.findIndex(mark=>mark>a&&mark-a<89)
  if(i>=0)return crane(i,eta(cranes[i])).x>0?-4.6:4.6
 }
 if(course.zone===5&&a>1810&&a<2485){
  const slots=[-6,0,6].map(lane=>({lane,clearance:120-Math.abs(x-lane)}))
  for(const v of cityCars){
   const car=traffic(v,t),gap=car.d-a
   if(!car.visible||gap< -4||gap>105)continue
   const slot=slots.find(s=>s.lane===car.x)
   slot.clearance=Math.min(slot.clearance,gap)
  }
  return slots.sort((l,r)=>r.clearance-l.clearance)[0].lane
 }
 if(course.zone===9&&a>1430&&a<1742)return checkpoints.find(([mark])=>mark>a)?.[1]
 if(course.zone===8&&a>2150&&a<2355&&style==='risk'&&ebb(eta(2330)))return 14
 if(course.zone===10&&a>2190&&a<moonLip&&style==='risk')return 5.2
}
// Use the same belt speed and tide state for drivers and opponents.
export function routePace(d,x,t,upper,secret,dryBeach){
 if(course.id==='factory'&&(upper||secret))return upper?1.24:1.31
 if(course.id==='pirate'&&secret)return pirateTide(t)>.5?.88:1.24
 return upper?1.09:secret?1.18:dryBeach?1.16:1
}
export function activityHint(car){
 const a=wrap(car.distance),t=car.time
 if(course.id==='pirate'&&a>layout.cut-115&&a<layout.cut+160)
  return pirateTide(t+Math.max(0,layout.cut-a)/Math.max(car.v,18))>.5?'FLUT  ·  RECHTS TROCKEN':'EBBE  ·  LINKS ABKÜRZEN'
 if(course.id==='factory'&&(onDeck(a,car.x)||a>layout.cut&&a<layout.cut+160&&car.x< -1.6))return 'FÖRDERBAND  ·  TEMPOBONUS'
 if(course.id==='atlantis'&&a>407&&a<586)return 'LECK  ·  WASSER AUF DER FAHRBAHN'
 if(course.id==='vegas'&&a>1350&&a<1700)return 'JACKPOT  ·  '+(car.rings||0)+' / 3'
 if(course.zone===2&&a>layout.fork-165&&a<trainD){
  if(onDeck(a,car.x))return 'HOLZBRÜCKE  ·  ÜBER DIE GLEISE'
  const arrival=t+(trainD-a)/Math.max(car.v,18)
  return trainClosed(arrival)?(a<layout.fork?'ZUG  ·  RECHTS AUF DIE BRÜCKE':'GÜTERZUG  ·  ABBREMSEN'):'BAHNÜBERGANG FREI'
 }
 if(course.zone===4&&a>1440&&a<1656){
  const i=cranes.findIndex(d=>d>a)
  const load=crane(i,t+(cranes[i]-a)/Math.max(car.v,18))
  return load.y<3?(load.x>0?'◀  KRAN  ·  LINKS FREI':'KRAN  ·  RECHTS FREI  ▶'):'KRAN  ·  DURCHFAHRT FREI'
 }
 if(course.zone===5&&a>1870&&a<2475)return 'STADTVERKEHR  ·  SPUR WECHSELN'
 if(pass(a))return 'BERGDRIFT  ·  '+(car.driftLinks||0)+' / 2'
 if(course.zone===8&&a>2120&&a<2380)return ebb(t)?'EBBE  ·  STRAND RECHTS OFFEN':'FLUT  ·  LINKS BLEIBEN'
 if(course.zone===9&&a>1420&&a<1742)return 'SAVANNE  ·  TOR '+(1+checkpoints.findIndex(([mark])=>mark>a))+' / 3'
 if(course.zone===10&&a>2170&&a<moonLip)return 'SCHWERELOS  ·  RECHTS ABHEBEN'
 return ''
}
