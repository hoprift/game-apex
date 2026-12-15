import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {point} from '../route.js'
import {frontier} from './mesa-frontier.js'

export const reserve=(x,z)=>(x>515&&x<960&&z< -100)||(x<160&&z> -35)||(x>225&&x<695&&z>145)

// Two sides of the same copper works. The unloading shed faces the railway,
// the headframes and rows of miners' cottages follow the valley below the mine.
export default function mesa({scene,put,heightAt,clear,place=()=>false}){
 const ink=0x342d32,iron=0x514342,tin=0x779294,rust=0xa84426,cream=0xffdb94,amber=0xf49b23
 const copper=0x32867d,glass=0x233640,sides=[-1,1]
 const skips=[frontier({scene,place,clear,heightAt})]
 function frame(x,y,z,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  const draw=(t,u,v,w,b,h,l,kind='box',tilt=0)=>put(t,x+c*u+s*w,y+v,z-s*u+c*w,b,h,l,a,kind,tilt)
  draw.model=(name,u=0,v=0,w=0,sy=1,tint)=>place(name,x+c*u+s*w,y+v,z-s*u+c*w,a,1,sy,1,tint)
  return draw
 }
 // Retaining plinths span the lowest and highest samples on each lot.
 function lot(x,z,w,d,a){
  if(!clear(x,z,Math.hypot(w,d)/2))return
  const c=Math.cos(a),s=Math.sin(a),samples=[]
  for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2])
   samples.push(heightAt(x+u*c+v*s,z-u*s+v*c))
  const low=Math.min(...samples),y=Math.max(...samples)+.17
  if(low< -2||y-low>7)return
  const p=frame(x,y,z,a),h=y-low+1
  p(0x98603f,0,-h/2,0,w,h,d)
  p(0xcc8754,0,.11,0,w+.12,.23,d+.12)
  p.level=y
  return p
 }
 function cottage(x,z,a,i){
  if(Math.hypot(x-72,z-174)<25)return
  const p=lot(x,z,15,14,a)
  if(!p)return
  const h=4.4+i%3*1.35,paint=[0xe99d57,0xffcb82,0xc57844,0xd55937][i%4]
  // The full cottage includes its porch and flue. Keep the alternating rain drums.
  const tint=new T.Color(paint).lerp(new T.Color(0xffffff),.58)
  if(p.model('Mesa Miners Cottage',0,.22,0,h/4.4,tint)){
   if(!(i%2)&&!p.model('Mesa Rain Drum',4.7,.45,4.6))p(rust,4.7,1,4.6,1.22,1.6,1.22,'cylinder')
   return
  }
  p(paint,0,h/2,-1,12,h,9)
  p(i%2?tin:rust,0,h,-1,12.8,.59,9.7)
  p(cream,0,h+.31,3.55,12.4,1.31,.45)
  p(iron,0,1.68,3.61,1.92,3.31,.16)
  p(i%3?copper:rust,0,3.54,4.87,12.9,.26,3.14)
  for(const s of sides){
   p(iron,s*5.82,1.8,5.98,.27,3.53,.27)
   p(glass,s*3.35,2.1,3.6,2.81,1.72,.23)
   p(cream,s*3.35,2.1,3.77,.16,1.86,.13)
   p(glass,6.03*s,2,-1,.16,1.8,3.5)
   if(h>6)p(glass,s*3.35,4.94,3.6,2.7,1.68,.22)
  }
  if(i%2)p(iron,3,h+.98,-2,1.15,2.21,1)
  else p(rust,4.7,1,4.6,1.22,1.6,1.22,'cylinder')
 }
 // Stagger the houses to leave lanes between the blocks at the mine exit.
 for(let row=0;row<3;row++)for(let j=0;j<10;j++){
  const z=-19+j*19+(row%2)*8
  cottage(51+row*23,z,-Math.PI/2,j+row*5)
  cottage(-46-row*21,z+5,Math.PI/2,j+row*3)
 }
 for(let i=0;i<9;i++){
  cottage(433+i*21,243+(i%2)*3,0,i)
  cottage(487+i*20,381,Math.PI,i+3)
  cottage(584+i*20,-347,Math.PI,i+2)
 }
 function headframe(x,z,a){
  const p=lot(x,z,19,17,a)
  if(!p)return
  if(!p.model('Copper Mine Headframe')){
   for(const s of sides)for(const e of sides){
    p(iron,s*4.5,13,e*3,.92,26,1,'box',s*.14)
    for(let j=0;j<4;j++)p(rust,0,3.5+j*6,e*3,11-j, .53,.58,'box',s*.56)
   }
   p(iron,0,26,0,10,1,9)
   p(amber,0,28.6,0,8,4.4,7)
   p(ink,0,29,0,8.1,1.47,7.1)
   p(rust,0,31,0,9,.64,8)
  }
  const group=new T.Group()
  group.position.set(x,0,z);group.rotation.y=a
  const actor=formaActor('mesa',group,'Copper Mine Cage',0,0,0,0,3.83/2.26,3.52/2.97,2.46/1.49)
  const cage=actor??new T.Mesh(new T.BoxGeometry(3.83,3.52,2.46),new T.MeshLambertMaterial({color:copper}))
  if(!actor)group.add(cage)
  scene.add(group)
  const floor=p.level
  const line=new T.Mesh(new T.BoxGeometry(.14,1,.14),new T.MeshLambertMaterial({color:ink}))
  group.add(line)
  skips.push(t=>{
   const y=13+10*Math.sin(t*.57+x)
   cage.position.y=floor+y-(actor?1.76:0)
   line.position.y=floor+(26+y)/2;line.scale.y=26-y
  })
 }
 headframe(357,175,0)
 headframe(72,174,-.61)
 // Cantilevered ore chute over the low approach; the timber route rises
 // on the open side. Neither the pillars nor the hopper touch either lane.
 const {p,angle}=point(1160),load=frame(p.x,p.y,p.z,angle)
 for(const x of [-23,-35]){
  if(load.model('Mesa Ore Silo',x)){
   if(x===-23)load(iron,x,-2,0,9.7,4,9.7,'cylinder')
   continue
  }
  for(const s of sides)load(iron,x+s*3,2,0,.87,21,6)
  load(cream,x,16,0,10,19,10,'cylinder')
  load(rust,x,26.8,0,10.7,3.3,10.7,'cone')
  for(const y of [7,11,21,25])load(copper,x,y,0,10.29,1,10.29,'cylinder')
 }
 if(!load.model('Mesa Unloading Shelter',-9.6)){
  for(const s of sides){
   load(iron,-13,1,5.2*s,1.3,18,1)
   load(amber,-9.6,8.15,5.2*s,15.4,1,1.25)
   load(iron,-13,11.86,5.2*s,1.1,6.9,1)
   load(rust,-7.6,12.14,5.2*s,13,.63,.63,'box',-.52)
   for(let i=0;i<9;i++)load(cream,-16+i*1.65,8.17,5.88*s,.75,.9,.13,'box',.42)
  }
  load(tin,-9.6,8.85,0,15.4,.51,12)
  load(rust,-6,11.2,0,5,4.5,4.58)
  load(cream,-6,10.24,0,5.12,.51,4.74)
 }else{
  for(const s of sides)load(iron,-13,-2,5.2*s,2.05,4,1.91)
 }
 // Both shelters already have a hopper. Only the connecting beam is separate.
 load(iron,-21,15.94,0,31,1.97,4,'box',-.32)
 // Railway loading gantry behind the stop signal, overhead clearance 8 m.
 const rail=point(1270),hoist=frame(rail.p.x,rail.p.y,rail.p.z,rail.angle)
 if(!hoist.model('Mesa Rail Gantry',46)){
  for(const x of [36,56]){
   for(const s of sides)hoist(iron,x,0,s*5,1.3,18,1.3)
   hoist(amber,x,9,0,2,2,13)
  }
  for(const s of sides)hoist(rust,46,10,s*4,24,1,1.6)
  hoist(tin,46,11,0,24,1,13)
  hoist(iron,46,13,0,8,4,8)
  hoist(copper,46,15,0,8.4,.51,8.4)
 }else{
  for(const x of [36,56])for(const s of sides)hoist(iron,x,-1.5,s*5,2,3,2)
 }
 // Frame the breakaway timber screen as an ore yard access.
 for(const d of [2504,2538,2572,2606,2640]){
  const {p,angle}=point(d,-30)
  const yard=lot(p.x,p.z,19,18,angle)
  if(!yard||yard.model('Mesa Ore Bunker',0,.22))continue
  yard(iron,0,2.41,0,16,4.66,13)
  for(let i=-1;i<=1;i++)yard(i?0xc36427:0xd59449,i*4.7,4.78,0,6,6,11,'tree')
  for(const s of sides)yard(amber,0,3.5,6.51*s,16,.47,.12)
 }
 return time=>{for(const move of skips)move(time)}
}
