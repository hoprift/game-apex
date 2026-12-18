import {CatmullRomCurve3,Vector3} from 'three'
import {formaActor} from '../sole-forma.js'

const sea=-2.05

export default function waterfrontLife({scene}){
 const animations=[]
 const actor=(name,scale)=>formaActor('dubai',scene,name,0,0,0,0,scale,scale,scale)

 // Arc-length spacing keeps the fleet separated through tight turns.
 function flotilla(points,speed,boats){
  const path=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,sea,z)),true)
  const rate=speed/path.getLength()
  for(const [name,size,phase,draft] of boats){
   const hull=actor(name,size)
   if(!hull)continue
   const direction=new Vector3()
   // The sailer's bow points along local X. Both motor hulls face Z.
   const offset=name==='Coast Day Sailer'?Math.PI/2:0
   animations.push(time=>{
    const u=(phase+time*rate)%1,wave=1.8*time+phase*12
    path.getPointAt(u,hull.position)
    path.getTangentAt(u,direction)
    hull.position.y+=.09*Math.sin(wave)-draft*size
    hull.rotation.set(.025*Math.cos(wave),Math.atan2(direction.x,direction.z)-offset,.035*Math.sin(wave*.8),'YXZ')
   })
  }
 }
 // Stay south of the sail resort and turn before the Dubai Frame.
 flotilla([[37,8],[36,-104],[63,-139],[115,-116],[127,0],[82,45]],7.4,[
  ['Coast Party Yacht',2.45,.28,.4],
  ['Coast Twin Motorboat',2.1,.42,.33],
  ['Coast Twin Motorboat',1.8,.51,.33],
  ['Coast Party Yacht',1.78,.82,.4]
 ])
 // Regatta between the museum island and the airport approach.
 flotilla([[277,308],[335,266],[466,287],[504,355],[421,372],[324,343]],4.8,[
  ['Coast Day Sailer',2.2,.18,.29],
  ['Coast Day Sailer',1.9,.55,.29],
  ['Coast Day Sailer',2.45,.73,.29],
  ['Coast Day Sailer',2,.87,.29]
 ])
 for(const [i,[x,z]] of [[308,308],[361,318],[415,332],[465,338],[484,338]].entries()){
  const buoy=actor('Clara Regatta Buoy',1.32)
  if(!buoy)continue
  buoy.position.set(x,sea-.48,z)
  animations.push(time=>{
   buoy.position.y=sea-.48+.12*Math.sin(time*2+i)
   buoy.rotation.x=.1*Math.cos(time*2+i)
  })
 }

 // Two flights, one skimming the starting quay and one above the elevated deck.
 for(const [x,y,z,phase] of [[64,13,-104,4.5],[413,54,-326,0]]){
  for(let i=0;i<5;i++){
   const gull=actor('Harbour Gull',1.55)
   if(!gull)continue
   const radius=33+4*(i%3)
   animations.push(time=>{
    const a=time*.3-i*.14+phase,pass=time*1.25+i
    gull.position.set(x+radius*Math.sin(a),y+i*.79+1.4*Math.cos(pass),z+radius*Math.cos(a))
    gull.rotation.set(.1*Math.sin(pass),a+Math.PI/2,.32+.1*Math.sin(pass),'YXZ')
   })
  }
 }
 const update=time=>{for(const animate of animations)animate(time)}
 update(0)
 return update
}
