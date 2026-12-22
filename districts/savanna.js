export {springbok} from './safari-springbok.js'
import {formaActor} from '../sole-forma.js'
import village,{reserve} from './safari-village.js'
export {reserve}
import wildlife from './safari-animals.js'
import flora from './safari-flora.js'
import safariTerrain from './safari-terrain.js'
import {safariTunnel} from './safari-tunnel.js'
import {point} from '../route.js'
import {roadSkin} from '../road-geometry.js'

const sand=0xdfa454,reed=0x908629,wood=0x60372a,cream=0xffdb94
export default function savanna(ctx){
 const {scene,put,place=()=>false}=ctx
 const terrain=safariTerrain(ctx)
 safariTunnel(ctx)
 const settlement=village(ctx)
 // The valley route crosses a shallow backwater. The ridge remains dry.
 // Segment pitch changes across the ford. Align the 24 cm slab with the road surface.
 let ford
 for(let i=0;i<8;i++){
  const {p,q,up}=point(1208+(i+.5)*8.25,7.08)
  ford=formaActor('savanna',scene,'Savanna Shallow Ford',0,0,0,0,1,1,8.4/8.8)
  if(!ford)break
  ford.position.copy(p).addScaledVector(up,-.176)
  ford.quaternion.copy(q)
 }
 if(!ford){
  roadSkin(scene,1208,1274,.23,10,.064,0x538580)
  roadSkin(scene,1214,1268,10,16,.059,0x498581)
  for(let i=0;i<60;i++){
   const d=1213+i*.89
   const {p,angle}=point(d,i%2?10.4:12.3)
   put(i%2?reed:0xb69b28,p.x,p.y+.54,p.z,.47,1.4+i%4*.31,.58,angle,'cone',.27*Math.cos(i))
  }
  for(const x of [1,8.5])roadSkin(scene,1208,1274,x,x+.18,.09,cream)
  for(let i=0;i<34;i++){
   const d=1210+i*1.76,x=1.6+Math.sin(i*7)*2.6+2.55
   const {p,angle}=point(d,x+.74)
   put(0x94cabb,p.x,p.y+.085,p.z,1.48,.01,.13,angle)
  }
 }
 // A reed canopy covers the narrower track. The adjacent herd keeps a clear rail.
 for(let d=2676;d<2732;d+=4){
  const {p,angle}=point(d,-5.5)
  if(place('Savanna Reed Canopy',p.x,p.y-.55,p.z,angle,1,1.08))continue
  put(sand,p.x,p.y+6.6,p.z,9,.43,5.1,angle)
  if(d%8!==4)continue
  for(const x of [-9.74,-1.62]){
   const foot=point(d,x).p
   put(wood,foot.x,foot.y+2.7,foot.z,.28,7.9,.28,angle)
  }
  put(wood,p.x,p.y+6.15,p.z,8.83,.48,.41,angle)
 }
 // Emergent islands interrupt the broad water below the checkpoint plateau.
 const level=-2.05
 for(const [x,z,r] of [[-198,-236,37],[-229,-134,49],[-181,-27,34],[-96,55,26],[-23,102,18]]){
  if(place('Savanna Lake Islet',x,level-1,z,0,r/17.12,1,1.35*r/24.3))continue
  put(0xac7339,x,level-9.4,z,r*2,20,r*1.35,0,'cylinder')
  put(sand,x,level+.89,z,r*1.84,.62,r*1.21,0,'cylinder')
  put(0x92963b,x,level+1.54,z,r*1.62,.75,r*1.09,0,'cylinder')
  for(let i=0;i<5;i++){
   const u=x+Math.sin(i*3)*r*.58,v=z+Math.cos(i*3)*r*.33
   put(wood,u,level+5.57,v,.83,7.88,.81)
   put(i%2?reed:0x5e782e,u,level+9.5,v,12,4,11,i,'tree')
  }
 }
 flora({...ctx,reserve})
 const animals=wildlife(ctx)
 return (time,d)=>{terrain(time,d);animals(time,d);settlement(time,d)}
}

