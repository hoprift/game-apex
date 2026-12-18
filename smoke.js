import * as T from 'three'
import {effectPool,surfaceEffect} from '@kern/runtime'
import {roadFinish} from './road-fx.js'
import {roadPoint as point} from './route.js'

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
 const fx=effectPool(pool.length,35)
 let wait=0,landing=0,boost=false
 return (car,dt,reset,scale=1)=>{
  fx.quality(scale)
  if(reset){fx.reset();wait=landing=0;boost=false}
  fx.advance(dt)
  wait-=dt
  const landed=car.landing>landing
  const ignition=car.boost&&!boost
  landing=car.landing||0;boost=!!car.boost
  if(!reset&&dt>0&&!car.air&&(wait<=0||landed||ignition)){
   const finish=roadFinish(car),material=surfaceEffect(finish)
   const loose=finish!=='asphalt'&&car.v>8
   const spin=Math.max(Math.abs(car.slip),car.wheelspin||0)
   if(landed||ignition||loose||spin>.2){
    wait=(loose?.038:.021)*fx.slots.length/fx.limit
    const pairs=landed?fx.count(5,0):ignition?fx.count(3,0):1
    for(const side of [-1,1]){
     const {p,up,right}=point(car.distance-1.6,car.x+side-1.5*Math.sin(car.yaw))
     for(let i=0;i<pairs;i++){
      const jet=ignition&&!landed
      const part=fx.take(jet?.22:material.life,jet?0:material.gravity)
      const spread=side*(finish==='wet'?6:landed?3.5:1.2)*(.6+Math.random()*.6)
      const rise=jet?.4:finish==='wet'?4+Math.random()*2:1.35+Math.random()
      for(const axis of ['x','y','z']){
       part[axis]=p[axis]+up[axis]*.23+right[axis]*side*i*.14
       part['v'+axis]=right[axis]*spread+up[axis]*rise
      }
      part.size=jet?.35:landed?.42:loose?.32:Math.min(.8,spin*.91)
      pool[part.id].material.color.setHex(jet?0x42caff:material.color)
     }
    }
   }
  }
  for(const part of fx.slots){
   const sprite=pool[part.id]
   sprite.visible=part.life>0
   if(!sprite.visible)continue
   sprite.position.set(part.x,part.y,part.z)
   sprite.material.opacity=part.size*part.life/part.duration
   sprite.scale.setScalar(.68+(part.duration-part.life)*4)
  }
 }
}
