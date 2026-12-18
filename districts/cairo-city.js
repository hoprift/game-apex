import {formaActor} from '../sole-forma.js'
import {point,islandWidth,narrowing,halfWidth,inSector} from '../route.js'
import {nileX,nileDistance,waterLevel} from '../cairo-terrain.js'

const {PI,sin,cos}=Math
const paint=[0xffffff,0xffba85,0x94e5ff,0xffdd85,0xff95a2,0xa7ffd3]
const metroX=675

export function cityLife({scene,place,heightAt,clear},lots,rand){
 const updates=[],prototypes=new Map()
 function moving(name,fn){
  const first=prototypes.get(name)
  const actor=first?first.clone():formaActor('cairo',scene,'Cairo '+name)
  if(!actor)return
  if(first)scene.add(actor)
  else prototypes.set(name,actor)
  updates.push(t=>fn(actor,t))
 }
 // The line follows the gap between two rows of buildings. Only span the raceway.
 for(let z=-756;z<768;z+=24){
  place('Cairo Viaduct',metroX,20,z)
  const foot=heightAt(metroX,z)
  if(clear(metroX,z,3)&&foot<19){
   place('Cairo Metro Pier',metroX,foot-.3,z,0,1,(20.3-foot)/20,1)
   lots.push([metroX,z,2.4])
  }
 }
 for(let train=0;train<4;train++)for(let coach=0;coach<5;coach++){
  moving('Metro',(car,t)=>{
   const z=(t*20+train*384+788-coach*16.5)%1536-768
   car.position.set(metroX,21.69,z)
  })
 }
 // Taxis follow rounded corners on the paved grid, clear of the race barriers.
 const blocks=[[571,-308],[727,-386],[805,-308],[1013,-464],[701,-100],
  [883,-48],[1039,-178],[571,108],[597,238],[753,212],[1039,186],[987,368]]
 const bend=5,straight=52-bend*2,quarter=straight+PI*bend/2
 for(const [i,[x,z]] of blocks.entries())for(let j=0;j<2;j++){
  moving('Taxi',(car,t)=>{
   const d=(t*(6+i%4)+i*29+2*j*quarter)%(4*quarter)
   const side=Math.floor(d/quarter),u=d%quarter
   const turn=Math.max(0,u-straight)/bend
   const a=side*PI/2
   const along=-26+bend+Math.min(straight,u)+bend*sin(turn)
   const across=-26+bend*(1-cos(turn))
   const X=x+26+along*cos(a)-across*sin(a),Z=z+26+along*sin(a)+across*cos(a)
   const yaw=PI/2-a-turn
   const front=heightAt(X+sin(yaw),Z+cos(yaw)),rear=heightAt(X-sin(yaw),Z-cos(yaw))
   car.position.set(X,(front+rear)/2,Z)
   car.rotation.set(Math.atan2(rear-front,2),yaw,0,'YXZ')
  })
 }
 // A stall or cafe sits behind a strip of fans on each side of the barriers.
 // Keep the outside of the Corniche open for views across the water.
 for(const side of [-1,1]){
  for(let d=765;d<2900;d+=8+rand()*2){
   const edge=halfWidth-narrowing(d)+islandWidth(d)
   const {angle}=point(d)
   const yaw=angle-side*PI/2
   function street(name,along,depth,s=1,h=s,rotation=0,tint,sink=0){
    const u=d+along,offset=side*(halfWidth-narrowing(u)+islandWidth(u)+depth)
    const {p,angle:a}=point(u,offset)
    const {x,z}=p
    if(nileDistance(x,z)<4||lots.some(([X,Z,r])=>(X-x)**2+(Z-z)**2<(r+.6)**2))return
    const y=inSector(u)?heightAt(x,z):Math.max(heightAt(x,z),p.y-(depth<7?.08:.41))
    const facing=a-side*PI/2+rotation
    if(name==='Spectator'&&Math.floor(d)%6===0){
     const phase=d*.7
     moving(name,(fan,t)=>{
      const jump=Math.max(0,sin(phase+t*5.4))**2
      fan.position.set(x,y+.24*jump,z)
      fan.rotation.set(0,facing,.08*sin(t*4+phase),'YXZ')
      fan.scale.setScalar(s)
     })
    }else place('Cairo '+name,x,y-sink,z,facing,s,h,s,tint)
   }
   const {x,z}=point(d,side*(edge+6)).p
   if(x<516)continue
   const corniche=x<570,market=z< -110&&x>710
   const tint=paint[Math.floor(rand()*paint.length)]
   const roll=rand()
   if(!corniche&&roll<(market?.54:.22)){
    street('Spice Stall',0,6,1.14,1.16,0,tint,.14)
    street('Vendor',-.9,3.83,1.07)
    street('Clay Jars',2.45,3.55,.8)
   }else if(roll<.68){
    street('Cafe',0,6,1,1.15,0,tint,.13)
    street('Spectator',1.8,3.65,1.05)
   }else if(!market&&!corniche&&roll>.86){
    street('Taxi',0,5,1.12,1.12,side*PI/2,undefined,.08)
   }else street('Palm Planter',0,5.3,1.15,1.32,0,undefined,.15)
   if(rand()<(market?.64:.42))street('Visitors',-.35,1.65,1.06,1.06,rand()*.36-.18,tint)
   if(rand()<.54)street('Spectator',2.3,1.45,1.12,1.12,0,paint[Math.floor(rand()*6)])
   if(rand()<.48)street('Lantern',-3.85,2.5,1.28,1.4)
   if(corniche||rand()>(market?.95:.64))continue
   const p=point(d,side*(edge+12.3)).p
   if(!clear(p.x,p.z,4)||Math.abs(p.x-metroX)<7||
      lots.some(([a,b,r])=>(p.x-a)**2+(p.z-b)**2<(r+4.4)**2))continue
   place('Cairo Carpet Shop',p.x,heightAt(p.x,p.z)-.48,p.z,yaw,1.1,1+rand()*1.04,1.05,tint)
   lots.push([p.x,p.z,4.35])
  }
 }
 // Market islands are raised above the two split lanes.
 for(const center of [1500,2210]){
  for(let i=-5;i<=5;i++){
   const d=center+i*10,{p,angle}=point(d)
   if(!i)place('Cairo Obelisk',p.x,p.y+.21,p.z,angle)
   else if(i%2)place('Cairo Date Palm',p.x,p.y+.18,p.z,angle)
   else place('Cairo Palm Planter',p.x,p.y+.18,p.z,angle,1.4,1.3,1.4)
   for(const side of [-1,1]){
    const facing=angle+side*PI/2
    const goods=i%3===0?[['Cafe',4.8],['Spectator',7.4]]:i%3===1?[['Palm Planter',5],['Visitors',8]]:
     [['Rug',6],['Spice Stall',4.6],['Vendor',6.6],['Visitors',8.4]]
    for(const [name,x] of goods){
     const q=point(d,side*x).p
     place('Cairo '+name,q.x,p.y+(name==='Rug'?.24:.28),q.z,facing,1,1,1,paint[(i+6)%6])
    }
   }
  }
 }
 for(const d of [822,850,878,906,1344,1374,1636,1664,1692,2010,2040,2070,2350,2380,2410,2680,2710,2740]){
  const {p,angle}=point(d)
  if(!islandWidth(d))place('Cairo Bunting',p.x,p.y-.32,p.z,angle,1.08,1.21,1)
 }
 // Flocks circle above the two squares, rising in the turns.
 for(const [x,z,y] of [[818,-156,19],[595,32,12],[251,346,26],[-48,-190,36]]){
  for(let i=0;i<8;i++){
   const r=17+rand()*8,phase=i*.17+rand()*.09
   moving('Pigeon',(bird,t)=>{
    const a=t*.49+phase
    bird.position.set(x+r*sin(a),y+i*.41+sin(a*2)*2,z+r*cos(a))
    bird.rotation.set(-.16*cos(2*a),a+PI/2,.27+.13*sin(t*4+i),'YXZ')
    bird.scale.setScalar(1.7)
   })
  }
 }
 // Sail in the outer channels beyond the houseboat's turning circle.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  moving('Felucca',(boat,t)=>{
   const a=t*.012+i*2*PI/3+side*.85,z=272*sin(a),dx=side*(50+4.5*cos(a))
   const slope=.128*cos(z*.008)-.084*sin(z*.021)
   boat.position.set(nileX(z)+dx,waterLevel-.55+.06*sin(t+i),z)
   boat.rotation.set(0,Math.atan2(slope*272*cos(a)-side*4.5*sin(a),272*cos(a)),.055*sin(t+i),'YXZ')
  })
 }
 return t=>{for(const update of updates)update(t)}
}
