import {point} from '../route.js'
import {formaActor,formaRig} from '../sole-forma.js'

const quarter=Math.PI/2

export default function dubaiAirport({scene,place}){
 const animations=[]
 // The runway has paved shoulders between the 12 m rails and the 17 m edge.
 function shoulder(name,d,x,turn=0,size=1,tint){
  const {p,angle}=point(d,x)
  place(name,p.x,p.y-.04,p.z,angle+turn,size,size,size,tint)
 }
 for(const d of [1520,1527,1645,1653,1661,1798,1807,1816,1855]){
  shoulder('Rio Taxi',d,-15,Math.PI,1.08)
  shoulder('Rio Bus Passenger',d+1.6,-13.18,quarter,1.08)
  shoulder('Dubai Case',d+.44,-13.15,.25,.49)
 }
 for(const d of [1544,1568,1592,1616,1686,1834]){
  for(let i=0;i<5;i++){
   shoulder(i%2?'Cairo Spectator':'Rio Bus Passenger',d+i*1.6,-13.48,quarter+.3*Math.sin(i),1.08,
    [0xffe7ac,0xacefff,0xffb5c3,0xf2eeff,0xb3ffd9][i])
   if(i%2===0)shoulder('Dubai Case',d+i*1.6,-14.5,.4*i,.63)
  }
 }
 for(const d of [1518,1545,1605,1640,1706,1783,1835,1863]){
  for(let i=0;i<3;i++)shoulder('Leipzig Traffic Cone',d+i*2.7,13.66,0,.93)
  shoulder('Port Mast Light',d,16,-quarter,1.45)
  shoulder('Port Mast Light',d+4,-16,quarter,1.25)
 }
 // Side stands are level even where the approach climbs. Their own
 // support columns reach the bay floor beneath the elevated runway.
 for(const [d,span] of [[1576,34],[1680,30],[1810,30]]){
  const {p,angle}=point(d,16+span/2)
  const c=Math.cos(angle),s=Math.sin(angle)
  function stand(name,x,z,yaw=0,size=1,y=0,sy=size,sz=size){
   return place(name,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,angle+yaw,size,sy,sz)
  }
  if(!stand('Sky Lobby Approach Deck',0,0,0,span/20.24,-2,1,span/27.09))continue
  for(const x of [-9,9])stand('Dubai Runway Bent',x,0,0,1,-80.5,1,1.48)
  for(const z of [-12,12])stand('Port Mast Light',12,z,-quarter,1.78)
  if(d===1576){
   stand('Dubai Passenger Jet',2,1,-quarter+.24,3.52)
   for(const z of [-8,-5,7,10])stand('Leipzig Traffic Cone',-14,z)
   stand('Cairo Spectator',-13,1,quarter,1.24)
   continue
  }
  for(let i=0;i<5;i++){
   stand('Dock Banded Freight',9,i*3-6,0,1.1)
   if(i%2===0)stand('Dock Banded Freight',9,i*3-6,0,1.1,2.56)
  }
  for(const z of [-9,8]){
   stand('Rio Bus Passenger',-11,z,-quarter,1.16)
   stand('Dubai Case',-9,z,.2,1.1)
   stand('Leipzig Traffic Cone',-13,z)
  }
  const truck=formaRig('dubai',scene,'Dock Cargo Forklift',{fork:[0,1.48,3.85]})
  if(!truck)continue
  const {root,joints:{fork}}=truck
  formaActor('dubai',fork,'Dock Banded Freight',0,.12)
  root.rotation.y=angle+quarter
  animations.push(time=>{
   const phase=time*.87+d
   const x=-5+6.6*Math.cos(phase)
   root.position.set(p.x+x*c,p.y,p.z-x*s)
   fork.position.y=1.65+1.17*Math.sin(phase)
  })
 }
 // The propeller aircraft banks over the water, clear of the main jet.
 const plane=formaRig('dubai',scene,'Coast Banner Plane',{rotor:[0,0,6.24]})
 if(plane)animations.push(time=>{
  const a=time*.31+1.5
  plane.root.position.set(495+114*Math.sin(a),81+6*Math.cos(a*2),100+114*Math.cos(a))
  plane.root.rotation.set(.1*Math.sin(a*2),a+quarter,.38,'YXZ')
  plane.joints.rotor.rotation.z=time*38
 })
 const update=time=>{for(const animate of animations)animate(time)}
 update(0)
 return update
}
