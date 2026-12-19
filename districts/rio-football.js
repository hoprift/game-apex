import * as formaMotion from '../forma-motion/rio-football.js'
import * as T from 'three'
import {formaActor} from '../sole-forma.js'

// A five-a-side court in a cut terrace. Local +Z faces the street.
export function football(useForma=false){
 const group=new T.Group(),white=0xfffaea,yellow=0xffd124,blue=0x155fc0
 const pieces=[],tmp=new T.Object3D()
 function part(tint,x,y,z,w,h,d,yaw=0,swing=0){
  tmp.position.set(x,y,z);tmp.rotation.set(swing,yaw,0,'YXZ')
  tmp.scale.set(w,h,d);tmp.updateMatrix()
  pieces.push([tmp.matrix.clone(),tint])
 }
 const actor=(...args)=>useForma&&formaActor('rio',group,...args)
 const court=actor('Rio Futsal Court',0,-.565)
 if(court)part(0x9d6754,0,-1.96,0,20,2.78,12)
 else part(0x9d6754,0,-1.7,0,20,3.3,12)
 if(!court){
  part(0x279c90,0,-.045,0,20,.09,12)
  for(const s of [-1,1]){
   part(white,8.5*s,.012,0,.09,.02,10)
   part(white,0,.012,5*s,17,.02,.09)
   part(white,6*s,.012,0,.09,.02,5)
   for(const t of [-1,1]){
    part(white,s*7.25,.012,2.5*t,2.5,.02,.09)
   }
  }
  part(white,0,.012,0,.09,.02,10)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   part(white,1.6*Math.sin(a),.012,1.6*Math.cos(a),.44,.02,.09,a)
  }
 }
 for(const s of [-1,1]){
  part(blue,9.92*s,.35,0,.16,.7,12)
  if(actor('Rio Futsal Goal',s*9.1,0,0,-s*Math.PI/2))continue
  part(white,s*8.6,1.8,0,.12,.12,3.1)
  for(const t of [-1,1]){
   part(white,s*8.6,.9,1.5*t,.12,1.8,.12)
   part(white,s*9.1,1.8,1.5*t,1,.08,.08)
  }
  for(let i=0;i<11;i++)part(white,s*9.6,.9,-1.5+.3*i,.025,1.8,.025)
  for(let i=1;i<=6;i++)part(white,s*9.6,.3*i,0,.025,.025,3)
 }
 if(!actor('Rio Futsal Boundary Wall',0,0,-5.84)){
  part(blue,0,.64,-5.9,20,1.28,.2)
  for(let i=0;i<18;i++)part(i%2?yellow:0x50c888,i-8.5,.64,-5.76,.94,.35+.72*Math.abs(Math.sin(i*.65)),.1)
 }
 const material=new T.MeshLambertMaterial({flatShading:true}),box=new T.BoxGeometry()
 const field=new T.InstancedMesh(box,material,pieces.length)
 pieces.forEach(([m,tint],i)=>{field.setMatrixAt(i,m);field.setColorAt(i,new T.Color(tint))})
 group.add(field)
 const kids=new T.InstancedMesh(box,material,48)
 kids.boundingSphere=new T.Sphere(new T.Vector3(),10)
 group.add(kids)
 let ball=new T.Group()
 if(!useForma||!formaActor('rio',ball,'Rio Match Ball',0,-.165)){
  ball=new T.Mesh(new T.IcosahedronGeometry(.16,1),new T.MeshLambertMaterial({color:white,flatShading:true}))
  const marker=new T.Mesh(new T.BoxGeometry(.265,.265,.265),new T.MeshLambertMaterial({color:0x143348}))
  ball.add(marker)
 }
 group.add(ball)
 const homes=[[-5,-2.1],[4,2.5],[5,-2.6],[-4,2.1]]
 function feet(i,t){return formaMotion.feet(i,t,homes)}
 const skin=[0x9a5437,0xcf8655,0x743c30,0xf5b37a]
 let initialized=false
 function update(t){return formaMotion.pass(t,{feet,ball,tmp,kids,T,blue,yellow,white,skin},{get initialized(){return initialized},set initialized(v){initialized=v}})}
 group.userData.update=update
 update(0)
 return group
}

