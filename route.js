import {expansion} from './expansion.js'
import {plazas} from './places.js'
import {monteSole,hillside,islands} from './sole-map.js'
import {Vector3,Quaternion,Euler,CatmullRomCurve3,MathUtils} from 'three'

// Smooth the control polygon twice to ease the transition into each bend.
export const fixedHalfWidth=9.5,halfWidth=12,driveLimit=halfWidth-1.1
export const courses=[
 {id:'coast2',name:'Neon Coast',zone:0,fog:0x9bdffc,water:0x13b5cf,express:true,tube:[532,386],peaks:[[.272,.216,22],[.49,.087,8],[.798,.103,12]],
  sector:{start:1680,end:2100,name:'BAY HOTEL',color:0xff4185},
  bends:[[380,568,-38],[766,945,24],[1110,1220,11],[1700,1880,-36],[1880,2070,32],[2350,2530,31],[2750,2940,-24]],
  jumps:[605,1265,2580],line:[[0,0],[0,-220],[140,-390],[305,-390],[490,-390],[660,-390],
 [765,-260],[665,-135],[540,-135],[432,-135],[323,-135],[247,-32],
 [333,78],[700,78],[771,227],[643,350],[480,350],[305,350],[148,350],[0,131]]},
 {id:'alpine',name:'Glacier Pass',zone:1,fog:0xd9e9fa,water:0x7aaecf,mirror:true,tube:[385,215],peaks:[[.385,.35,102],[.723,.16,39]],
  sector:{start:1310,end:1550,name:'EISGROTTE',color:0x7dffff},
  bends:[[385,562,33],[765,951,-41],[1050,1240,22],[1280,1430,-27],[1430,1570,24],[1770,1980,48],[2100,2300,-59]],
  jumps:[600,1610],
  line:[[0,0],[0,-220],[170,-400],[370,-400],[590,-400],[780,-400],[920,-215],[748,-40],[485,215],[320,378],[140,395],[0,132]]},
 {id:'mesa',alignJumps:true,rails:[119,2150],name:'Red Mesa',zone:2,fog:0xf9c8a4,water:0xbd7655,peaks:[[.18,.14,43],[.415,.14,51],[.64,.1,29],[.827,.11,41]],
  sector:{start:2840,end:3250,name:'KUPFERMINE',color:0xffbf43},
  bends:[[322,463,23],[463,603,-29],[805,1010,17],[1050,1210,24],[1360,1530,-31],[2200,2390,32],[2470,2670,-36]],
  jumps:[640,2140],
  line:[[0,0],[0,-179],[-131,-269],[-30,-432],[228,-432],[437,-432],[695,-432],[895,-289],[715,-115],[469,-218],[321,-34],[609,38],[770,221],[555,362],[327,175],[181,368],[0,180]]},
 {id:'port',rails:[122,835,1730,2340],name:'Midnight Port',zone:4,fog:0x63577f,water:0x183054,express:true,tube:[595,416],peaks:[[.34,.115,19],[.71,.12,25]],
  sector:{start:1200,end:1460,name:'FRACHTDEPOT',color:0xffad29},
  bends:[[337,496,-31],[703,882,27],[920,1100,-33],[1240,1410,26],[1670,1850,-42],[1850,2055,45],[2260,2430,33],[2470,2610,-25]],
  jumps:[535,2100],
  line:[[0,0],[0,-220],[155,-365],[350,-365],[510,-365],[680,-365],[814,-221],[814,-18],[1000,113],[961,315],[765,360],[560,360],[330,360],[142,360],[0,132]]},
 {id:'dubai',name:'Dubai Sunset',zone:5,fog:0xffddbe,water:0x12b9bc,express:true,peaks:[[.275,.12,23],[.56,.18,52]],
  sector:{start:1510,end:1870,name:'STARTBAHN 07',color:0xffefb7},
  bends:[[340,518,-26],[720,930,32],[1140,1330,-23],[1500,1710,26],[1830,2040,-35],[2260,2470,26]],
  jumps:[560],
  line:[[0,0],[0,-220],[155,-370],[350,-370],[540,-370],[725,-370],[895,-236],[870,-50],[674,20],[565,183],[720,338],[546,460],[303,351],[130,409],[0,131]]},
 {id:'sakura',alignJumps:true,name:'Sakura Hills',zone:6,fog:0xffdae4,water:0x589dae,mirror:true,tube:[720,610],peaks:[[.21,.17,34],[.525,.265,87],[.81,.1,19]],
  sector:{start:1750,end:2160,name:'LATERNENMARKT',color:0xff576e},
  bends:[[320,535,25],[742,951,-35],[1060,1250,23],[1300,1490,-30],[1690,1890,38],[2120,2310,-21]],
  jumps:[2750],
  line:[[0,0],[0,-143],[162,-200],[100,-414],[302,-466],[538,-358],[755,-442],[894,-245],[694,-88],[454,-175],[278,-17],[430,104],[713,76],[825,272],[555,424],[410,335],[145,476],[104,423],[164,376],[335,294],[323,236],[184,248],[0,181]]},
 {id:'lava',name:'Volcanic Rift',zone:7,fog:0xc57167,water:0xff4811,tube:[612,430],peaks:[[.2,.15,36],[.48,.185,71],[.735,.12,46]],
  sector:{start:1680,end:2040,name:'SCHMELZWERK',color:0xff6321},
  bends:[[338,510,-32],[710,929,35],[1140,1320,-23],[1480,1670,29],[1830,2010,-27],[2220,2400,18]],
  jumps:[546],
  line:[[0,0],[0,-220],[180,-367],[375,-367],[510,-367],[683,-367],[768,-193],[626,3],[813,175],[687,374],[461,390],[342,182],[160,206],[0,131]]},
 {id:'hawaii',alignJumps:true,name:'Hawaii Breakers',zone:8,fog:0x9de8ef,water:0x00c5c6,peaks:[[.145,.09,18],[.505,.19,83],[.78,.125,31]],
  sector:{start:3240,end:3500,name:'SURF PIER',color:0x30ffdb},
  bends:[[320,516,-29],[710,915,33],[1020,1210,-24],[1370,1570,32],[1740,1950,-31],[2100,2300,19]],
  jumps:[555,2400],
  line:[[0,0],[0,-220],[170,-375],[350,-375],[540,-375],[730,-375],[882,-230],[773,-70],[563,-122],[410,13],[523,190],[780,185],[842,363],[647,447],[408,328],[209,425],[0,132]]},
 {id:'savanna',alignJumps:true,name:'Afrika Safari',zone:9,fog:0xffce93,water:0x388b90,mirror:true,peaks:[],
  // Keep the checkpoint ridge and the ford in race metres when the return
  // leg climbs to the Cape pass, doubles back to the lake and climbs again.
  hills:[[408,283,21],[986,289,18],[1598,391,32],[2203,306,26],[2930,435,49],[3660,370,36]],
  tube:[1680,1496],
  sector:{start:1940,end:2280,name:'FLUSSFURT',color:0xadee58},
  bends:[[337,520,26],[724,930,-32],[1190,1380,27],[1510,1720,-30],[1930,2150,34],[2320,2520,-25]],
  jumps:[950,3570],
  line:[[0,0],[0,-205],[-108,-358],[115,-460],[342,-237],[610,-428],[907,-351],[990,-122],[746,40],[933,269],[701,404],[503,169],
   [380,257],[430,457],[327,521],[209,442],[283,250],[99,215],[17,480],[-170,524],[-207,398],[-18,234],[14,152]]},
 {id:'moon',name:'Moon Drift',zone:10,fog:0x555c78,gravity:18,landingExtension:30,alignJumps:true,
  peaks:[[.22,.17,35],[.415,.12,48],[.66,.15,26],[.84,.105,32]],
  sector:{start:1330,end:1650,name:'MONDBASIS',color:0x50faff},
  bends:[[338,529,-29],[750,935,29],[1020,1210,24],[1370,1570,-24],[1750,1930,21],[2390,2590,-21]],
  jumps:[560,2050],
  line:[[0,0],[0,-220],[170,-375],[350,-375],[540,-375],[730,-375],[920,-190],[767,0],[592,-144],[351,-66],[460,114],[776,170],[903,373],[631,466],[381,285],[179,438],[0,132]]}
]
// Distances stay in the shared race coordinate, even where decks overlap.
const layouts={
 sole:[935,2460,17,'KIES',.78,'VIADUKT'],
 // upper road, hidden cut, height, surface, grip, deck name
 coast2:[820,2310,14,'KIES',.83,'HOTELDÄCHER'],
 alpine:[800,1840,17,'EISSEE',.61,'GRATWEG'],
 mesa:[1140,2490,13,'SAND',.74,'HOLZBRÜCKE'],
 port:[784,1840,12,'SCHOTTER',.81,'CONTAINER'],
 dubai:[800,2550,18,'DÜNEN',.72,'SKYLINE'],
 sakura:[865,1360,13,'WALDWEG',.8,'BERGPASS'],
 lava:[843,2148,16,'ASCHE',.73,'KRATERRAND'],
 hawaii:[925,1960,7,'STRAND',.72,'SURFSTEG'],
 savanna:[1120,2640,8,'SAVANNE',.77,'FELSKAMM'],
 moon:[890,2800,18,'MONDSTAUB',.69,'MAGNETBAHN']
}
// Signed offset is measured towards the outside of the upper lane.
// Negative values carry a bridge over the other route after the climb.
const junctions={
 sole:[-1,348,110,236,10,'ARKADEN',[[118,5.6],[222,3.8]]],
 // side, span, end of climb, start of descent, offset, lower route, precision gates
 coast2:[1,312,87,224,6,'PROMENADE',[[102,3.55],[202,6]]],
 alpine:[-1,392,190,224,12,'GLETSCHER',[[184,4.7]]],
 mesa:[1,272,78,176,-8,'BAHNDAMM',[[93,6],[186,3.5]]],
 port:[1,328,72,256,5,'KAIMAUER',[[68,6],[164,3.4],[241,6]]],
 dubai:[1,420,122,310,-9,'BOULEVARD',[[142,6],[280,3.5]]],
 sakura:[-1,252,116,132,9,'GARTEN',[[87,3.5],[170,5.9]]],
 lava:[-1,376,125,285,11,'LAVASTROM',[[83,6],[194,3.5],[305,5.9]]],
 hawaii:[1,352,98,205,15,'KÜSTENWEG',[[121,4.5],[267,6]]],
 savanna:[-1,288,94,199,13,'TALSOHLE',[[146,4.75]]],
 moon:[1,300,100,213,-8,'MONDTAL',[[102,3.55],[202,6]]]
}
export let layout,deckGates
export let stations,course,path,baseLength,length,jumps
export function selectCourse(next){
 course=next
 const [fork,cut,height,surface,grip,name]=layouts[next.id]
 const [side,span,rise,fall,offset,low,gates]=junctions[next.id]
 layout={fork,cut,height,surface,grip,name,side,span,rise,fall,offset,low}
 deckGates=gates.map(([d,x])=>[d,x*side])

 let line=course.line
 for(let pass=0;pass<2;pass++) line=line.flatMap(([x,z],i)=>{
  const [a,b]=line[(i+1)%line.length]
  return [.22,.78].map(t=>[x+(a-x)*t,z+(b-z)*t])
 })
 // Each shift starts and ends tangent to the reference route. Hold the
 // lateral offset through launch and landing, then remeasure arc length.
 const guide=new CatmullRomCurve3(line.map(([x,z])=>new Vector3(x,0,z)),true)
 guide.arcLengthDivisions=6000
 const total=guide.getLength(),n=Math.ceil(total/4)
 const nodes=Array.from({length:n},(_,i)=>{
  const d=i*total/n,p=guide.getPointAt(i/n),v=guide.getTangentAt(i/n)
  const shift=course.bends.reduce((sum,[a,b,amount])=>sum+amount*MathUtils.smootherstep(d,a,b),0)
  return p.addScaledVector(new Vector3(-v.z,0,v.x),shift)
 })
 // Ease the road into a tangent through each extra takeoff and landing zone.
 for(const lip of course.jumps){
  if((lip<900&&!course.split)||!course.alignJumps)continue
  const extra=(course.landingExtension??0)/2
  const idx=Math.round((lip+67+extra)*n/total)
  const origin=nodes[idx].clone()
  const direction=nodes[idx+14].clone().sub(nodes[idx-14]).normalize()
  nodes.forEach((p,i)=>{
   const delta=p.clone().sub(origin)
   const offset=delta.dot(direction)
   const mix=1-MathUtils.smootherstep(Math.abs((i-idx)*total/n),95+extra,201)
   if(mix)p.addScaledVector(delta.addScaledVector(direction,-offset),-mix)
  })
 }
 path=new CatmullRomCurve3(nodes,true)
 path.arcLengthDivisions=n*8
 const lengths=path.getLengths()
 stations=d=>{
  const u=MathUtils.clamp(d/total,0,1)*path.arcLengthDivisions
  return MathUtils.lerp(lengths[Math.floor(u)],lengths[Math.ceil(u)],u%1)
 }
 jumps=course.jumps.map(stations)
 baseLength=path.getLength()
 length=baseLength
 buildRelief()
}
for(const c of expansion){layouts[c.id]=c.split;junctions[c.id]=c.deck}
courses.push(monteSole,...expansion)
export const wrap=d=>MathUtils.euclideanModulo(d,length)
export function inSector(d){
 const a=wrap(d)
 return a>=course.sector.start&&a<course.sector.end
}
export function pickup(index,lap){
 const {start,end}=course.sector
 const x=([1,0,-1][index])*(lap%2?-1:1)*(course.zone%2?3.5:-3.5)
 return {d:start+(end-start)*(.17+.33*index),x}
}
export function biome(){return course.zone}
export function waterfront(d){
 if(course.zone===8)return wrap(d)/baseLength<.38||wrap(d)/baseLength>.62
 if(course.zone===9)return wrap(d)>1420&&wrap(d)<1972
 if(course.zone===4||course.zone===5)return true
 if(course.zone===7)return wrap(d)/baseLength<.62
 if(course.zone!==0)return false
 const t=wrap(d)/baseLength
 return t<.16||t>.91||t>.55&&t<.67
}
// Build once in road metres so scenery, vehicle poses and physics share the profile.
let rises,banks
export let crests
function buildRelief(){
 rises=new Float32Array(Math.ceil(length)+2)
 banks=new Float32Array(rises.length)
 crests=[]
 const candidates=[]
 for(let d=180;d<length-125;d+=10){
  if(jumps.some(j=>d>j-140&&d<j+265))continue
  let clear=true
  for(let u=d-95;u<=d+95;u+=10){
   if(forked(u)||citySplit(u)||inSector(u)||dirt(u)||interior(u)||tunnel(u)||extraWidth(u)||divided(u)||Math.abs(grade(u))>.195){clear=false;break}
  }
  if(clear)candidates.push({d,bend:turn(d),severity:Math.max(...[-30,0,30].map(k=>Math.abs(turn(d+k))))})
 }
 const used=[]
 // The port's final quay is the only uninterrupted stretch past the metro.
 if(course.id==='port'){
  const d=2805
  for(let k=-52;k<=52;k++){
   banks[d+k]=-.105*(1+Math.cos(Math.PI*k/52))*.5
   rises[d+k]=-12*banks[d+k]
  }
  candidates.splice(0,candidates.length,{d:2650,severity:Math.abs(turn(2650)),bend:0})
 }
 function choose(list,count,paint){
  for(const c of list){
   if(used.some(d=>Math.abs(d-c.d)<205))continue
   used.push(c.d)
   paint(c)
   if(!--count)break
  }
 }
 choose(candidates.sort((a,b)=>a.severity-b.severity),1,({d,severity})=>{
  const h=course.crestHeight??(course.id==='leipzig'||course.id==='sole'?3.2:8)
  for(let k=-92;k<=92;k++)rises[d+k]=h*(1+Math.cos(Math.PI*k/92))*.5
  if(severity<.009)crests.push(d)
 })
 choose(candidates.filter(c=>Math.abs(c.bend)>.002).sort((a,b)=>Math.abs(b.bend)-Math.abs(a.bend)),3,({d,bend})=>{
  const roll=MathUtils.clamp(bend*13,-.19,.19)
  for(let k=-85;k<=85;k++){
   banks[d+k]=roll*(1+Math.cos(Math.PI*k/85))*.5
   rises[d+k]=Math.abs(banks[d+k])*12
  }
 })
}
function sample(values,d){
 const i=Math.floor(d)
 return MathUtils.lerp(values[i],values[i+1],d-i)
}
export const banking=d=>sample(banks,wrap(d))
function altitude(d){
 const a=wrap(d),t=a/baseLength
 let height=sample(rises,a)
 if(course===monteSole)return height+hillside(path.getPointAt(t).x)
 if(course.elevation)return height+course.elevation(path.getPointAt(t).x)
 if(course.zone===2)height-=14*MathUtils.smoothstep(a,2720,2870)*(1-MathUtils.smoothstep(a,3000,3150))
 if(course.zone===6)height+=43*MathUtils.smoothstep(a,2430,2770)*(1-MathUtils.smoothstep(a,3010,baseLength-248))
 if(course.zone===4)height+=11*MathUtils.smoothstep(a,1880,2080)*(1-MathUtils.smoothstep(a,2270,2390))
 if(course.id==='dubai'){
  const delta=wrap(d)-jumps[0]
  height+=38*MathUtils.smoothstep(delta,-352,-38)*(1-MathUtils.smoothstep(delta,84,446))
 }
 for(const [m,w,h] of course.hills??[])if(Math.abs(a-m)<w)height+=h*.5*(1+Math.cos(Math.PI*(a-m)/w))
 for(const [center,width,peak] of course.peaks){
  const u=(t-center)/width
  if(Math.abs(u)<1)height+=peak*.5*(1+Math.cos(Math.PI*u))
 }
 return height
}
export const grade=d=>(altitude(d+2)-altitude(d-2))/4
function center(d){
 const u=wrap(d)
 const p=path.getPointAt(u/baseLength)
 if(course.mirror)p.x=850-p.x
 p.y=altitude(d)
 return p
}
export function point(d,x=0){

 const p=center(d)
 const v=center(d+1).sub(center(d-1))
 const angle=Math.atan2(-v.x,-v.z)
 const pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 const q=new Quaternion().setFromEuler(new Euler(pitch,angle,banking(d),'YXZ'))
 const right=new Vector3(1,0,0).applyQuaternion(q)
 const up=new Vector3(0,1,0).applyQuaternion(q)
 p.addScaledVector(right,x)
 return {p,angle,pitch,q,right,up}
}
// Same tangent as point(), without elevation, banking or orientation objects.
const front=new Vector3(),back=new Vector3()
function heading(d){
 path.getPointAt(wrap(d+1)/baseLength,front)
 path.getPointAt(wrap(d-1)/baseLength,back)
 if(course.mirror){front.x=850-front.x;back.x=850-back.x}
 return Math.atan2(-(front.x-back.x),-(front.z-back.z))
}
export function turn(d){
 return Math.sin(heading(d+9)-heading(d-9))/18
}

