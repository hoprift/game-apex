import * as formaMotion from '../forma-motion/dubai-life.js'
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
   animations.push(time=>{return formaMotion.watercraft(time,{phase,rate,path,hull,direction,draft,size,offset})})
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
  animations.push(time=>{return formaMotion.buoy(time,buoy,sea,i)})
 }

 // Two flights, one skimming the starting quay and one above the elevated deck.
 for(const [x,y,z,phase] of [[64,13,-104,4.5],[413,54,-326,0]]){
  for(let i=0;i<5;i++){
   const gull=actor('Harbour Gull',1.55)
   if(!gull)continue
   const radius=33+4*(i%3)
   animations.push(time=>{return formaMotion.flight(time,{i,phase,gull,x,radius,y,z})})
  }
 }
 const update=time=>{for(const animate of animations)animate(time)}
 update(0)
 return update
}
