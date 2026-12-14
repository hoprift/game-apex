import {Vector3,Quaternion,Euler,CatmullRomCurve3,MathUtils} from 'three'

// Smooth the control polygon twice to ease the transition into each bend.
export const halfWidth=9.5,driveLimit=halfWidth-1.1
export const courses=[
 {id:'coast2',name:'Neon Coast',zone:0,fog:0x9bdffc,water:0x13b5cf,express:true,tube:[532,386],peaks:[[.272,.216,22],[.49,.087,8],[.798,.103,12]],
  sector:{start:1680,end:2100,name:'NACHTCLUB',color:0xff4185},
  bends:[[380,568,-38],[766,945,24],[1110,1220,11],[1700,1880,-36],[1880,2070,32],[2350,2530,31],[2750,2940,-24]],
  jumps:[605,1265,2580],line:[[0,0],[0,-220],[140,-390],[305,-390],[490,-390],[660,-390],
 [765,-260],[665,-135],[540,-135],[432,-135],[323,-135],[247,-32],
 [333,78],[700,78],[771,227],[643,350],[480,350],[305,350],[148,350],[0,131]]},
 {id:'alpine',name:'Glacier Pass',zone:1,fog:0xd9e9fa,water:0x7aaecf,mirror:true,tube:[830,660],peaks:[[.385,.35,102],[.723,.16,39]],
  sector:{start:1310,end:1550,name:'EISGROTTE',color:0x7dffff},
  bends:[[385,562,33],[765,951,-41],[1050,1240,22],[1280,1430,-27],[1430,1570,24],[1770,1980,48],[2100,2300,-59]],
  jumps:[600,1610],
  line:[[0,0],[0,-220],[170,-400],[370,-400],[590,-400],[780,-400],[920,-215],[748,-40],[485,215],[320,378],[140,395],[0,132]]},
 {id:'mesa',alignJumps:true,rails:[119,1280,2150],name:'Red Mesa',zone:2,fog:0xf9c8a4,water:0xbd7655,peaks:[[.18,.14,43],[.415,.14,51],[.64,.1,29],[.827,.11,41]],
  sector:{start:2840,end:3250,name:'KUPFERMINE',color:0xffbf43},
  bends:[[322,463,23],[463,603,-29],[805,1010,17],[1050,1210,24],[1360,1530,-31],[2200,2390,32],[2470,2670,-36]],
  jumps:[640,2140],
  line:[[0,0],[0,-179],[-131,-269],[-30,-432],[228,-432],[437,-432],[695,-432],[895,-289],[715,-115],[469,-218],[321,-34],[609,38],[770,221],[555,362],[327,175],[181,368],[0,180]]},
 {id:'port',rails:[122,835,1730,2340],name:'Midnight Port',zone:4,fog:0x63577f,water:0x183054,express:true,tube:[710,435],peaks:[[.34,.115,19],[.71,.12,25]],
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
  line:[[0,0],[0,-143],[162,-200],[100,-414],[302,-466],[538,-358],[755,-442],[894,-245],[694,-88],[454,-175],[278,-17],[430,104],[713,76],[825,272],[555,424],[271,306],[116,450],[0,181]]},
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
 {id:'savanna',alignJumps:true,name:'Afrika Safari',zone:9,fog:0xffce93,water:0x388b90,mirror:true,peaks:[[.12,.083,21],[.29,.085,18],[.47,.115,32],[.648,.09,26],[.84,.12,37]],
  sector:{start:1940,end:2280,name:'FLUSSFURT',color:0xadee58},
  bends:[[337,520,26],[724,930,-32],[1190,1380,27],[1510,1720,-30],[1930,2150,34],[2320,2520,-25]],
  jumps:[950,2980],
  line:[[0,0],[0,-205],[-108,-358],[115,-460],[342,-237],[610,-428],[907,-351],[990,-122],[746,40],[933,269],[701,404],[503,169],[327,410],[102,286],[0,144]]},
 {id:'moon',name:'Moon Drift',zone:10,fog:0x555c78,gravity:18,landingExtension:30,alignJumps:true,
  peaks:[[.22,.17,35],[.415,.12,48],[.66,.15,26],[.84,.105,32]],
  sector:{start:1330,end:1650,name:'MONDBASIS',color:0x50faff},
  bends:[[338,529,-29],[750,935,29],[1020,1210,24],[1370,1570,-24],[1750,1930,21],[2390,2590,-21]],
  jumps:[560,2050],
  line:[[0,0],[0,-220],[170,-375],[350,-375],[540,-375],[730,-375],[920,-190],[767,0],[592,-144],[351,-66],[460,114],[776,170],[903,373],[631,466],[381,285],[179,438],[0,132]]}
]
export let stations,course,path,baseLength,length,jumps
export function selectCourse(next){
 course=next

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
  if(lip<900||!course.alignJumps)continue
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
}
selectCourse(courses[0])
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
 if(course.zone===9)return wrap(d)/baseLength>.42&&wrap(d)/baseLength<.58
 if(course.zone===4||course.zone===5)return true
 if(course.zone===7)return wrap(d)/baseLength<.62
 if(course.zone!==0)return false
 const t=wrap(d)/baseLength
 return t<.16||t>.91||t>.55&&t<.67
}
function altitude(d){
 const t=wrap(d)/baseLength
 let height=0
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
 const q=new Quaternion().setFromEuler(new Euler(pitch,angle,0,'YXZ'))
 const right=new Vector3(1,0,0).applyQuaternion(q)
 const up=new Vector3(0,1,0).applyQuaternion(q)
 p.addScaledVector(right,x)
 return {p,angle,pitch,q,right,up}
}
export function turn(d){

 return Math.sin(point(d+9).angle-point(d-9).angle)/18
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
export function updateFlight(vehicle,from,to,speed,dt){
 vehicle.landing=Math.max(0,(vehicle.landing||0)-dt)
 const progress=ramp(from)
 if(to>from&&progress>.7&&ramp(to)===0&&!vehicle.air){
  vehicle.air=true
  vehicle.lift=1.6
  vehicle.vertical=speed*.16
 }
 if(vehicle.air){
  vehicle.vertical-=(course.gravity??21)*dt
  vehicle.lift+=vehicle.vertical*dt
  vehicle.tilt=Math.atan2(vehicle.vertical,Math.max(34,speed))*.65
  if(vehicle.lift<=0){
   vehicle.air=false;vehicle.lift=vehicle.tilt=0;vehicle.landing=.23
  }
 }else{
  vehicle.lift=1.6*ramp(to)**2
  vehicle.tilt=.16*ramp(to)
 }
}

// The inside of the opening bend opens into a shorter, gated service road.
export function extraWidth(d){
 if(!course.express)return 0
 const a=wrap(d)
 return 11*MathUtils.smoothstep(a,110,182)*(1-MathUtils.smoothstep(a,257,336))
}
export const divided=d=>course.express&&wrap(d)>=183&&wrap(d)<258
export const tunnel=d=>course.tube&&wrap(d)>baseLength-course.tube[0]&&wrap(d)<baseLength-course.tube[1]
export const gateLane=t=>14.85+3.1*Math.sin(t*2.15)
export const gateHit=(from,to,x,t)=>course.express&&wrap(from)<221&&wrap(from)+to-from>=221&&Math.abs(x-gateLane(t))<2.2
export function surface(d){
 const a=wrap(d)
 if(ramp(a))return 0
 if(inSector(a)&&course.zone===8)return .044*Math.sin(a*2.7)
 return .016*Math.sin(a*.64)+.009*Math.sin(a*1.12)+.058*Math.max(0,1-Math.abs(a%112-72)/2)
}
