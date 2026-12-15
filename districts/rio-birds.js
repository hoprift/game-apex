import * as T from 'three'
import {point,length} from '../route.js'
import {macaw} from './rio-wings.js'

// Small groups follow separate closed paths. The street flocks stay below
// the flag lines, while the mountain birds can cross the full valley.
export function birds({scene}){
 const groups=[]
 for(const [meter,radius,width,height,shift=0] of [
  [106,48,13,9,-9],[354,39,7,9],[605,40,9,10],[792,25,7,10],
  [1015,58,14,24],[1290,55,18,14],[1810,34,8,11],[2205,43,7,9],
  [2730,27,9,11],[2940,43,14,12],[3150,56,17,12],[3430,61,15,12],
  [3660,47,17,11],[3860,36,13,11],[4360,42,7,9],[4710,49,12,10,-10]
 ]){
  const flock=new T.Group()
  flock.name='rio/flock/'+meter;scene.add(flock)
  const path=new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>{
   const a=i*Math.PI/24
   const {p}=point(meter+radius*Math.sin(a),shift+width*Math.cos(a))
   p.y+=height+Math.sin(2*a)*1.3
   return p
  }),true)
  const speed=(10+meter%5)/path.getLength()
  const members=Array.from({length:4},(_,i)=>{
   const bird=macaw((meter+i)%4,true)
   flock.add(bird)
   bird.scale.setScalar(.85+.07*i)
   return bird
  })
  groups.push({members,flock,path,speed,meter})
 }
 const ahead=new T.Vector3(),forward=new T.Vector3()
 return (time,d)=>{
  for(const {members,flock,path,speed,meter} of groups){
   const delta=Math.abs(d-meter)
   flock.visible=delta<490||delta>length-490
   if(!flock.visible)continue
   members.forEach((bird,i)=>{
    const t=time+i*.49+meter*.074
    const u=(t*speed)%1
    path.getPointAt(u,bird.position)
    path.getTangentAt(u,forward)
    path.getTangentAt((u+.014)%1,ahead)
    const bank=T.MathUtils.clamp((ahead.x*forward.z-ahead.z*forward.x)*2.1,-.72,.72)
    bird.position.y+=Math.sin(t*1.73+i)*.57
    bird.position.x+=forward.z*(i-1.5)*1.19
    bird.position.z-=forward.x*(i-1.5)*1.19
    bird.rotation.set(Math.asin(forward.y),Math.atan2(-forward.x,-forward.z),bank,'YXZ')
    bird.userData.update(t)
   })
  }
 }
}

