import {formaActor} from '../sole-forma.js'
import {trail} from '../cairo-terrain.js'
import {point,length} from '../route.js'

const {sin,cos,PI}=Math
// Stadium-shaped excursion route. The sand tracks in cairoPaving follow these same bounds.
const straight=trail.right-trail.left,half=straight+PI*trail.radius
export function excursion(distance){
 const d=distance%(2*half),side=d<half?1:-1,u=d%half
 const turn=Math.max(0,u-straight)/trail.radius
 return {
  x:(side===1?trail.left:trail.right)+side*(Math.min(straight,u)+trail.radius*sin(turn)),
  z:trail.z-side*trail.radius*cos(turn),
  yaw:PI/2-turn+(side===1?0:PI)
 }
}

export function giza({scene,place,heightAt,clear}){
 let seed=3491
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function set(name,x,z,yaw=0,s=1,sink=0,tint){
  place('Cairo '+name,x,heightAt(x,z)-sink,z,yaw,s,s,s,tint)
 }
 // Two low viewing galleries frame the paws, leaving the central axis open.
 for(const side of [-1,1]){
  const yaw=.98-side*PI/2
  function gallery(name,along,across,s=1,sink=0){
   const x=-71+sin(.98)*along+side*cos(.98)*across
   const z=-150+cos(.98)*along-side*sin(.98)*across
   set(name,x,z,yaw,s,sink)
  }
  for(let i=0;i<10;i++){
   gallery('Rope Barrier',-22+i*6,16.5)
   if(i%3!==1)gallery(i%2?'Visitors':'Spectator',-22+i*6,18.3,1.08)
   if(i%3===0)gallery('Lantern',-22+i*6,20.2,1.14)
  }
  for(let i=0;i<4;i++)gallery('Ruined Wall',-23+i*14,24,.92,.35)
  gallery('Obelisk',31,22,.58,.22)
 }
 // Processional avenue between the northern temple and the limestone quarry.
 for(const z of [-219,-249,-279])set('Lotus Gate',-53,z,0,1.12,.24)
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-209-i*15,x=-53+side*16
   set('Ruined Wall',x,z,side*PI/2,.83+rand()*.28,.48)
   if(i%2===0)set('Date Palm',x+side*4,z+6,i,1.22,.28)
   if(i%2===0||side===1)set(i%2?'Vendor':'Visitors',-53+side*(2.5+rand()*1.8),z+side*2.7,-side*1.1,1.08)
  }
  set('Obelisk',-53+side*10,-300,0,1.13,.25)
 }
 for(const [x,z,count,yaw] of [[-212,-129,5,0],[-183,45,5,PI/2],[-75,-327,9,.12],[-91,78,6,.1],[-95,-206,7,PI/2]]){
  for(let i=0;i<count;i++){
   const a=x+i*14*cos(yaw),b=z-i*14*sin(yaw)
   if(clear(a,b,8))set('Ruined Wall',a,b,yaw+rand()*.18,.75+rand()*.65,.64)
  }
 }
 function camp(x,z,yaw,scale){
  function local(name,u,v,rot=0,s=1,sink=0,tint){
   set(name,x+scale*(u*cos(yaw)+v*sin(yaw)),z+scale*(v*cos(yaw)-u*sin(yaw)),yaw+rot,s*scale,sink,tint)
  }
  local('Desert Pavilion',0,0,0,1,.13)
  local('Rug',0,6,0,1,.01)
  local('Vendor',-2.7,4.6,.5)
  local('Clay Jars',3.3,4.9)
  local('Visitors',0,8.1,PI-.18)
  local('Dromedary',-7,1,.55)
  local('Dromedary',-9,-.6,.39,1.05)
  local('Date Palm',6.7,-2.4,.4,1.07,.31)
  local('Date Palm',8.4,2.1,2,.82,.22)
  local('Lantern',-4.9,5.1)
  local('Lantern',4.9,5.1)
 }
 for(const args of [[-42,-15,1.42,1.12],[-41,14,1.67,1.12],[-33,-69,1.43,1],
  [41,-103,-1.62,1.2],[42,-143,-1.3,1.15],[50,-184,-1.6,1.28],
  [-11,-252,.76,1.1],[12,-289,.74,1.12],[33,-318,.61,1.2],
  [-129,-79,0,1.13],[-93,-79,.3,1.14],[-134,-118,0,1.06]])camp(...args)
 // Souvenir stopping places and people at the race barrier.
 for(let d=-176;d<266;d+=8){
  for(const side of [-1,1]){
   const u=length+d
   if((side<0&&d>15&&d<118)||Math.abs(d+10)<8)continue
   const {p,angle}=point(u,side*15.3)
   const name=rand()<.52?'Visitors':rand()<.55?'Spectator':'Clay Jars'
   place('Cairo '+name,p.x,p.y-.08,p.z,angle-side*PI/2,1,1,1,rand()<.5?0xffcc92:0xffffff)
   if((d+176)%24===0){
    const q=point(u+3,side*18).p
    place('Cairo Lantern',q.x,q.y-.12,q.z,angle)
   }
  }
 }
 for(const [x,z,yaw] of [[-100,-42,0],[-174,-113,.15],[-49,58,1.22],[57,-209,-1.1],[-35,-293,1.9]]){
  for(let i=0;i<5;i++){
   const a=x+5*i*cos(yaw),b=z-5*i*sin(yaw)
   if(clear(a,b,3))set('Dromedary',a,b,yaw+PI/2+.18*rand(),1.1)
  }
 }
 for(let i=0;i<155;i++){
  const x=-205+rand()*266,z=-334+rand()*421
  if(!clear(x,z,4)||Math.abs(Math.hypot(x-Math.max(trail.left,Math.min(x,trail.right)),z-trail.z)-trail.radius)<5)continue
  for(let j=0;j<3;j++)set('Desert Grass',x+rand()*3,z+rand()*3,rand()*6,.66+rand())
 }
 const rovers=[0,1,2].map(()=>formaActor('cairo',scene,'Cairo Desert Rover'))
 const balloons=[[-302,-175,112,1.55],[-125,-359,63,1.22],[88,-270,57,1.1],[-35,-398,96,1.75]].map(([x,z,y,s])=>({
  mesh:formaActor('cairo',scene,'Cairo Sunrise Balloon',x,y,z,0,s,s,s),x,y,z
 }))
 return time=>{
  rovers.forEach((car,i)=>{
   if(!car)return
   const {x,z,yaw}=excursion(time*7+i*2*half/3)
   const rise=heightAt(x+sin(yaw),z+cos(yaw))-heightAt(x-sin(yaw),z-cos(yaw))
   car.position.set(x,heightAt(x,z),z)
   car.rotation.set(-Math.atan2(rise,2),yaw,0,'YXZ')
  })
  balloons.forEach(({mesh,x,y,z},i)=>{
   if(!mesh)return
   mesh.position.set(x+sin(time*.023+i)*31,y+sin(time*.093+i)*5,z+cos(time*.034+i)*22)
   mesh.rotation.set(.022*sin(time*.27+i),time*.045+i,.019*cos(time*.33+i),'YXZ')
  })
 }
}