// Distances refer to the lip of each ramp. The deck rises quadratically.

export const rampLength=20
export function ramp(d){
 for(const lip of jumps){
  const progress=1-(lip-wrap(d))/rampLength
  if(progress>=0&&progress<=1)return progress
 }
 return 0
}
export const moonLip=2290
export function updateFlight(vehicle,from,to,speed,dt){
 vehicle.landing=Math.max(0,(vehicle.landing||0)-dt)
 const progress=ramp(from)
 if(!vehicle.air&&speed>52&&to>from&&crests.some(d=>wrap(from)<d&&wrap(from)+to-from>=d)){
  vehicle.air=vehicle.crestAir=true
  vehicle.vertical=(speed-52)*.14
 }
 if(course.zone===10&&!vehicle.air&&vehicle.x>3&&speed>32&&wrap(from)<moonLip&&wrap(from)+to-from>=moonLip){
  vehicle.air=vehicle.orbit=true
  vehicle.vertical=11.4
  vehicle.lift=.1
 }
 if(to>from&&progress>.7&&ramp(to)===0&&!vehicle.air){
  vehicle.air=true
  vehicle.lift=1.6
  vehicle.vertical=speed*.16
 }
 if(vehicle.air){
  const gravity=vehicle.orbit?7.2:course.id==='moon'&&wrap(to)>1500?20:(course.gravity??21)
  vehicle.vertical-=gravity*dt
  vehicle.lift+=vehicle.vertical*dt
  vehicle.tilt=Math.atan2(vehicle.vertical,Math.max(34,speed))*.65
  if(vehicle.lift<=0){
   vehicle.air=vehicle.orbit=vehicle.crestAir=false;vehicle.lift=vehicle.tilt=0;vehicle.landing=.23
  }
 }else{
  vehicle.lift=1.6*ramp(to)**2
  vehicle.tilt=.16*ramp(to)
 }
}

