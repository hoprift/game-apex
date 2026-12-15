import {point} from '../route.js'

const hotels=['Rose','Lagoon','Mango','Lilac','Pearl','Palm','Coral','Sun']

export default function coastBuildings({place}){
 // Forma centres each asset horizontally and puts its origin on the floor.
 function frame(d){
  const {p,angle}=point(d),c=Math.cos(angle),s=Math.sin(angle)
  return (name,x,y,z,yaw=0)=>place(name,p.x+x*c+z*s,p.y+y,p.z-x*s+z*c,angle+yaw)
 }
 hotels.forEach((name,i)=>{
  const at=frame(1333+23*i)
  at('Coast Ocean '+name,28,-2.97,0,Math.PI)
  if(i===0||i===4)at('Coast Ocean Drive Sign',21,9.24,8.0125)
  for(const s of [-1,1]){
   if(i%3===0)at('Coast Cafe Set',21,.03,s*6)
   else at('Coast Boulevard Planter',21,.03,s*7)
  }
 })
 const at=frame(2730)
 at('Coast Fuel Plaza',-30.05,-2.95,0)
 at('Coast Gas Pylon',-19,.05,22.05)
 for(const z of [-11,0,11])for(const s of [-1,1])
  at('Coast Fuel Pump',-25,.415,z+s*2.35+.12)
}
