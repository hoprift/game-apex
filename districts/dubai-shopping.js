import {Vector3} from 'three'
import {point} from '../route.js'
import {formaActor} from '../sole-forma.js'

export default function shopping({scene,place}){
 const dyes=[0xffd095,0x89e2e7,0xffaa98,0xfff8d2,0xb7bdff]
 const riders=[],fans=[]
 function actor(name,group){
  if(!group.length)return formaActor('dubai',scene,name)
  const copy=group[0].model.clone()
  scene.add(copy)
  return copy
 }
 // The palms on the fork are 28 m apart. Each terrace occupies one
 // gap and rests on its own level plinth above the sloping bank.
 for(let i=0,d=956;d<1220;d+=28,i++){
  for(const s of [-1,1]){
   if(s>0&&i%3===1)continue
   const {p,angle}=point(d,s*13.85)
   const yaw=angle-s*Math.PI/2
   const at=(x,z)=>new Vector3(
    p.x+s*(x*Math.cos(angle)+z*Math.sin(angle)),p.y+.22,
    p.z+s*(z*Math.cos(angle)-x*Math.sin(angle)))
   const base=at(0,0)
   if(!place('Sky Lobby Approach Deck',base.x,base.y-7,base.z,angle,.30,3.5,.70))continue
   function add(name,x,z,k=1,tint){
    const b=at(x,z)
    place(name,b.x,b.y,b.z,yaw,k,k,k,tint)
   }
   const kind=(i+(s>0?1:0))%3
   add('Cairo Rope Barrier',-2.52,3,.92)
   add('Cairo Rope Barrier',-2.52,-3,.92)
   add('Rio Shrub Pot',-1.6,-7.7,.88)
   add('Cairo Visitors',-1.7,-3.3,1,dyes[i%5])
   if(kind===0){
    add('Rio Juice Kiosk',.94,1.4,1.13,dyes[(i+2)%5])
    add('Rio Fruit Crate',.42,4.7)
    add('Cairo Vendor',-.95,2.4)
    add('Rio Bus Passenger',-1.52,.62)
   }else if(kind===1){
    add('Cairo Palm Planter',.65,5.9,.88)
    add('Rio Promenade Bench',.92,-.9)
    add('Cairo Visitors',-1.56,2.3,.94,dyes[(i+3)%5])
   }else{
    add('Rio Ticket Queue',.3,1.6,1.07,dyes[(i+1)%5])
    add('Cairo Lantern',.56,-5.7,1.45)
   }
   const model=actor('Cairo Spectator',fans)
   if(model){
    model.position.copy(at(-1.75,5.46))
    model.rotation.y=yaw+.16*s
    fans.push({model,y:model.position.y,phase:i*2.7+s})
   }
  }
 }

 // Match venues.shop's fourteen local bays and mirrored escalators.
 const span=(1468-1252)/14
 for(let i=0;i<14;i++){
  const {p,q,angle}=point(1252+(i+.5)*span)
  for(const s of [-1,1]){
   const bay=i+(s<0?1:0),yaw=angle-s*Math.PI/2
   function local(x,y,z){
    return new Vector3(s*(x+2.5),y,s*z).applyQuaternion(q).add(p)
   }
   function add(name,x,y,z,k=1,tint){
    const b=local(x,y,z)
    place(name,b.x,b.y,b.z,yaw,k,k,k,tint)
   }
   if(bay%4===2){
    // Stagger the riders along each mirrored flight.
    for(let n=0;n<2;n++){
     const model=actor('Rio Bus Passenger',riders)
     if(!model)continue
     model.rotation.y=angle+(s>0?Math.PI:0)
     riders.push({model,from:local(11.5,.39,5.7),to:local(11.5,6.5,-5.85),offset:i*.137+n*.5})
    }
   }else{
    add('Cairo Visitors',10.36,.04,3.93,.95,dyes[bay%5])
    add('Rio Shrub Pot',10.57,.04,-6.14,.72)
    if(bay%4===0)add('Rio Promenade Bench',10.87,.04,-3.4,.84)
    else add('Rio Bus Passenger',10.55,.04,-3.77,1.03,dyes[(bay+2)%5])
   }
   if(bay%3===0)add('Rio Ticket Queue',11.52,6.5,0,1.07,dyes[(bay+1)%5])
   else add('Cairo Visitors',11.62,6.5,2.3,1.04,dyes[(bay+2)%5])
   add('Rio Shrub Pot',11.83,6.5,-5.74,1.13)
  }
 }
 function update(time){
  for(const {model,y,phase} of fans){
   model.position.y=y+.22*Math.max(0,Math.sin(time*5+phase))**2
   model.rotation.z=.085*Math.sin(time*3+phase)
  }
  for(const {model,from,to,offset} of riders){
   const t=(time*.092+offset)%1
   model.position.lerpVectors(from,to,t)
   model.scale.setScalar(Math.min(1,t*14,(1-t)*14))
  }
 }
 update(0)
 return update
}
