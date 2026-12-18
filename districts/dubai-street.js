import {point} from '../route.js'
import {formaActor} from '../sole-forma.js'

export default function dubaiStreet({scene,place}){
 const dyes=[0xffd798,0xacecea,0xffac95,0xfff4da,0xc0c7ff]
 const fans=[]
 // Follow the paved shoulder, which sits above the terrain field.
 function verge(name,d,x,size=1,turn=0,tint){
  const {p,angle}=point(d,x)
  place('Cairo '+name,p.x,p.y-.08,p.z,angle-Math.sign(x)*Math.PI/2+turn,size,size,size,tint)
 }
 function cheer(d,x){
  const {p,angle}=point(d,x)
  const fan=fans.length?fans[0].fan.clone():formaActor('dubai',scene,'Cairo Spectator')
  if(!fan)return
  if(fans.length)scene.add(fan)
  fan.position.copy(p)
  fan.rotation.set(0,angle-Math.sign(x)*1.24,0,'YXZ')
  fans.push({fan,y:p.y-.08,phase:d*.37})
 }
 // Groups under the boulevard awning stand between the four-metre bays.
 for(const [i,d] of [837,845,857,861,873,889,897,909].entries()){
  verge('Visitors',d,-11.45,.96,i%2?-.15:.12,dyes[i%5])
  if(i%2)cheer(d-2.7,-11.6)
 }
 for(const d of [841,865,881,905])verge('Lantern',d,-11.35,1.18)

 // Use the narrow gaps between the spice counters for shopkeepers.
 for(let i=0,d=2574;d<2666;d+=8,i++){
  if(i%3===2)verge('Clay Jars',d,-9.6,.81)
  else verge('Vendor',d,-9.3,1.08,i%2?.28:-.24,dyes[i%5])
 }
 // Opposite the souk the avenue palms are spaced fourteen metres apart.
 for(let i=0,d=2581;d<=2665;d+=14,i++){
  if(i!==3)verge('Visitors',d,9.85,1.04,.13,dyes[(i+2)%5])
  if(i%2)cheer(d+3,9.55)
  else verge('Spectator',d-3,9.7,1.1,.38,dyes[i%5])
  verge('Lantern',d+4.8,9.58,1.12)
 }
 for(const d of [2567,2595,2623,2651,2679]){
  const {p,angle}=point(d)
  place('Cairo Bunting',p.x,p.y-.16,p.z,angle,.86,1.21,1)
 }
 return time=>{
  for(const {fan,y,phase} of fans){
   fan.position.y=y+.21*Math.max(0,Math.sin(time*5+phase))**2
   fan.rotation.z=.075*Math.sin(time*4+phase)
  }
 }
}
