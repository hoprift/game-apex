import {CatmullRomCurve3,Vector3} from 'three'
import {extraWidth,halfWidth,narrowing,point} from '../route.js'
import {formaActor} from '../sole-forma.js'

const dyes=[0xffe6a3,0xffb4a1,0xa7fbff,0xffffff,0xc0adff,0xaffaba]

// The promenade follows the road mesh, including the express lane flare.
function shoulder(d,side,depth){
 const edge=halfWidth-narrowing(d)+(side>0?extraWidth(d):0)
 const pose=point(d,side*(edge+depth))
 pose.p.y-=.075
 return pose
}

export default function quay({scene,place}){
 const moves=[]
 function prop(name,d,side,depth,s=1,yaw=0,tint,sink=0){
  const {p,angle}=shoulder(d,side,depth)
  place(name,p.x,p.y-sink,p.z,angle-side*Math.PI/2+yaw,s,s,s,tint)
 }
 function fan(d,side){
  const {p,angle}=shoulder(d,side,2.52)
  const actor=formaActor('dubai',scene,'Cairo Spectator',p.x,p.y,p.z,angle-side*1.28)
  if(actor)moves.push(t=>{
   actor.position.y=p.y+.25*Math.max(0,Math.sin(t*5.5+d))**2
   actor.rotation.z=.1*Math.sin(t*3.1+d)
  })
 }
 // The last bend opens onto a row of market stalls and coffee terraces.
 // Centre the displays between the existing avenue palms.
 for(let d=2693,i=0;d<2967;d+=14,i++){
  const tint=dyes[i%6]
  if(i<3||i%4===2){
   prop('Sole Produce Cart',d,-1,3.8,1.05,.08,tint,.06)
   prop('Cairo Vendor',d-1,-1,2.1,1.02,-.26)
   prop('Cairo Clay Jars',d+3.4,-1,3.4,.95)
  }else if(i%4===1){
   // The tower at 2826 m projects farther onto the pavement.
   const stall=d===2819?d-3.2:d
   prop('Rio Juice Kiosk',stall,-1,4,1.15,.04,tint)
   prop('Cairo Vendor',stall+1,-1,1.98,1,.42)
  }else{
   prop('Coast Cafe Set',d===2959?d+3.1:d,-1,4.2,1.02,0,tint)
   prop('Cairo Visitors',d-3.8,-1,2.4,.98,.17)
  }
  if(i%3===0)prop('Cairo Lantern',d===2819?d+1:d-4,-1,3.2,1.1)
  if(i%3===1)fan(d-3.7,-1)
  if(i%2===0)prop('Cairo Visitors',d,1,2.6,1.06,.22,dyes[(i+1)%6])
  else prop('Cairo Spectator',d+2,1,2.42,1.13,.37,tint)
  if(i%4===0)fan(d-3.1,1)
  else prop('Cairo Lantern',d-3.4,1,2.98,1.05)
 }
 // Across from the grandstands leave the water visible between parasols.
 for(let d=19,i=0;d<120;d+=14,i++){
  if(i%2===0)prop('Coast Cafe Set',d,1,2.6,.84,0,dyes[i%6])
  else prop('Cairo Visitors',d,1,2.4,1.07,.15,dyes[i%6])
  prop('Cairo Lantern',d-4,1,2.62,1.16)
  if(i%3===0)fan(d+3.6,1)
  else prop('Cairo Spectator',d+3.6,1,2.38,1.1,.42)
 }
 prop('Cairo Cafe',15,-1,4.8,1.28)
 prop('Cairo Palm Planter',22,-1,3.8,1.05)
 prop('Rio Juice Kiosk',30,-1,4.1,1.3)
 prop('Cairo Visitors',29,-1,1.78)

 // Above the delivery lane, colourful facades turn with the express road.
 for(let d=130,i=0;d<300;d+=10,i++){
  const tint=dyes[(i*5)%6]
  if(i%3===0)prop('Cairo Carpet Shop',d,-1,9.3,1.04,0,tint,.52)
  else{
   prop(i%3===1?'Cairo Cafe':'Cairo Spice Stall',d,-1,8.35,1.13,0,tint,.32)
   prop('Cairo Vendor',d+3.7,-1,7.3,1.1,-.28)
  }
  if(i%2===0)prop('Cairo Visitors',d,1,2.65,1.1,.09,tint)
  else prop('Cairo Lantern',d,1,2.75,1.28)
  if(i%4===1)fan(d-3,1)
 }
 for(let d=313;d<390;d+=14){
  prop('Cairo Visitors',d,-1,2.7,1,.26)
  prop('Cairo Lantern',d+3.6,-1,2.94,1.17)
  prop('Cairo Spectator',d,1,2.62,1.1,.21)
 }
 // Two couriers circulate on a closed loop between the barriers and shops.
 const points=[]
 for(const side of [1,-1]){
  for(let i=0;i<=30;i++)points.push(shoulder(side>0?130+i*4:250-i*4,-1,4.17-side*1.23).p)
  for(let a=1;a<6;a++){
   const theta=a*Math.PI/6
   points.push(shoulder((side>0?250:130)+side*2.8*Math.sin(theta),-1,4.17-side*1.23*Math.cos(theta)).p)
  }
 }
 const path=new CatmullRomCurve3(points,true),direction=new Vector3()
 const rate=6/path.getLength()
 for(const phase of [.14,.64]){
  const rider=formaActor('dubai',scene,'Sole Scooter Courier',0,0,0,0,.76,.76,.76)
  if(rider)moves.push(t=>{
   const u=(phase+t*rate)%1
   path.getPointAt(u,rider.position)
   path.getTangentAt(u,direction)
   rider.rotation.set(-Math.asin(direction.y),Math.atan2(direction.x,direction.z),0,'YXZ')
  })
 }
 return t=>{for(const move of moves)move(t)}
}
