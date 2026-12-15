import * as T from 'three'
import {point} from '../route.js'
import {formaActor} from '../sole-forma.js'

// The lower town wraps from the final bend back to the tram terminus.
// The other two grids climb from the temple approach to the lantern market.
const blocks=[
 [750,974,-84,174,23],[606,826,-362,-196,26],
 [363,598,-224,65,26],[88,302,-359,-253,27],
 [58,267,-76,41,23],[500,718,121,207,24]
]
const temples=[135,328,865,1195,1640,2070]
export function reserve(x,z){
 return blocks.some(([a,b,c,d])=>x>a-12&&x<b+12&&z>c-12&&z<d+12)
   ||(x>95&&x<255&&z< -382&&z> -499)
}

export default function sakura({scene,heightAt,put,clear,place=()=>false}){
 const ink=0x293049,wood=0x763637,clay=0xd74432,cream=0xffe6c6,gold=0xffc448
 const sides=[-1,1]
 const shrines=temples.map(d=>point(d,-33).p)
 function hall(x,z,k,tiers=1){
  const w=tiers>2?21:13+k%3,l=tiers>2?19:12
  const radius=Math.hypot(w*.5+2,l*.5+2)
  if(!clear(x,z,radius)||shrines.some(p=>Math.hypot(p.x-x,p.z-z)<radius+11))return
  // Keep the crossing of the express railway clear of rooftops.
  if(Math.abs(x-573)<12+radius&&z< -290)return
  const levels=sides.flatMap(a=>sides.map(b=>heightAt(x+a*w*.5,z+b*l*.5)))
  const base=Math.max(...levels,heightAt(x,z))+.3,bottom=Math.min(...levels)-2.5
  if(base-bottom>13&&tiers<3)return
  put(0x736569,x,(base+bottom)/2,z,w+1,base-bottom,l+1)
  if(tiers===5&&place('Sakura Five Tier Pagoda',x,base,z))return
  if(tiers===1&&place('Sakura Merchant Hall',x,base,z,0,(w+3.46)/17.46,1,15.46/15.78))return
  for(let i=0;i<tiers;i++){
   const y=base+i*5.2,u=w-i*1.65,v=l-i*1.65
   const tint=[cream,0xe49e71,0xffdca9,0xc57858,0xffede0][k%5]
   put(tiers>2?cream:tint,x,y+2.6,z,u,5.2,v)
   put(wood,x,y+.48,z,u+.2,.94,v+.2)
   for(const s of sides){
    const lit=tiers>1||k%4===0
    const front=lit&&place('Sakura Shrine Window',x,y+1.33,z+s*(v*.5+.08),s>0?0:Math.PI,(u-.92)/13.38,1,.6)
    if(!front)put(ink,x,y+2.55,z+s*v*.5,u-.92,1.98,.2)
    if(!place('Sakura Lattice Screen',x+s*(u*.5+.06),y+1.56,z,s*Math.PI/2,(v-.92)/3.6,1.98/1.38,1))
     put(ink,x+s*u*.5,y+2.55,z,.2,1.98,v-.92)
    if(!front&&lit)for(let j=-2;j<=2;j++){
     put(j?gold:clay,x+j*u*.179,y+2.55,z+s*(v*.5+.11),u*.14,1.62,.12)
    }
   }
   if(place('Sakura Pagoda Eaves',x,y+4.42,z,0,(u+3.46)/25.52,3.05/4.09,(v+3.46)/22.56))continue
   const roof=[ink,0x354858,0x3f3345][k%3]
   put(wood,x,y+4.78,z,u+2,.45,v+2)
   put(roof,x,y+6.21,z,u+3.46,2.52,v+3.46,0,'roof')
   if(i===tiers-1)put(roof,x,y+7.13,z,u*.61,.62,1.1)
  }
 }
 for(const [a,b,c,d,pitch] of blocks){
  for(let x=a,i=0;x<b;x+=pitch,i++)for(let z=c,j=0;z<d;z+=pitch,j++){
   if(i%6===3||j%7===4)continue
   const k=i*7+j*3
   hall(x+3*(j%2),z+2*(i%2),k,k%5===1||k%7===0?2:1)
  }
 }
 hall(168,-466,5,5)
 hall(134,-470,7,2)
 hall(202,-470,7,2)

 // Spring-fed basins under the wooden road. Their end walls step down
 // with the grade. The far bank has open garden pavilions.
 const koi=[],fish=new T.Object3D()
 fish.scale.set(.19,.12,.58)
 // Clone the LOD hierarchy so the whole school shares geometry and materials.
 const first=formaActor('sakura',scene,'Sakura Pond Koi')
 const school=first?null:new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial(),18)
 if(school)scene.add(school)
 for(let i=0;i<9;i++){
  const d=928+i*14,{p,angle}=point(d,-7)
  const y=p.y+.17
  const bed=(color,x,h,z,w,t,l,kind)=>put(color,p.x+x*Math.cos(angle)+z*Math.sin(angle),y+h,p.z-x*Math.sin(angle)+z*Math.cos(angle),w,t,l,angle,kind)
  const pond=(name,x,h,z,sx=1,sy=1,sz=1)=>place(name,p.x+x*Math.cos(angle)+z*Math.sin(angle),y+h,p.z-x*Math.sin(angle)+z*Math.cos(angle),angle,sx,sy,sz)
  // The complete basin includes both rock groups and lilies. Water is at local y=1.297.
  const basin=pond('Sakura Spring Basin',-.4,-1.297,0)
  if(!basin){
   bed(0x368c8e,-.4,-.92,0,13,1.84,15)
   bed(0x697565,-.4,-.39,7,13,1.53,.61)
   bed(0x777368,-6.8,-1.1,0,.93,2.68,15.2)
  }
  for(const s of sides){
   if(!basin&&!pond('Sakura Pond Rock',4.7,-.55,4*s,.86))bed(0x697565,4.7,.07,4*s,1.72,1.25,2.64,'tree')
   if(!basin&&!pond('Sakura Water Lily',3.8,0,3*s,1.8,1.8,1.8)){
    bed(0x539d59,3.8,.11,3*s,1.19,.13,1.19,'cylinder')
    bed(0xff9ec2,3.8,.31,3*s,.49,.42,.49,'tree')
   }
   const actor=koi.length?first?.clone():first
   if(actor&&actor!==first)scene.add(actor)
   if(school)school.setColorAt(koi.length,new T.Color([clay,cream,gold][(i+1+s)%3]))
   koi.push({p,phase:i*2+s,actor})
  }
  if(i%3===1){
   const tea=point(d,24)
   const h=Math.max(tea.p.y,heightAt(tea.p.x,tea.p.z))+.94
   const local=(color,x,y,z,w,t,l,kind)=>put(color,tea.p.x+x*Math.cos(angle)+z*Math.sin(angle),h+y,tea.p.z-x*Math.sin(angle)+z*Math.cos(angle),w,t,l,angle,kind)
   local(wood,0,-2.5,0,9,5,12)
   const {x,z}=tea.p
   const pavilion=place('Sakura Tea Pavilion',x,h,z,angle,11/4.85,2,15/5.42)
   if(!pavilion){
    for(const s of sides)for(const a of sides)local(clay,s*3.2,2.52,a*4.44,.47,5.2,.47)
    local(ink,0,6.1,0,11,2.66,15,'roof')
   }
   if(!place('Sakura Pavilion Lantern',x,h+2.49,z,angle))local(gold,0,3.66,0,1.48,2.34,1.48,'tree')
   // The pavilion's floorboards sit above the terrain plinth.
   const floor=pavilion ? .735 : 0
   if(!place('Sakura Tea Bench',x,h+floor,z,angle+Math.PI/2,2.5,2.5,2.5))local(wood,0,floor+.71,0,2.15,1.42,5)
  }
 }
 return time=>{
  for(const [index,{p,phase,actor}] of koi.entries()){
   const a=time*.91+phase
   fish.position.set(p.x+1.94*Math.sin(a),p.y+.24,p.z+2.75*Math.cos(a))
   fish.rotation.y=Math.atan2(1.94*Math.cos(a),-2.75*Math.sin(a))
   if(actor){
    actor.position.copy(fish.position)
    actor.position.y-=.14
    actor.rotation.y=fish.rotation.y
    continue
   }
   fish.updateMatrix()
   school.setMatrixAt(index,fish.matrix)
  }
  if(school)school.instanceMatrix.needsUpdate=true
 }
}
