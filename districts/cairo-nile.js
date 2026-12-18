import {formaActor} from '../sole-forma.js'
import {nileX,waterLevel} from '../cairo-terrain.js'

// Side, station along the Nile. These coves have room for a berth outside the sailboat channel.
export const landings=[[-1,-315],[-1,-155],[-1,80],[-1,280],[1,-320],[1,-105],[1,40],[1,225]]
export const atLanding=(side,z)=>landings.some(([s,v])=>s===side&&Math.abs(z-v)<10)
const {PI,sin,cos}=Math
function shoreline(heightAt,side,z){
 const center=nileX(z)
 let lo=55,hi=98
 for(let i=0;i<10;i++){
  const mid=(lo+hi)/2
  if(heightAt(center+side*mid,z)<waterLevel)lo=mid
  else hi=mid
 }
 return center+side*hi
}

// Keep the travelling skiffs between the two long reaches of the houseboat.
export function fishingRun(t){
 const a=t*.021,z=219*sin(a),x=nileX(z)+13*cos(a)
 const slope=.128*cos(z*.008)-.084*sin(z*.021)
 return {x,z,yaw:Math.atan2(219*slope*cos(a)-13*sin(a),219*cos(a))}
}

export function riverLife({scene,place,heightAt,clear}){
 let seed=604
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const boats=[]
 function boatAt(x,z,yaw){
  const first=boats[0]?.mesh
  const mesh=first?first.clone():formaActor('cairo',scene,'Cairo Fishing Skiff')
  if(!mesh)return
  if(first)scene.add(mesh)
  if(x==null)mesh.userData.fishingRun=true
  boats.push({mesh,x,z,yaw})
 }
 function ground(name,x,z,yaw,s,sink=0){
  place('Cairo '+name,x,heightAt(x,z)-sink,z,yaw,s,s,s)
 }
 for(const [i,[side,z]] of landings.entries()){
  const edge=shoreline(heightAt,side,z),x=edge-side*1.6,yaw=-side*PI/2
  const deck=waterLevel+1.04
  place('Cairo Fishing Jetty',x,deck-3.92,z,yaw,1,1,1,i%2?0xffdda2:0xcaf5ff)
  // Forma centres the angler on the entire rod. Offset the feet onto the outer corner.
  place('Cairo Nile Angler',x-side*5.95,deck-1.12,z+side*5.23,side>0?0:PI)
  place('Cairo Vendor',x-side*5.6,deck,z-side*1.14,yaw)
  boatAt(x-side*9.8,z-side*.6,i%2?PI:0)
  ground('Clay Jars',edge+side*8,z+3,yaw,1.12,.1)
  ground('Lantern',edge+side*8,z-2.7,yaw,1.13,.14)
  ground('Visitors',edge+side*11,z,yaw,1.08)
  if(i%2===0)ground('Spice Stall',edge+side*15,z+1,yaw,1.08,.24)
  for(const sign of [-1,1]){
   ground('Date Palm',edge+side*11,z+sign*7,i,1.25,.44)
   ground('Nile Heron',edge+side*.8,z+sign*7,yaw+sign*.44,1.35,.1)
  }
 }
 for(let i=0;i<3;i++)boatAt()
 // Layer low water plants, then reed beds, then patches of shade on higher ground.
 for(const side of [-1,1])for(let z=-610;z<610;z+=6+rand()*5){
  if(atLanding(side,z))continue
  const edge=shoreline(heightAt,side,z)
  if(!clear(edge,z,4))continue
  const grove=sin(z*.054+side)+.6*cos(z*.11)
  const yaw=side*PI/2+rand()*.45
  if(grove>-.8){
   // Submerge the root mat even on the steep side of a cove.
   const scale=1.1+rand()*.58
   const x=edge+side*.38
   place('Cairo Reed Bed',x,waterLevel-.53,z,yaw,scale,scale,scale)
   ground('Papyrus',edge+side*3,z+2,rand()*6,.94+rand()*.66,.32)
   for(let j=0;j<3;j++){
    const x=edge-side*(1.9+rand()*4.6),v=z+rand()*6-3
    if(heightAt(x,v)<waterLevel-.1)place('Cairo Lotus',x,waterLevel+.065,v,rand()*6,1.35,1.2,1.35)
   }
  }
  if(grove<-.15)continue
  for(const offset of [7,16,25]){
   const x=edge+side*(offset+rand()*4),v=z+rand()*5-2
   if(!clear(x,v,7))continue
   if(offset===16&&grove>.4)ground('Date Palm',x,v,z,.84+rand()*.52,.42)
   else ground('Nile Fig',x,v,rand()*6,offset===7?.44+rand()*.31:.71+rand()*.57,.39)
  }
 }
 return time=>{
  boats.forEach(({mesh,x,z,yaw},i)=>{
   const phase=time*1.22+i*1.86
   if(x==null)({x,z,yaw}=fishingRun(time+(i-landings.length)*2*PI/(3*.021)))
   else yaw+=.032*sin(.44*phase)
   mesh.position.set(x,waterLevel-.54+.054*sin(phase),z)
   mesh.rotation.set(.019*cos(phase),yaw,.044*sin(phase*.73),'YXZ')
  })
 }
}
