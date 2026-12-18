import {westernDesert} from './cairo-desert.js'
import {atLanding,riverLife} from './cairo-nile.js'
import {giza} from './cairo-giza.js'
import {cityLife} from './cairo-city.js'
import {formaActor} from '../sole-forma.js'
import {nile,nileDistance,nileX,waterLevel} from '../cairo-terrain.js'
import {length,point} from '../route.js'

// Two long reaches and semicircular turns keep the bow aligned with the current path.
export function cruise(time){
 const radius=34,reach=530,turn=Math.PI*radius,loop=2*(reach+turn)
 let d=(time*6+156)%loop
 const side=d<loop/2?1:-1
 d%=loop/2
 const a=Math.max(0,d-reach)/radius
 const z=side*(Math.min(reach,d)-reach/2+radius*Math.sin(a))
 const x=nileX(z)+side*radius*Math.cos(a)
 const slope=.128*Math.cos(z*.008)-.084*Math.sin(z*.021)
 return {x,z,yaw:Math.atan2(side*(slope*Math.cos(a)-Math.sin(a)),side*Math.cos(a))}
}

export default function cairo(ctx){
 const {scene,place,heightAt,clear}=ctx
 const water=nile(scene),animateGiza=giza(ctx),animateRiver=riverLife(ctx)
 let seed=1947
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function set(name,x,z,yaw=0,s=1,h=s,dy=0,tint){
  if(name==='Date Palm'&&x>300&&x<550&&atLanding(Math.sign(x-nileX(z)),z))return
  place('Cairo '+name,x,heightAt(x,z)+dy,z,yaw,s,h,s,tint)
 }
 // The Sphinx faces the starting straight, with the three tombs behind it.
 for(const [x,z,s] of [[-188,-221,1.68],[-298,-47,1.38],[-105,17,.88]]){
  // Embed the entire base in the sloping western dunes.
  const floor=Math.min(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>heightAt(x+a*49*s,z+b*49*s))))
  place('Cairo Giza Pyramid',x,floor-.55,z,0,s,s,s)
 }
 set('Great Sphinx',-71,-150,.98,1.48,1.48,-.4)
 for(let i=0;i<6;i++)set('Dromedary',23+Math.sin(i)*2,-124-i*5.7,2.95+i*.07,1.25)
 for(const x of [-16,16])set('Obelisk',x,-75,0,1.25)
 for(const [x,z,yaw] of [[722,-234,0],[778,120,2.9],[1030,90,-1.57]])set('Citadel Mosque',x,z,yaw,1.55,1.55,-1)
 set('Tower',625,-60,-1.57,1.65,1.65,-1)
 const lots=[[722,-234,38],[778,120,38],[1030,90,38],[625,-60,18]]
 const free=(x,z,r)=>clear(x,z,r)&&lots.every(([a,b,w])=>(x-a)**2+(z-b)**2>(r+w)**2)
 const animateCity=cityLife(ctx,lots,rand)
 const tints=[0xffe6c6,0xffccb9,0xc0e1e4,0xffffff,0xe9c9ae]
 // Keep a low corniche along the river and a taller skyline farther inland.
 for(let z=-555;z<505;z+=26)for(let x=584;x<1150;x+=26){
  if(rand()<.08||!free(x,z,12))continue
  const tall=x>700&&rand()<.48
  const y=Math.min(...[-8,8].flatMap(a=>[-8,8].map(b=>heightAt(x+a,z+b))))
  const h=tall?.95+rand()**2*2.7:.76+rand()*.78
  place(tall?'Cairo Downtown':'Cairo Terrace',x,y-.35,z,Math.round(rand()*3)*Math.PI/2,1.24,h,1.23,tints[Math.floor(rand()*5)])
  lots.push([x,z,11])
 }
 for(const side of [-1,1])for(let z=-665;z<665;z+=5+rand()*5){
  const edge=nileX(z)+side*(74+4*Math.sin(z*.032))
  const x=edge+side*(9+rand()*20)
  if(free(x,z,3))set('Date Palm',x,z,rand()*6,.75+rand()*.88,1+rand()*.55,-.45)
  // Follow the rendered shoreline, including its shallow coves.
  let bank=edge-side*12
  while(heightAt(bank,z)<waterLevel&&Math.abs(bank-edge)<22)bank+=side*.45
  if(!clear(bank,z,2))continue
  const open=atLanding(side,z)
  const heading=rand()*6,size=1+rand(),height=1+rand()*.5
  if(!open)set('Papyrus',bank,z,heading,size,height,-.35)
  if(rand()<.62){
   const rot=rand()*6
   if(!open)place('Cairo Lotus',bank-side*5,waterLevel+.08,z,rot,1.6,1.2,1.6)
  }
  if(rand()<.13&&!open)set('Nile Heron',bank,z+1.9,-side*1.5,1.55)
 }
 for(let d=0;d<length;d+=6+rand()*8){
  const side=rand()<.5?-1:1
  const {p:{x,z},angle}=point(d,side*(15+rand()*13))
  if((x<0&&z< -77&&z> -222)||nileDistance(x,z)<8||!free(x,z,2))continue
  if(x>520)continue
  if(d<90){
   set(rand()<.72?'Date Palm':'Clay Jars',x,z,angle,.8+rand()*.45)
  }else{
   set('Desert Grass',x,z,angle,1+rand()*1.7)
   if(d>3200&&d<3450&&side===1)set('Dromedary',x-3,z,angle,1.3)
  }
 }
 // Small settlements at the desert approaches, away from the tombs.
 for(const d of [276,302,328,354,380,406,3280,3310,3340,3370,3400,3550,3580,4050,4080,4110,4140,4320,4350,4380]){
  for(const side of [-1,1]){
   const {p,angle}=point(d,side*21)
   if(!free(p.x,p.z,4)||nileDistance(p.x,p.z)<10)continue
   const yaw=angle-side*Math.PI/2
   const name=rand()<.5?'Spice Stall':'Cafe'
   set(name,p.x,p.z,yaw,1.26,1.2,-.18,tints[d%5])
   for(const [prop,along,depth] of [['Date Palm',6,20],['Vendor',-2,17],['Visitors',2,16],['Clay Jars',-5,18],['Dromedary',9,19]]){
    const q=point(d+along,side*depth).p
    set(prop,q.x,q.z,yaw,1.12,1.12,Math.max(0,q.y-.12-heightAt(q.x,q.z)))
   }
  }
 }
 // Fill the courtyards between larger buildings, keeping the grid roads open.
 for(let z=-555;z<505;z+=26)for(let x=584;x<1150;x+=26){
  if(!free(x,z,5))continue
  const a=rand()*6
  set('Date Palm',x-3,z,a,1.15,1.32,-.38)
  set('Palm Planter',x+3,z+2,0,1.25,1.2,-.12)
  if(rand()<.6){
   set('Cafe',x,z-5,0,1.1,1.2,-.12)
   set('Visitors',x+1,z-2,a)
  }
 }
 for(let z=-510;z<490;z+=12){
  const x=nileX(z)+114
  if(!free(x,z,5))continue
  set('Date Palm',x,z,z,1.25,1.4,-.36)
  set('Lantern',x-5,z,0,1.2)
  if(rand()<.46){
   set('Cafe',x+1,z+5,-1.57,1.24,1.2,-.16)
   set('Visitors',x-3,z+5,-1.57)
  }
 }
 const animateDesert=westernDesert(ctx)
 const boat=formaActor('cairo',scene,'Cairo Nile Houseboat')
 return time=>{
  water(time)
  animateRiver(time)
  animateGiza(time)
  animateDesert(time)
  animateCity(time)
  if(!boat)return
  const {x,z,yaw}=cruise(time)
  boat.position.set(x,waterLevel-.8+.07*Math.sin(time*1.6),z)
  boat.rotation.set(.009*Math.cos(time),yaw,.014*Math.sin(time*1.3),'YXZ')
 }
}
