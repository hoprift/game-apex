import * as T from 'three'
import {roadPoint as point,inSector,course} from './route.js'

// Short-lived tyre smoke stays in world space while the car slides away.
export function smoke(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#e7faff');g.addColorStop(1,'#e7faff00')
 c.fillStyle=g;c.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(canvas)
 const pool=Array.from({length:76},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
  sprite.visible=false;scene.add(sprite);return sprite
 })
 let index=0,wait=0
 return (car,dt,reset)=>{
  wait-=dt
  for(const s of pool){
   if(reset)s.visible=false
   if(!s.visible)continue
   s.material.opacity-=dt*.78
   if(s.userData.spray){
    const v=s.userData.spray
    s.position.addScaledVector(v,dt);v.y-=dt*16
    s.material.opacity-=dt*.84
   }else s.position.y+=dt*1.4
   s.scale.addScalar(dt*4)
   if(s.material.opacity<=0)s.visible=false
  }
  const wet=course.zone===9&&inSector(car.distance)&&car.v>8
  const spin=Math.max(Math.abs(car.slip),car.wheelspin||0)
  if(car.air||(!wet&&spin<.2)||wait>0||!dt)return
  wait=.017
  for(const side of [-1,1]){
   const s=pool[index++%pool.length]
   s.visible=true;s.material.opacity=wet?.8:spin*.91
   const {p,up,right}=point(car.distance-1.6,car.x+side-1.5*Math.sin(car.yaw))
   s.userData.spray=wet?right.multiplyScalar(side*6).addScaledVector(up,3+Math.random()*3):null
   s.material.color.setHex(wet?0x9dffff:0xffffff)
   s.position.copy(p).addScaledVector(up,.23);s.scale.setScalar(.88)
  }
 }
}
