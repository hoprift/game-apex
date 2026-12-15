import * as T from 'three'
import {formaActor,formaRig} from '../sole-forma.js'

function skytrain({scene,place,clear}){
 // Closed waterfront line. Sample at equal distances for constant carriage spacing.
 const curve=new T.CatmullRomCurve3([[-18,-83],[-17,-149],[1,-177],[82,-177],[130,-150],[131,-72],[98,-38],[12,-38],[-17,-53]].map(([x,z])=>new T.Vector3(x,12,z)),true)
 const length=curve.getLength(),n=Math.ceil(length/4)
 for(let i=0;i<n;i++){
  const a=curve.getPointAt(i/n),b=curve.getPointAt((i+1)/n),p=a.clone().lerp(b,.5)
  const yaw=Math.atan2(b.x-a.x,b.z-a.z),l=a.distanceTo(b)+.45
  place('Coast Skytrain Beam',p.x,10.65,p.z,yaw,1,1,l/4)
  if(i%6===0&&clear(p.x,p.z,2))place('Coast Skytrain Pier',p.x,-8.75,p.z,yaw)
 }
 const car=formaActor('coast2',scene,'Coast Skytrain')
 if(!car)return ()=>{}
 const cars=[car]
 for(let i=1;i<5;i++){
  const wagon=car.clone()
  scene.add(wagon)
  cars.push(wagon)
 }
 return t=>cars.forEach((mesh,i)=>{
  const u=T.MathUtils.euclideanModulo(t*20-i*9.5+91,length)/length
  mesh.position.copy(curve.getPointAt(u))
  const v=curve.getTangentAt(u)
  mesh.rotation.y=Math.atan2(v.x,v.z)
 })
}

function flyover(scene){
 const rig=formaRig('coast2',scene,'Coast Banner Plane',{rotor:[0,0,6.24]})
 if(!rig)return ()=>{}
 const {root:plane,joints:{rotor}}=rig
 const banner=formaActor('coast2',plane,'Coast Flight Banner',-.0375,-2.345,-26.76,-Math.PI/2)
 // Keep small text readable at flyover distance. Bend the exported fabric in place.
 const pos=banner?.levels[0].object.geometry.attributes.position
 const base=pos?.clone()
 if(banner)banner.levels[1].distance=185
 if(banner)banner.levels[2].distance=280
 return t=>{
  const phase=T.MathUtils.euclideanModulo(t,23)
  const approach=1-T.MathUtils.smoothstep(phase,7,9.5)
  const climb=T.MathUtils.smoothstep(phase,9.5,13)
  plane.position.set(412,40+2*Math.sin(t)+21*approach+36*climb,-662+24*phase)
  plane.visible=phase<22
  if(!plane.visible)return
  rotor.rotation.z=t*39
  plane.rotation.z=.09*Math.sin(t*1.7)
  if(!pos)return
  for(let i=0;i<pos.count;i++){
   const x=base.getX(i)
   pos.setZ(i,base.getZ(i)+.38*Math.sin(x*.6+t*7)*(9.66-x)/19.32)
  }
  pos.needsUpdate=true
 }
}

export default function transit(ctx){
 const train=skytrain(ctx),fly=flyover(ctx.scene)
 return t=>{train(t);fly(t)}
}
