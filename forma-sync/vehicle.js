import {bodies,wheels} from '../fleet-models.js'

// Keep the approved studio preview intact. The game supplies individual wheel
// carriers, live materials, livery, number plate and interchangeable spoilers.
export function vehicle(asset){
 const {name,parts}=asset
 const slots={'Apex Club Roll Cage':0,'GT Twin Plane Wing':0,'Roadster Bucket Seat':1,'Roadster Sport Steering':0,'Muscle Bonnet Scoop':0}
 if(Object.hasOwn(slots,name)){
  const slot=slots[name]
  return {groups:{base:parts.filter(p=>p.color!==slot),accent:parts.filter(p=>p.color===slot)}}
 }
 const wheel=Object.values(wheels).includes(name)
 if(!wheel&&!Object.values(bodies).includes(name))return
 const groups={base:[]},omit=new Set()
 let mounts
 if(!wheel){
  const tires=parts.filter(p=>p.type==='cylinder'&&p.color==='#242831'&&p.repeat===2&&p.step?.[2]>0)
  const plate=parts.find(p=>p.color==='#ffedc4')
  if(tires.length!==2||!plate||parts[0]?.profile?.length!==22)throw Error('Review vehicle anchors for '+name)
  for(const tire of tires){
   const start=parts.indexOf(tire)
   for(const p of parts.slice(start,start+4)){
    if(p.type!=='cylinder'||p.repeat!==2||p.step[2]!==tire.step[2])throw Error('Review wheel assembly for '+name)
    omit.add(p)
   }
  }
  const [x,y,z]=tires[0].at
  mounts={span:Math.abs(x),radius:y,rear:-z,front:-z-tires[0].step[2],plate:plate.at,profile:parts[0].profile.slice(15)}
  omit.add(plate)
  // Remove fixed preview accessories replaced by independently synced parts.
  // Only the five fixed cockpit pieces, keep the separately authored trim.
  if(name===bodies.roadster)for(const p of parts.slice(30,35))omit.add(p)
  if(name===bodies.muscle)for(const p of parts){
   if(p.at[0]===0&&p.at[1]>.95&&p.at[2]>1)omit.add(p)
  }
  for(const p of parts){
   if(p.type==='extrude'&&p.color==='#151526'&&p.at[1]<.5&&Math.abs(p.at[2])>1.7){
    groups[p.at[2]>0?'frontBumper':'rearBumper']=[p]
    omit.add(p)
   }
  }
  const roof=parts.find(p=>p.type==='extrude'&&p.at[0]===0&&p.at[1]>1.1)
  if(roof)mounts.roof=[roof.at[1]+Math.max(...roof.profile.map(p=>p[1])),-roof.at[2],roof.size[2]]
  const lamp=parts.find(p=>p.color==='#c30e36'&&p.repeat===2)
  if(lamp)mounts.tailLamp=lamp.at
  // These three studio previews include fixed stripes or a fixed wing.
  if([bodies.coupe,bodies.muscle,bodies.rally].includes(name)){
   const fixed=parts.filter(p=>p.color===1&&p.type==='box'&&p.at[1]>.93)
   if(fixed.length!==(name===bodies.coupe?3:1))throw Error('Review livery for '+name)
   for(const p of fixed)omit.add(p)
  }
 }
 for(const p of parts){
  if(omit.has(p))continue
  const key=wheel?(p.color===0||p.color===2?'rim':p.color==='#ff3926'?'brake':'base'):
    (['paint','edge','glass'][p.color]??(p.color==='#fffbc7'?'led':'base'))
  ;(groups[key]??=[]).push(p)
 }
 for(const key of wheel?['brake','rim']:['paint','edge','glass','led'])if(!groups[key])throw Error('Missing '+name+' '+key)
 return {groups,mounts}
}