export function crossingBank(d){
 const t=wrap(d)-jumps[0]
 return t> -36&&t<74&&[0,2,4,5,8].includes(course.zone)
}
export function gap(d){
 const t=wrap(d)-jumps[0]
 return t>0&&t<38&&[0,2,4,5,8,10].includes(course.zone)
}
export function deckHeight(d){
 const t=wrap(d)-layout.fork
 const {rise,fall,span,height}=layout
 const roll=course.zone===9?2.8*Math.sin(t*.046):course.zone===7?1.6*Math.cos(t*.052):0
 return (height+roll)*MathUtils.smoothstep(t,0,rise)*(1-MathUtils.smoothstep(t,fall,span))
}
export function forked(d){
 const t=wrap(d)-layout.fork
 return t>=0&&t<layout.span
}
export function dirt(d){
 const t=wrap(d)-layout.cut
 return t>=0&&t<160
}
// Open up the approaches, keeping the fixed-width bridge decks, portals
// and breakaway shortcuts at their designed clearances.
export function widening(d){
 const a=wrap(d)
 const {fork,span,cut}=layout
 const {start,end}=course.sector
 // Distance to the nearest fixed structure, including across the lap seam.
 const outside=(l,r)=>Math.min(Math.max(l-a,a-r,0),length-a+l,a+length-r)
 let margin=Math.min(outside(fork-18,fork+span+10),course.zone===4||course.zone===5?Infinity:outside(start-8,end+8),outside(cut-45,cut+195))
 if(course.express)margin=Math.min(margin,outside(179,262))
 switch(course.id){
  case 'leipzig':
   margin=Math.min(margin,outside(1940,2100),outside(2405,2550),outside(3390,3510),outside(3750,3970))
   break
  case 'medieval':margin=Math.min(margin,outside(720,802));break
  case 'factory':margin=Math.min(margin,outside(744,1150));break
 }
 let gain=(halfWidth-fixedHalfWidth)*MathUtils.smoothstep(margin,0,48)
 if(course.id==='atlantis')gain=Math.min(gain,.75+(halfWidth-fixedHalfWidth-.75)*MathUtils.smoothstep(outside(295,625),0,48))
 return gain
}
export function narrowing(d){
 const t=wrap(d)-layout.cut
 const trim=halfWidth-fixedHalfWidth-widening(d)
 if(course.zone===1||course.zone===9)return trim
 return trim+(course.zone===6?2.8:1.55)*MathUtils.smoothstep(t,-45,15)*(1-MathUtils.smoothstep(t,135,195))
}
export function limits(d,x){
 const edge=driveLimit-narrowing(d)
 if(forked(d)||citySplit(d))return x>0?[1.32,edge]:[-edge,-1.32]
 if(dirt(d))return x< -1.6?[-edge,-2.85]:[-.35,edge+extraWidth(d)]
 if(divided(d))return x>9.5?[11,edge+extraWidth(d)]:[-edge,edge]
 return [-edge,edge+extraWidth(d)]
}
// Transfer the raised lane across the lower lane only after headroom is clear.
export function deckOffset(d){
 const {span,offset,side,rise,fall}=layout,t=wrap(d)-layout.fork
 if(t<=0||t>=span)return 0
 if(offset<0)return side*offset*MathUtils.smoothstep(t,rise*.62,rise+32)*(1-MathUtils.smoothstep(t,fall-31,fall+(span-fall)*.34))
 const sweep=course.zone===1||course.zone===8||course.zone===9?3*Math.sin(t*4*Math.PI/span):0
 return side*(offset+sweep)*MathUtils.smoothstep(t,0,span*.36)*(1-MathUtils.smoothstep(t,span*.62,span))
}
export function onDeck(d,x){return forked(d)&&x*layout.side>0}
function deckPosition(d,x){
 const h=deckHeight(d)
 const {p}=point(d,x+deckOffset(d))
 p.y+=h
 return p
}
export function magneticRoll(d){
 if(course.zone!==10)return 0
 const t=wrap(d)-layout.fork
 return Math.PI*(MathUtils.smootherstep(t,32,142)+MathUtils.smootherstep(t,158,268))
}
export const blocks=()=>course===monteSole?islands:plazas[course.id]??[]
export function citySplit(d,lead=0){
 const a=wrap(d)
 return blocks().find(i=>a>=i.center-i.span-lead&&a<i.center+i.span)
}
export function islandWidth(d){
 const i=citySplit(d)
 return i?i.width*(1-MathUtils.smoothstep(Math.abs(wrap(d)-i.center),i.flat,i.span)):0
}
export function roadPoint(d,x,upper=x*layout.side>0){
 if(citySplit(d)){
  const a=wrap(d),s=x>0?1:-1
  const lane=u=>point(u,x+s*islandWidth(u))
  const pose=lane(a),v=lane(a+1).p.sub(lane(a-1).p)
  pose.angle=Math.atan2(-v.x,-v.z)
  pose.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
  pose.q.setFromEuler(new Euler(pose.pitch,pose.angle,0,'YXZ'))
  pose.up.set(0,1,0).applyQuaternion(pose.q)
  pose.right.set(1,0,0).applyQuaternion(pose.q)
  return pose
 }
 if(!upper||!forked(d))return point(d,x)
 const roll=magneticRoll(d),axis=roll?4:x
 const p=deckPosition(d,axis),v=deckPosition(d+1,axis).sub(deckPosition(d-1,axis))
 const angle=Math.atan2(-v.x,-v.z),pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 const q=new Quaternion().setFromEuler(new Euler(pitch,angle,roll,'YXZ'))
 const right=new Vector3(1,0,0).applyQuaternion(q)
 p.addScaledVector(right,x-axis)
 return {p,q,angle,pitch,right,up:new Vector3(0,1,0).applyQuaternion(q)}
}
export function drivingTurn(d,x){
 const city=citySplit(d)
 if(!city&&!onDeck(d,x))return turn(d)
 const axis=(city?(x>0?1:-1):layout.side)*4.75
 const delta=roadPoint(d+9,axis).angle-roadPoint(d-9,axis).angle
 return Math.sin(delta)*Math.cos(magneticRoll(d))/18
}
// Alternating weak patches leave a grippy line on the open side.
export function patchAt(d){
 const t=wrap(d)-layout.cut
 if(!dirt(d)||t<32||t>135||![1,7,8,9].includes(course.zone))return null
 const i=Math.floor((t-32)/35)
 return {x:i%2?5+extraWidth(d):1.55,width:1.75}
}
export function routeHint(d,x){
 const a=wrap(d)
 const street=citySplit(d,83)
 if(street)return street.hint
 if(a>=layout.fork-145&&a<layout.fork)return '↖ '+(layout.side<0?layout.name:layout.low)+'   ·   '+(layout.side<0?layout.low:layout.name)+' ↗'
 if(forked(d)&&!onDeck(d,x))return layout.low
 if(a>=layout.cut-88&&a<layout.cut)return '↖ GEHEIMWEG   ·   '+layout.surface+' ↗'
 if(onDeck(d,x))return layout.name+'  ·  DURCH DIE TORE'
 if(dirt(d))return x< -1.6?'GEHEIMWEG':layout.surface+'  ·  WENIGER GRIP'
 return ''
}
// The inside of the opening bend opens into a shorter, gated service road.
export function extraWidth(d){
 const a=wrap(d)
 if(course.zone===9&&a>1420&&a<1840)return 27*MathUtils.smoothstep(a,1420,1510)*(1-MathUtils.smoothstep(a,1740,1840))
 if(course.zone===8)return 12*MathUtils.smoothstep(a,2150,2220)*(1-MathUtils.smoothstep(a,2340,2410))
 if(course.zone===1||course.zone===9){
  const t=a-layout.cut
  return 9*MathUtils.smoothstep(t,-32,42)*(1-MathUtils.smoothstep(t,109,160))
 }
 if(!course.express)return 0
 return 11*MathUtils.smoothstep(a,110,182)*(1-MathUtils.smoothstep(a,257,336))
}
export const divided=d=>course.express&&wrap(d)>=183&&wrap(d)<258
export function interior(d){
 const a=wrap(d)
 if(course===monteSole&&inSector(a))return 'mercato'
 if(course.zone===0&&inSector(a))return a<1840?'hotel':'club'
 if(course.zone===4){
  if(a>=1470&&a<1686)return 'factory'
  if(tunnel(a))return 'metro'
 }
 if(course.zone===5&&a>=1252&&a<1468)return 'mall'
 if(course.zone===6&&a>=2220&&a<2436)return 'garage'
 if(course.zone===2&&inSector(a))return 'mine'
}
export const tunnel=d=>course.tube&&wrap(d)>baseLength-course.tube[0]&&wrap(d)<baseLength-course.tube[1]
export const gateLane=t=>14.85+3.1*Math.sin(t*2.15)
export const gateHit=(from,to,x,t)=>course.express&&wrap(from)<221&&wrap(from)+to-from>=221&&Math.abs(x-gateLane(t))<2.2
export function surface(d){
 const a=wrap(d)
 if(ramp(a))return 0
 if(dirt(a))return .036*Math.sin(a*1.72)+.014*Math.cos(a*3.4)
 if(inSector(a)&&course.zone===8)return .044*Math.sin(a*2.7)
 return .016*Math.sin(a*.64)+.009*Math.sin(a*1.12)+.058*Math.max(0,1-Math.abs(a%112-72)/2)
}
selectCourse(courses[0])
