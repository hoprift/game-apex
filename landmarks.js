import {formaActor} from './sole-forma.js'
import * as T from 'three'
import {course,stations,point,forked} from './route.js'
import {box} from './car.js'

export function landmarks(props,scene,model){
 const moves=[]
 const dark=0x203248,cream=0xffecd0
 function anchor(distance,parent=props){
  const g=new T.Group(),{p,angle}=point(stations(distance))
  g.position.copy(p)
  g.rotation.y=angle;parent.add(g)
  return g
 }
 function shape(g,geo,tint,x,y,z){
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:tint,flatShading:true}))
  m.position.set(x,y,z);g.add(m);return m
 }
 function rail(d,city){
  const g=anchor(d),train=anchor(d,scene)
  const clearance=forked(stations(d))?10:0
  g.position.y+=clearance;train.position.y+=clearance
  const viaduct=city?'Dock Express Viaduct':'Express Y Viaduct'
  const span=model?.(g,viaduct,-144,city?-.125:-.325)
  if(span){
   for(let x=-108;x<=144;x+=36){
    if(x===0)box(g,dark,0,14,0,36,1.45,6.6)
    else model(g,viaduct,x,city?-.125:-.325)
   }
   for(let x=-144;x<=144;x+=36)if(x)box(g,0x586579,x,-8-clearance/2,0,2.1,17+clearance,4.7)
  }
  else{
   box(g,dark,0,14,0,340,1.45,6.6)
   for(const z of [-3,3])box(g,city?0x1af6ec:0xe89349,0,14.4,z,340,.25,.72)
   for(let x=-144;x<=144;x+=36){
    if(x===0)continue
    box(g,0x586579,x,-1-clearance/2,0,2.1,30+clearance,4.7)
    for(const s of [-1,1])box(g,dark,x+s*4,10,0,1.1,12,4).rotation.z=-s*.85
   }
  }
  const cars=[]
  for(let j=0;j<7;j++){
   const car=new T.Group();train.add(car);cars.push(car)
   if(city&&formaActor(course.id,car,'Docklands Elevated Commuter',0,14.73,0,0,.95,1,1))continue
   if(course.id==='mesa'&&formaActor('mesa',car,j?'Mesa Highline Freight Van':'Mesa Highline Lead Car',0,14.73,0,0,.95,1,1))continue
   box(car,dark,0,15.4,0,17,.95,4.25)
   box(car,city?0xe5e7ee:[0xc6462a,0x31567c,0xe69d31][j%3],0,17.4,0,16.3,3.4,4.1)
   if(city||!j){
    box(car,0x183559,0,17.85,0,16.4,1.65,4.15)
    for(let i=-6;i<=6;i+=2)box(car,city?0xffdb94:0x9de6ff,i,17.9,0,1.45,1.1,4.23)
   }else for(let i=-6;i<=6;i+=3)box(car,dark,i,17.4,0,.18,3.45,4.18)
  }
  moves.push(t=>cars.forEach((car,i)=>{
   const x=((t*25+460-i*17+10)%460)-150
   car.position.x=x;car.visible=Math.abs(x)<164
  }))
 }
 function balloon(d,x,h,tint){
  const parent=anchor(d,scene),g=new T.Group()
  parent.add(g)
  if(!formaActor(course.id,g,'Riviera Balloon',0,-12,0,0,4,4,4)){
   const globe=shape(g,new T.SphereGeometry(7,12,9),tint,0,0,0)
   globe.scale.y=1.2
   shape(g,new T.CylinderGeometry(7.05,7.05,2,12),cream,0,0,0)
   box(g,0x95562c,0,-11,0,2.6,2,2.6)
   for(const a of [-1,1])box(g,dark,a,-9,0,.12,3,.12)
  }
  moves.push(t=>g.position.set(x+14*Math.sin(t*.12),h+3*Math.sin(t*.45+d),0))
 }
 for(const d of course.rails||[])rail(d,course.zone===4)
 if(course.zone===0){
  balloon(148,52,29,0xff4846);balloon(205,96,44,0xffac20)
  balloon(1780,-63,46,0xff527b)
  for(const d of [112,325]){
   const g=anchor(d)
   if(formaActor(course.id,g,'Neon Coast Light Tower',65,-2.5)) {
    scene.add(g)
    continue
   }
   for(let i=0;i<5;i++)shape(g,new T.CylinderGeometry(3-i*.24,3.24-i*.24,5.1,10),i%2?0xe43b35:cream,65,i*5,0)
   shape(g,new T.CylinderGeometry(3.1,3.1,.7,10),dark,65,22.9,0)
   shape(g,new T.CylinderGeometry(1.7,1.7,3,10),0xffde81,65,24.5,0)
   shape(g,new T.ConeGeometry(2.6,2.5,10),0xcb3232,65,27,0)
  }
 }else if(course.zone===1){
  balloon(1025,63,53,0xff573d)
 }else if(course.zone===9){
  balloon(136,35,28,0xff6829)
  balloon(209,-64,43,0xffbd30)
  balloon(1430,56,31,0xc3403b)
  balloon(1500,81,44,0xff8e30)
 }else if(course.zone===2){

  balloon(835,-54,36,0xfc6438);balloon(870,-86,43,0xffb632)

 }
 let t=0
 return dt=>{t+=dt;for(const move of moves)move(t)}
}
