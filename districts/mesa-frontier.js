import * as formaMotion from '../forma-motion/mesa-frontier.js'
import {point} from '../route.js'
import {formaRig} from '../sole-forma.js'

const street=[
 [998,-1,'Frontier Bank'],[1022,-1,'Copper Saloon'],[1047,-1,'Sheriff Office'],
 [1002,1,'Post House'],[1027,1,'General Store'],[1051,1,'Sunset Hotel']
]

export function frontier({scene,place,clear,heightAt}){
 const tails=[]
 for(const [d,side,name] of street){
  const {p,angle}=point(d),yaw=angle-side*Math.PI/2
  const at=(name,x,y,z,scale=1)=>place('Mesa '+name,
   p.x+x*Math.cos(yaw)+(z-25)*Math.sin(yaw),p.y+y,
   p.z-x*Math.sin(yaw)+(z-25)*Math.cos(yaw),yaw,scale,scale,scale)
  at(name,0,-4.24,.405)
  at('Barrel',-6.46,.5,5.63)
  at('Barrel',-5.38,.5,5.81,.87)
  at('Hitching Rail',4.8,-.4,9.3)
  if(name==='Copper Saloon'||name==='Sunset Hotel'){
   const horse=formaRig('mesa',scene,'Mesa Chestnut Horse',{
    rearLeft:[-.252,.99,-.545],rearRight:[.252,.99,-.545],
    frontLeft:[-.252,.99,.545],frontRight:[.252,.99,.545],tail:[0,1.231,-.727]
   })
   if(horse){
    for(const [key,joint] of Object.entries(horse.joints))joint.name='Mesa Hitching Horse/'+key
    horse.root.position.set(4.4,-.17,-14.35).applyAxisAngle({x:0,y:1,z:0},yaw).add(p)
    horse.root.rotation.y=yaw-1.42
    horse.root.scale.setScalar(1.16)
    tails.push(horse.joints.tail)
   }
  }
 }
 const tower=point(1065,-26).p
 place('Mesa Prairie Water Tower',tower.x,tower.y-1.65,tower.z,-.5)
 // Break up the long sandstone walls with staggered towers and gaps.
 for(const [start,end] of [[325,585],[1600,1930]]){
  for(const s of [-1,1])for(let i=0,d=start+(s>0?23:0);d<end;i++,d+=45){
   const split=(i+(s>0?1:0))%3===0
   const {angle,p}=point(d,s*(split?50:60)+s*6*Math.sin(i*4))
   if(!clear(p.x,p.z,split?30:40))continue
   const y=Math.min(heightAt(p.x,p.z)-18,point(d).p.y-7)
   place(split?'Mesa Split Rock':'Mesa Painted Escarpment',p.x,y,p.z,
    angle+Math.PI/2+.24*Math.cos(i*5),1,1.05+.31*Math.sin(i*4+s),1)
  }
 }
 for(const [x,z,h] of [[493,-500,.73],[601,-521,.83],[678,-494,1.08],[711,-449,.68],[547,-315,.8]]){
  if(clear(x,z,38))place('Mesa Split Rock',x,heightAt(x,z)-14,z,.77,1.28,h,1.35)
 }
 return t=>formaMotion.animate(t,tails)
}
