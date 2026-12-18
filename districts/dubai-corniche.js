import {halfWidth,narrowing,point} from '../route.js'
import {formaActor} from '../sole-forma.js'

export default function corniche({scene,place}){
 const dyes=[0xffd5aa,0xffffff,0x93f1ff,0xffacbc,0xcac1ff,0xffe185]
 const updates=[],prototypes=new Map()
 function moving(name,animate){
  const first=prototypes.get(name)
  const actor=first?first.clone():formaActor('dubai',scene,name)
  if(!actor)return
  if(first)scene.add(actor)
  else prototypes.set(name,actor)
  updates.push(t=>animate(actor,t))
 }
 // The promenade narrows at the souk entrance. Keep the low garden beds
 // between the avenue palms and leave the museum side open above eye level.
 function verge(name,d,side,depth,size=1,turn=0,tint,sink=0){
  const {p,angle}=point(d,side*(halfWidth-narrowing(d)+depth))
  place(name,p.x,p.y-.08-sink,p.z,angle-side*Math.PI/2+turn,size,size,size,tint)
 }
 for(let d=1951,i=0;d<2557;d+=14,i++){
  const tint=dyes[i%6]
  if(d<2110){
   if(i%3===0){
    verge('Rio Taxi Bay',d,-1,4.6,1.07,0,undefined,.1)
    verge('Cairo Taxi',d,-1,4.6,1,Math.PI/2)
    verge('Rio Bus Passenger',d+2,-1,2.1,1.1)
   }else{
    verge('Cairo Cafe',d,-1,5.3,1.13,0,tint,.18)
    verge('Cairo Visitors',d-.7,-1,2.1,1.1,.12,tint)
   }
  }else if(d<2380){
   verge(i%3?'Rio Promenade Blossom Tree':'Cairo Date Palm',d,-1,5.7,1.05,i*.7,undefined,.38)
   verge(i%2?'Rio Flower Bed':'Rio Promenade Bench',d,-1,2.4,.95)
   verge(i%2?'Coast Bougainvillea Apricot':'Coast Bougainvillea Rosa',d+4.4,-1,4,.93)
   if(i%2)verge('Rio Bus Passenger',d-3.8,-1,2.3,1.12,-.28,tint)
  }else{
   // A camel paddock and a row of date stalls announce the desert market.
   if(i%3===0){
    verge('Cairo Spice Stall',d,-1,5,1.18,0,tint,.12)
    verge('Cairo Vendor',d+1.6,-1,2.35,1.1)
    verge('Cairo Clay Jars',d-2,-1,2.5)
   }else{
    verge('Cairo Rope Barrier',d,-1,2.1,1.35)
    verge('Cairo Dromedary',d,-1,4.8,1.32,i%2?1.18:-1.24,tint)
    verge('Rio Bus Passenger',d+3,-1,3.8,1.12)
   }
   verge('Cairo Desert Standard',d-4.9,-1,3.2,.92,1.1,tint)
  }
  if(i%3===1)verge('Rio Flower Bed',d,1,1.92,.86)
  else verge('Cairo Visitors',d,1,2.1,1.08,-.14,tint)
  if(i%2===0)verge('Coast Promenade Light',d+4,1,2.36,1.27)
  else verge('Rio Bus Passenger',d+3.6,1,2.2,1.08,.24,dyes[(i+2)%6])
  if(i%3!==0){
   const {p,angle}=point(d-3.6,halfWidth-narrowing(d-3.6)+2)
   moving('Messe Cheering Visitor',(fan,t)=>{
    fan.position.set(p.x,p.y-.08+.24*Math.max(0,Math.sin(t*5+i))**2,p.z)
    fan.rotation.set(0,angle-1.42,.09*Math.sin(t*3+i),'YXZ')
   })
  }
 }
 // Submerge the bases of the Forma jets. Two waves travel through the
 // line of nozzles, leaving the regatta's turning circle clear.
 for(let i=0;i<19;i++){
  const {p,angle}=point(2210+i*6,27+3*Math.sin(i*.35))
  moving('Coast Water Jet',(jet,t)=>{
   const pulse=.5+.5*Math.sin(t*2.7-i*.59)
   const height=2.2+(.6+.4*Math.cos(i*.7+t))*pulse*7.5
   jet.position.set(p.x,-2.05-.56*height,p.z)
   jet.rotation.y=angle
   jet.scale.set(1.35,height,1.35)
  })
 }
 for(let i=0;i<9;i++){
  moving('Cairo Pigeon',(bird,t)=>{
   const a=t*.46+i*.18,r=22+3*(i%3)
   bird.position.set(269+r*Math.sin(a),10+i*.48+2*Math.cos(a*2),378+r*Math.cos(a))
   bird.rotation.set(-.14*Math.sin(a*2),a+Math.PI/2,.27*Math.sin(4*t+i),'YXZ')
   bird.scale.setScalar(1.7)
  })
 }
 return time=>{for(const update of updates)update(time)}
}
