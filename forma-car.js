import {batchParts} from './body.js'
import {finishMaterial} from './finishes.js'
import * as T from 'three'
import {formaAssets} from './forma-assets.js'
import {bodies,wheels as designs} from './fleet-models.js'

// Instances share immutable buffers, never the driver's paint or brake materials.
const buffers=new WeakMap()
function piece(parent,name,asset,material){
 const lod=new T.LOD()
 lod.name=name
 if(asset.offset)lod.position.fromArray(asset.offset)
 asset.lods.forEach((level,i)=>{
  let geo=buffers.get(level)
  if(!geo){
   geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(level.position,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(level.color,3))
   geo.setIndex(ArrayBuffer.isView(level.index)?new T.BufferAttribute(level.index,1):level.index)
   geo.computeVertexNormals()
   geo.computeBoundingSphere()
   buffers.set(level,geo)
  }
  lod.addLevel(new T.Mesh(geo,material),[0,32,90][i],.08)
 })
 parent.add(lod)
 return lod
}
function assembly(parent,name,asset,materials){
 piece(parent,name,asset,materials.base)
 for(const [key,part] of Object.entries(asset.joints??{}))piece(parent,name+'/'+key,part,materials[key])
}

// Sweep a bevelled lip in the wheel plane (YZ). Its inner shoulder
// overlaps the body side and both ends meet the lower sill.
function wheelArch(width,radius){
 const vertices=[]
 const foot=radius*.55-.08
 const section=[[.16,.036],[.164,.067],[.14,.093],[.05,.116],[-.016,.103],[-.016,.036]]
 const quad=(a,b,c,d)=>vertices.push(...a,...b,...c,...a,...c,...d)
 let previous
 for(let i=-1;i<=13;i++){
  const angle=Math.PI*T.MathUtils.clamp(i,0,12)/12
  const row=section.map(([x,lip])=>[
   width+x,i<0||i>12?foot:radius+(radius+lip)*Math.sin(angle),
   (radius+lip)*Math.cos(angle)
  ])
  if(previous)for(let k=0;k<row.length;k++){
   const j=(k+1)%row.length
   quad(previous[k],previous[j],row[j],row[k])
  }
  if(i===-1||i===13)for(let k=1;k<row.length-1;k++){
   const [a,b]=i===-1?[k+1,k]:[k,k+1]
   vertices.push(...row[0],...row[a],...row[b])
  }
  previous=row
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.computeVertexNormals()
 return geometry
}

// Usable straight run between windscreen and nose bevel, in Forma metres.
// The van and overlander have raised panels above the painted shell.
const hoodRuns={
 coupe:[1.44,1.81],muscle:[1.54,1.95],rally:[1.27,1.55],roadster:[1.31,1.615],
 pickup:[1.44,1.81],hyper:[1.6,2.045],safari:[1.38,1.97],surf:[2.06,2.194]
}
function fitIntakes(type,body,name,vents){
 const [back,front]=hoodRuns[type]
 const panels=['paint','edge'].map(slot=>body.getObjectByName(name+'/'+slot).levels[0].object)
 body.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
 function surface(z){
  // Start below the van's overhanging sun visor.
  ray.ray.origin.set(0,type==='surf'?1.5:3,-z)
  return ray.intersectObjects(panels,false)[0].point.y
 }
 const start=surface(back),rise=surface(front)-start,run=front-back
 const depth=Math.hypot(run,rise)/.636 // full length of the two mounting rails
 for(const vent of vents){
  vent.position.set(0,start+rise/2-.003,-(back+front)/2)
  vent.rotation.set(Math.atan2(rise,run),Math.PI,0)
  vent.scale.set(1,Math.max(.5,Math.sqrt(depth)),depth)
 }
}

export function formaCar(type,color,player,box,halo,glow){
 const fleet=formaAssets('fleet'),name=bodies[type],asset=fleet?.[name]
 if(!asset?.mounts||!['paint','edge','glass','led'].every(k=>asset.joints?.[k])||
    !Object.values(designs).every(n=>fleet[n]?.joints?.rim&&fleet[n].joints.brake))return
 const {span,radius,rear,front,plate}=asset.mounts
 const profile=asset.mounts.profile.slice().reverse()
 const surf=type==='surf',high=surf||type==='safari'||type==='rally'
 const phong=color=>new T.MeshPhongMaterial({color,flatShading:true,side:T.DoubleSide})
 const paint=phong(color),edge=phong(color),glass=phong(0x161f34),rim=phong(0xc2d7ee),brake=phong(0xff3926)
 const trim=phong(0x151526),base=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const led=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfffbc7})
 const m=new T.Group(),body=new T.Group(),suspension=new T.Group(),flames=new T.Group()
 const spoiler=new T.Group(),fins=new T.Group(),lip=new T.Group(),kit=new T.Group(),wide=new T.Group()
 m.add(body,suspension,flames,spoiler,lip,kit,wide)
 body.rotation.y=Math.PI
 assembly(body,name,asset,{base,paint,edge,glass,led,frontBumper:trim,rearBumper:trim})
 const wheels=[]
 for(const s of [-1,1])for(const z of [front,rear]){
  const carrier=new T.Group(),wheel=new T.Group()
  carrier.position.set(s*span,radius,z)
  carrier.rotation.y=s*Math.PI/2
  suspension.add(carrier)
  const caliper=new T.Group()
  carrier.add(wheel,caliper)
  wheel.scale.set(radius/.38,radius/.38,1)
  caliper.scale.copy(wheel.scale)
  let current
  const insert=new T.Group()
  const face={select(style,size){
   const factor=size==='large'?1.15:size==='small'?.86:1
   insert.scale.set(factor,factor,1)
   if(current===style)return
   current=style
   wheel.clear()
   const n=designs[style]
   caliper.clear()
   piece(wheel,n,fleet[n],base)
   insert.clear();wheel.add(insert)
   piece(insert,n+'/rim',fleet[n].joints.rim,rim)
   piece(caliper,n+'/brake',fleet[n].joints.brake,brake)
  }}
  wheels.push({carrier,wheel,s,z,face})
  if(s===1&&z<0)m.userData.frontWheel=wheel
 }
 const tail=profile[1][1],hood=profile[4][1],end=-profile[0][0],nose=profile[6][0]
 const {roof,tailLamp}=asset.mounts
 // The pickup's tailgate rises above the bed floor.
 const baseWing=high&&roof?roof[0]:type==='pickup'?tail+.211:tail
 const wingZ=high&&roof?roof[1]-.12:end-.23
 const width=span+.094,flare=wheelArch(width,radius)
 spoiler.name='wing'
 spoiler.position.set(0,baseWing,wingZ)
 spoiler.add(fins)
 box(spoiler,edge,0,.26,0,2*width,.077,.32)
 box(fins,trim,0,.394,-.08,2*width,.055,.19)
 box(lip,edge,0,.047,end-.25,width*1.82,.095,.21)
 lip.position.set(0,baseWing,wingZ-(end-.25))
 const splitter=box(kit,edge,0,radius*.38,-nose-.095,width*2.1,.066,.26)
 const skirt=box(kit,trim,0,radius*.43,end+.04,width*1.8,.12,.21)
 for(const s of [-1,1]){
  box(spoiler,trim,s*.65,.108,0,.065,.345,.16)
  if(tailLamp){
   const [x,y,z]=tailLamp
   box(m,0xff3748,s*Math.abs(x),y,-z+.046,.44,.052,.016)
   if(player)halo(m,0xff0529,s*Math.abs(x),y,-z+.07,.66,.42,.55)
  }
  box(fins,edge,s*width,.31,0,.06,.25,.45)
  box(wide,edge,s*(width+.053),radius*.55,(front+rear)/2,.18,.16,rear-front-radius*2-.094)
  for(const z of [front,rear]){
   const arch=new T.Mesh(flare,edge)
   arch.name='wheel arch'
   arch.scale.x=s
   arch.position.z=z
   wide.add(arch)
  }
  if(player){
   const pipe=box(m,trim,s*.72,radius*.64,end+.105,.264,.14,.23)
   const jet=new T.Group()
   jet.position.copy(pipe.position);jet.position.z+=.11
   for(const [c,r,h] of [[0x168cff,.098,.9],[0x9fffff,.07,.53],[0xffffff,.046,.33]]){
    const flame=new T.Mesh(new T.ConeGeometry(r,h,10),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.82,blending:T.AdditiveBlending,depthWrite:false}))
    flame.rotation.x=Math.PI/2;flame.position.z=h*.5;jet.add(flame)
   }
   halo(jet,0x24cfff,0,0,.24,.64,.59)
   flames.add(jet)
  }
 }
 const glowMat=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending})
 const neon=new T.Mesh(new T.PlaneGeometry(5.2,7.4),glowMat)
 neon.rotation.x=-Math.PI/2;neon.position.y=.04;neon.renderOrder=2;suspension.add(neon)
 let letter
 if(player){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  let last
  letter=text=>{
   if(last===text)return
   last=text
   ctx.fillStyle='#efe5f2';ctx.fillRect(0,0,256,96)
   ctx.fillStyle='#18112a';ctx.font='italic 900 78px Arial';ctx.textAlign='center';ctx.fillText(text,128,76,237)
   map.needsUpdate=true
  }
  box(m,new T.MeshBasicMaterial({map}),0,plate[1],-plate[2]+.072,.61,.215,.035)
 }
 const patterns={twin:new T.Group(),club:new T.Group(),sprint:new T.Group()}
 m.add(...Object.values(patterns))
 const accent=new T.MeshBasicMaterial()
 function band(group,x,w){
  if(roof)box(group,accent,x,roof[0]+.006,roof[1]-roof[2]/2,w,.01,roof[2]-.04)
  // Follow the approved side profile through the nose and tail bevels.
  for(const i of [1,2,4,5]){
   let [a,y]=profile[i],[b,h]=profile[i+1]
   if(i===2){
    const stop=Math.min(b,-end+.56)
    h=y+(h-y)*(stop-a)/(b-a);b=stop
   }
   if(i===4){
    const start=Math.max(a,nose-(surf?.2:.8))
    y+=(h-y)*(start-a)/(b-a);a=start
   }
   box(group,accent,x,(y+h)/2+.008,-(a+b)/2,w,.012,Math.hypot(b-a,h-y)).rotation.x=Math.atan2(h-y,b-a)
  }
 }
 band(patterns.club,-.39,.274);band(patterns.club,-.593,.055)
 for(const s of [-1,1]){
  band(patterns.twin,s*.19,.26)
  for(let i=0;i<4;i++){
   box(patterns.sprint,accent,s*(width+.012),radius+.19,-.28+i*.199,.022,.46,.126).rotation.x=.49
   if(roof)box(patterns.sprint,accent,s*(.17+i*.117),roof[0]+.006,roof[1]-roof[2]/2,.064,.01,roof[2]-.04)
  }
 }
 // These parts share a rigid transform within each independently toggled group.
 for(const group of [spoiler,fins,...Object.values(patterns)])batchParts(group)
 const finish=finishMaterial(paint,asset.joints.paint.offset,nose,hood,roof)
 const accessory=(parent,key,material=base)=>{
  const group=new T.Group()
  group.name=key
  parent.add(group)
  if(fleet[key])assembly(group,key+'/mesh',fleet[key],{base,accent:material})
  return group
 }
 const frontBar=body.getObjectByName(name+'/frontBumper')
 const rearBar=body.getObjectByName(name+'/rearBumper')
 const lamps=accessory(m,'Rally Quad Light Bar')
 lamps.rotation.y=Math.PI
 // Stack the optional bar above the hatch's factory spotlights.
 lamps.position.set(0,profile[5][1]+(type==='rally'?.07:-.12),-nose-.09)
 const diffuser=accessory(m,'Seven Fin Diffuser')
 diffuser.position.set(0,radius*.25,end+.14)
 diffuser.scale.x=width/1.125
 const wing=accessory(m,'GT Twin Plane Wing',edge)
 wing.rotation.y=Math.PI
 wing.position.set(0,baseWing-.012,wingZ)
 const vents=[-1,1].map(()=>accessory(m,'Muscle Bonnet Scoop',edge))
 fitIntakes(type,body,name,vents)
 const cabin=new T.Group()
 cabin.name='cockpit'
 m.add(cabin)
 const seat=phong(0x242831),steering=phong(0x151526),cage=phong(0xff3824)
 for(const s of [-1,1]){
  const bucket=accessory(cabin,'Roadster Bucket Seat',seat)
  bucket.rotation.y=Math.PI
  bucket.position.set(.409*s,.135,0)
 }
 const helm=accessory(cabin,'Roadster Sport Steering',steering)
 helm.position.set(.409,.542,-.443)
 helm.rotation.x=-.32
 const frame=accessory(cabin,'Apex Club Roll Cage',cage)
 frame.rotation.y=Math.PI
 const hoops=accessory(cabin,'Roadster Roll Hoops')
 hoops.position.set(0,.39,.53)
 const floor=hood-.135
 cabin.scale.set(.97,(roof?roof[0]-.08:1.41)-floor,type==='pickup'?.8:1)
 cabin.position.set(0,floor,type==='pickup'?-.42:surf?-.92:type==='safari'?-.29:0)
 const tune=options=>{
  finish(options)
  const front=options.frontKit??'auto',rear=options.rearKit??'auto'
  kit.visible=true
  splitter.visible=front==='auto'?options.kit!=='stock':front!=='stock'
  skirt.visible=rear==='auto'?options.kit!=='stock':rear==='sport'
  lamps.visible=front==='rally'
  splitter.scale.set(front==='race'?1.09:1,1,front==='race'?1.85:1)
  diffuser.visible=rear==='race'
  for(const [part,style] of [[frontBar,front],[rearBar,rear]])if(part){
   part.scale.set(style==='race'?1.08:1,style==='race'?1.26:1,style==='race'?1.35:1)
   for(const {object} of part.levels)object.material=style==='sport'?edge:trim
  }
  wing.visible=options.wing==='twin'
  wing.scale.set(width/1.12,spoiler.scale.y,1)
  if(wing.visible)spoiler.visible=false
  for(const [i,vent] of vents.entries()){
   const twin=options.intake==='twin'
   vent.visible=twin||(!i&&options.intake==='single')
   vent.position.x=twin?(i?-.46:.46):0
   vent.scale.x=twin?.65:1
  }
  seat.color.set(options.seat||'#242831')
  helm.scale.setScalar(options.steeringSize==='small'?.82:options.steeringSize==='large'?1.16:1)
  steering.color.set(options.steering||'#151526')
  frame.visible=!!options.cage&&options.cage!=='off'&&options.cage!=='hoops'
  if(frame.visible)cage.color.set(options.cage)
  hoops.visible=options.cage==='hoops'||(!options.cage&&type==='roadster')
 }
 glass.transparent=true
 glass.opacity=type==='roadster'?.65:.56
 glass.depthWrite=false
 return {tune,m,paint,rim,edge,brake,led,kit,wide,lip,spoiler,fins,baseWing,wheels,neon,glowMat,glass,letter,accent,patterns,flames,surf,hood,trim,suspension,radius}
}
