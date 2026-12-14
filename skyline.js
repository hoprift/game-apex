import * as T from 'three'
import {box} from './car.js'

// Landmarks are built in a level frame, even when the adjoining road slopes.
export function tower(g,style,height,coastal=false,width=13){
 const heading=new T.Vector3(0,0,-1).applyQuaternion(g.quaternion)
 g.rotation.set(0,Math.atan2(-heading.x,-heading.z),0)
 const kind=style%5
 const glass=(coastal?[0x273766,0x542a66,0x1d626b,0x373163,0x214577]:
  [0x385171,0x25677b,0x464066,0x2f4362,0x636377])[kind]
 const edge=coastal?[0xff6ba5,0x56faf2,0xffdb94,0x96aaff,0xff9081][kind]:[0xecc88d,0xc0e2ec,0xffcb70,0xf5ebd7,0xf4af7d][kind]
 const stone=coastal?0xffead8:0xe6d6be
 function block(color,x,y,z,w,h,d){
  const piece=box(g,color,x,y,z,w,h,d)
  piece.userData.neon=coastal&&color===edge
  return piece
 }
 const drum=(r,y,h,color)=>{
  const m=new T.Mesh(new T.CylinderGeometry(r,r,h,16),new T.MeshBasicMaterial({color}))
  m.userData.neon=coastal&&(color===edge||color===stone);m.position.y=y;g.add(m)
 }
 if(kind===1){
  drum(width*.52,(height-85)/2,height+85,glass)
  for(let y=-6;y<height;y+=coastal?3.5:5)drum(width*.56,y,.32,stone)
  drum(width*.58,height,.62,edge);drum(width*.36,height+1.6,3,glass)
  drum(width*.4,height+3.1,.26,edge)
 }else if(kind===2){
  // Three receding terraces.
  for(let k=0;k<3;k++){
   const h=height*(1-.23*k),x=(k-1)*width*.36
   block(k===1?edge:glass,x,(h-70)/2,0,width*.37,h+70,13)
   block(stone,x,h,0,width*.39,.53,13.4)
   for(let y=-3;y<h;y+=3.6)block(k===1?glass:edge,x,y,0,width*.38,.41,13.22)
  }
 }else{
  const deep=kind===4?10:15
  block(glass,0,(height-75)/2,0,width,height+75,deep)
  if(kind===0){
   for(let y=-5;y<height;y+=3.4){
    block(stone,0,y,0,width+.78,.39,deep+.6)
    for(const a of [-1,1])block(edge,a*(width*.5+.35),y+.63,0,.1,.18,deep)
   }
  }else{
   for(let k=-2;k<=2;k++)block(kind===4?edge:stone,0,height*.48,k*deep*.227,width+.32,height+3,.3)
   for(let y=2;y<height;y+=8)block(edge,0,y,0,width+.39,.36,deep+.46)
  }
  block(stone,0,height,0,width+.65,.7,deep+.7)
  block(glass,0,height+1.42,0,width*.65,2.4,deep*.62)
  block(edge,0,height+2.7,0,width*.68,.33,deep*.65)
  if(kind===3){
   block(stone,0,height+5,0,width*.35,5,deep*.4)
   block(edge,0,height+11,0,.44,13,.44)
   block(0xff5244,0,height+17.6,0,.71,.74,.71)
  }
 }
}
