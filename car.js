import {formaCar} from './forma-car.js'
import {axles,bodyShell,batchParts} from './body.js'
import {wheelBatches} from './wheel-batches.js'
import {rimFace} from './rims.js'
import {models,spokes} from './fleet.js'
import * as T from 'three'
export function box(parent,color,x,y,z,w,h,d){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),color.isMaterial?color:new T.MeshBasicMaterial({color}))
 mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
const tex=document.createElement('canvas')
tex.width=tex.height=128
const ctx=tex.getContext('2d')
const g=ctx.createRadialGradient(64,64,0,64,64,64)
g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff83');g.addColorStop(1,'#ffffff00')
ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
const glow=new T.CanvasTexture(tex)
export function halo(parent,color,x,y,z,w,h,opacity=1){
 const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
 s.scale.set(w,h,1);s.position.set(x,y,z);parent.add(s)
}
export function car(color,player,showroom=false,deferModel=false){
 const root=new T.Group(),cache=new Map()
 let active
 root.userData.customize=options=>{
  const type=Object.hasOwn(models,options.type)?options.type:'coupe'
  if(!cache.has(type))cache.set(type,buildCar(color,player,type,showroom))
  const next=cache.get(type)
  if(next!==active){
   if(active)root.remove(active)
   root.add(next);active=next
   root.userData.shade=active.userData.shade
   root.userData.frontWheel=active.userData.frontWheel
  }
  root.userData.options={...options}
  root.userData.type=type
  root.userData.animate=active.userData.animate
  active.userData.customize(options)
 }
 if(!deferModel)root.userData.customize({type:'coupe',paint:color,rim:0xc2d7ee,wing:'on',stripe:'off'})
 return root
}
function buildCar(color,player,type,showroom){
 const rig=formaCar(type,color,player,box,halo,glow)
 if(rig)return controls({...rig,batch:!showroom})
 const rally=type==='rally',muscle=type==='muscle',open=type==='roadster',truck=type==='pickup'
 const coupe=type==='coupe',hyper=type==='hyper',safari=type==='safari',surf=type==='surf'
 const m=new T.Group(),dark=0x100d20,black=0x060514
 const paint=new T.MeshPhongMaterial({color,specular:0xff9aa9,shininess:14,flatShading:true})
 const suspension=new T.Group(),wheels=[],flames=new T.Group()
 m.add(suspension,flames)
 const spoiler=new T.Group()
 m.add(spoiler)
 const rim=new T.MeshPhongMaterial({color:0xc2d7ee,shininess:60})
 function part(...args){return box(m,...args)}
 function hull(rows,material){
  const vertices=[]
  for(let i=1;i<rows.length;i++){
   const ring=([y,w,f,b])=>[[-w,y,b-.14],[-w+.12,y,b],[w-.12,y,b],[w,y,b-.14],[w,y,f+.14],[w-.12,y,f],[-w+.12,y,f],[-w,y,f+.14]]
   const a=ring(rows[i-1]),b=ring(rows[i])
   for(let j=0;j<8;j++){
    const k=(j+1)%8
    vertices.push(...a[j],...a[k],...b[j],...b[j],...a[k],...b[k])
   }
   if(i===rows.length-1)for(let j=1;j<7;j++)vertices.push(...b[0],...b[j],...b[j+1])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
  m.add(new T.Mesh(geo,material))
 }
 const glass=new T.MeshPhongMaterial({color:0x161f34,specular:0x88b6d2,flatShading:true})
 const roof=hyper?1.26:safari?1.88:surf?2.16:rally?1.69:truck?1.78:muscle?1.4:1.425
 const front=hyper?-.27:safari?-.82:surf?-1.8:truck?-.96:rally?-.68:muscle?-.25:-.49
 const rear=hyper?.48:safari?1.62:surf?1.85:truck?.29:rally?1.54:muscle?.84:.53
 const width=hyper?.66:surf?1.03:safari?.98:truck||rally?.94:muscle?.86:.77
 const kit=new T.Group(),wide=new T.Group(),lip=new T.Group()
 m.add(kit,wide,lip)
 const trim=new T.MeshBasicMaterial({color:dark,side:T.DoubleSide})
 const edge=new T.MeshPhongMaterial({color,side:T.DoubleSide,flatShading:true})
 const brake=new T.MeshPhongMaterial({color:0xff3926})
 const led=new T.MeshBasicMaterial({color:0xfffbc7})
 led.userData.custom=true
 m.scale.set(rally?.89:truck?.98:1,hyper?.9:safari?1.09:open?.89:truck?1.08:muscle?.96:1,hyper?1.11:rally?.88:open?.91:muscle?1.065:1)
 const {ratio,span,radius,waist,tip,hood,tail}=bodyShell(m,type,paint,trim,wide,edge)
 const rugged=safari||truck
 const metal=new T.MeshPhongMaterial({color:0x8493a8,shininess:80})
 function disc(group,mat,x,y,z,r,inside=0){
  const mesh=new T.Mesh(new T.RingGeometry(inside,r,32),mat)
  mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 // A tapered sill, a recessed intake and a lower splitter follow the wheel openings.
 part(black,0,.345,-2.17,surf?1.13:hyper?2.04:1.32,.194,.045)
 if(surf){
  part(0xffeed4,0,.836,-2.177,2.15,.146,.034)
  part(metal,0,.244,-2.201,2.23,.078,.115)
 }else if(rugged){
  part(metal,0,.303,-2.205,1.28,.116,.084)
 }else if(open||coupe){
  part(trim,0,.555,-2.18,coupe?.916:.674,.156,.036)
  for(let i=-3;i<=3;i++)part(metal,i*.084,.555,-2.207,.018,.104,.018)
 }
 if(!rugged)for(let i=0;i<3;i++)part(0x303345,0,.304+i*.06,-2.197,1.06,.018,.012)
 box(kit,trim,0,.16,-2.09,2.38,.096,.37)
 box(kit,edge,0,.195,-2.266,2.39,.033,.036)
 for(const s of [-1,1]){
  if(!surf){
   const x=s*.86
   part(trim,x,.349,-2.19,.324,.178,.043)
   for(let i=-1;i<=1;i++)part(metal,x+i*.084,.349,-2.216,.026,.13,.018).rotation.z=s*.32
  }
  const x=s*waist
  part(trim,x,.255,0,.105,.122,1.87)
  part(metal,x,.776,.53,.055,.038,.23)
  box(kit,edge,s*1.194,.172,0,.2,.11,1.89)
  box(kit,trim,s*1.208,.128,0,.23,.041,1.92)
  box(kit,trim,s*1.15,.237,-2.07,.057,.21,.34).rotation.x=.22
  if(rugged||surf){
   part(trim,x,.57,-.66,.044,.51,.025)
   part(trim,x,.58,.72,.044,.5,.023)
   part(metal,s*1.23,.23,0,.16,.065,1.82)
  }else{
   const duct=hyper?.54:coupe?.62:-.61
   part(trim,s*(waist+.044),.52,duct,.068,hyper?.41:.25,.3).rotation.x=.34
   for(let j=0;j<3;j++)part(metal,s*(waist+.08),.45+j*.072,duct+j*.023-.023,.014,.017,.19)
  }
  if(surf||open||coupe){
   const x=s*.808,y=tip-.147
   for(const [mat,r,inner,z] of [[trim,.155,0,-2.173],[led,.126,.092,-2.18],[metal,.073,0,-2.186],[led,.043,0,-2.19]])
    disc(m,mat,x,y,z,r,inner).rotation.y=Math.PI
  }else if(hyper){
   part(trim,s*.785,.542,-2.169,.558,.132,.032)
   part(led,s*.78,.569,-2.194,.484,.033,.019).rotation.z=-s*.084
   part(led,s*.973,.519,-2.194,.038,.108,.019).rotation.z=-s*.52
  }else if(!rally){
   const y=tip-.128
   part(trim,s*.777,y,-2.177,.546,.194,.04)
   if(rugged){
    for(const dy of [-.064,.064])part(led,s*.78,y+dy,-2.205,.46,.032,.02)
    part(led,s*.997,y,-2.205,.036,.13,.02)
   }else{
    for(let i=0;i<3;i++)part(led,s*(.62+i*.14),y,-2.204,.081,.119,.022).rotation.z=-s*.48
   }
  }
  if(hyper||coupe||open){
   for(let i=0;i<3;i++)part(trim,s*.94,hood+.014,-1.34+i*.095,.215,.025,.048)
  }
 }
 if(rugged||muscle){
  part(black,0,.696,-2.18,1.05,.34,.052)
  for(let j=-4;j<=4;j++)part(metal,j*.11,.697,-2.211,.035,.28,.022)
 }
 if(open) {
  for(const s of [-1,1])part(paint,s*.46,.962,1.18,.52,.15,.65).rotation.x=.09
  const steering=new T.Mesh(new T.TorusGeometry(.144,.024,6,24),trim)
  steering.position.set(-.45,1.09,-.46);steering.rotation.x=-.44;m.add(steering)
 }
 if(open){
  part(black,0,.948,.02,1.82,.024,1.83)
  part(glass,0,1.134,-.91,1.87,.49,.047).rotation.x=.76
  part(dark,0,1.32,-.74,1.91,.042,.065)
  for(const s of [-1,1]){
   part(dark,s*.455,1.055,.43,.65,.3,.2)
   part(paint,s*.455,1.25,.44,.37,.22,.21)
   const hoop=new T.Mesh(new T.TorusGeometry(.29,.048,8,24,Math.PI),rim)
   hoop.position.set(s*.455,1.125,.7);m.add(hoop)
   part(dark,s*.455,1.04,.7,.67,.2,.13)
  }
 }else{
  const rearBase=surf?1.96:safari?1.84:truck?.39:rally?1.86:muscle?1.4:1.55
  hull([[.91,1.01,surf?-2:safari?-1.34:truck?-1.5:-1.43,rearBase],[roof-.045,width,front,rear]],glass)
  hull([[roof-.055,width+.015,front-.02,rear+.03],[roof,width-.03,front+.04,rear-.04]],paint)
  for(const s of [-1,1]){
   const dy=roof-.98,dz=rearBase-rear
   part(paint,s*(width+.013),.94+dy/2,rear+dz/2,.095,Math.hypot(dy,dz),.1).rotation.x=-Math.atan2(dz,dy)
   if(coupe||hyper||muscle){
    const pillar=part(trim,s*(1.01+width)/2,.91+dy/2,.22,.036,Math.hypot(dy,1.01-width),.064)
    pillar.rotation.z=s*Math.atan2(1.01-width,dy)
   }
   if(rally||truck)part(paint,s*.98,.94+dy/2,rally?.32:-.08,.085,dy,.075)
  }
 }
 if(truck){
  part(black,0,.965,1.16,1.92,.06,1.49)
  for(let i=-5;i<=5;i++)part(0x282639,i*.16,1.004,1.14,.056,.025,1.45)
  for(const s of [-1,1])part(paint,s*1.012,1.05,1.13,.14,.24,1.56)
  part(paint,0,1.055,1.87,2.05,.26,.13)
  part(dark,0,1.075,1.95,.36,.065,.04)
  spoiler.position.y=.24
 }
 if(rally){
  spoiler.position.set(0,.63,.03)
  part(dark,0,roof+.057,-.22,.76,.116,.64)
  part(paint,0,roof+.125,-.22,.82,.055,.68)
  for(const x of [-.66,-.22,.22,.66]){
   const lamp=new T.Mesh(new T.CylinderGeometry(.19,.19,.14,18),led)
   disc(m,trim,x,.67,-2.247,.222).rotation.y=Math.PI
   lamp.position.set(x,.67,-2.19);lamp.rotation.x=Math.PI/2;m.add(lamp)
  }
 }
 if(muscle){
  part(dark,0,1.01,-1.69,.75,.14,.55)
  part(paint,0,1.09,-1.69,.81,.05,.6)
  part(trim,0,.62,-2.165,2.02,.37,.018)
 }
 if(hyper){
  part(trim,0,.135,-2.085,2.34,.075,.28)
  for(const s of [-1,1]){
   part(dark,s*1.12,.47,.12,.08,.32,1.22).rotation.x=.18
   part(paint,s*1.15,.19,0,.19,.12,1.92)
   part(paint,s*.82,1.06,1.1,.15,.13,1.46).rotation.x=.21
   for(let j=0;j<4;j++)part(black,s*.51,.98+j*.035,1.5-j*.18,.43,.075,.09)
  }
  part(0xff1747,0,.797,2.157,2.07,.045,.05)
 }
 if(safari||surf){
  spoiler.position.y=roof-.93
  const trim=surf?0xffeed4:dark
  for(const s of [-1,1]){
   for(const z of [-.65,.66,1.6])part(trim,s*1.016,(roof+.92)/2,z,.085,roof-.93,.092)
   part(trim,s*1.09,.92,0,.085,.17,3.8)
   part(trim,s*.93,roof+.1,0,.11,.14,3.23)
  }
  for(const z of [-1,0,1])part(trim,0,roof+.14,z,1.95,.09,.11)
  if(surf){
   part(trim,0,1.88,0,2.14,.42,3.82)
   part(trim,0,1,1.95,2.07,.22,.11)
   for(const s of [-1,1]){
    const board=new T.Mesh(new T.SphereGeometry(1,20,10),new T.MeshPhongMaterial({color:s>0?0xff853a:0x00e4cb}))
    board.scale.set(.36,.085,2.06);board.position.set(s*.48,roof+.25,-.08);m.add(board)
   }
  }else{
   part(dark,0,roof+.23,.15,1.66,.22,2.1)
   for(let j=-2;j<=2;j++)part(0xffefa0,j*.31,roof+.24,-.94,.26,.15,.1)
   const spare=new T.Mesh(new T.TorusGeometry(.35,.118,10,26),new T.MeshLambertMaterial({color:0x181b24}))
   spare.position.set(0,1.27,1.94);m.add(spare)
   const cover=new T.Mesh(new T.CircleGeometry(.33,24),rim)
   cover.position.set(0,1.27,2.02);m.add(cover)
  }
 }


 part(black,0,.65,2.104,2.14,.36,.065)
 part(metal,0,.444,2.143,1.83,.023,.023)
 part(dark,0,.23,2.1,1.96,.205,.12)
 part(black,0,.129,2.08,2.25,.075,.22)
 for(let s of [-1,1]){
  for(const z of axles){
   const tire=new T.Mesh(new T.CylinderGeometry(radius,radius,.41,40),trim)
   tire.scale.z=ratio;tire.rotation.z=Math.PI/2;tire.position.set(s*1.04,radius,z);suspension.add(tire)
   const carrier=new T.Group(),wheel=new T.Group()
   carrier.position.set(s*1.246,radius,z)
   carrier.rotation.y=s*Math.PI/2
   carrier.scale.setScalar(radius/.38);carrier.scale.x*=ratio
   suspension.add(carrier);carrier.add(wheel)
   // Keep the entire front wheel together at the large steering angles used in the lobby.
   let pivot
   if(showroom&&z<0){
    pivot=new T.Group()
    pivot.position.copy(tire.position)
    suspension.add(pivot)
    pivot.add(tire,carrier)
    tire.position.set(0,0,0)
    carrier.position.sub(pivot.position)
   }

   disc(carrier,metal,0,0,.004,.222)
   disc(carrier,trim,0,0,.008,.14)
   box(carrier,brake,.155,.018,.017,.082,.182,.018).rotation.z=-.12
   disc(wheel,metal,0,0,.004,.331,.324)
   const face=rimFace(rim)
   wheel.add(face.group)
   if(s===1&&z<0)m.userData.frontWheel=wheel
   wheels.push({carrier,wheel,s,z,pivot,face})
   batchParts(carrier)
  }
  const mirrorZ=surf?-1.7:-.72
  part(trim,s*1.054,.973,mirrorZ,.26,.056,.075)
  part(edge,s*1.185,1.018,mirrorZ,.29,.118,.18)
  part(glass,s*1.185,1.018,mirrorZ+.093,.239,.083,.012)
  box(spoiler,dark,s*.79,1.045,1.72,.055,.32,.28).rotation.x=.25
  box(lip,edge,s*.951,tail+.046,1.77,.16,.13,.29).rotation.x=.22
  if(hyper||open||coupe){
   for(let j=0;j<(hyper?4:1);j++){
    const x=s*(.721+j*.093)
    part(0xff1235,x,.678,2.156,hyper?.048:.628,hyper?.131:.066,.035).rotation.z=hyper?s*.45:s*.055
   }
   if(coupe)part(0xff1739,s*.219,.762,2.155,.444,.025,.026)
   if(open)disc(m,new T.MeshBasicMaterial({color:0xff1739}),s*.89,.678,2.17,.126,.091)
   if(player)halo(m,0xff0529,s*.79,.68,2.2,.88,.36,.78)
  }else if(muscle){
   for(const x of [.51,.85]){
    const lamp=new T.Mesh(new T.RingGeometry(.084,.145,24),new T.MeshBasicMaterial({color:0xff2535}))
    lamp.position.set(s*x,.65,2.15);m.add(lamp)
    if(player)halo(m,0xff0529,s*x,.65,2.2,.69,.65,.85)
   }
  }else if(rally){
   for(let j=0;j<3;j++){
    const x=s*(.475+j*.207)
    part(0xff001e,x,.657,2.15,.167,.214,.04)
    part(0xffc7aa,x,.66,2.173,.132,.148,.01)
   }
  }else{
   const x=s*.91
   part(0xff1739,x,.66,2.15,.214,.41,.046)
   for(let j=0;j<3;j++)part(j===2?0xffbe55:0xffcebc,x,.538+j*.121,2.18,.144,.049,.012)
   if(player)halo(m,0xff0529,x,.66,2.2,.6,.75,.66)
  }
  if(player){

   box(spoiler,edge,s*1.101,1.195,1.78,.05,.153,.42)
   for(let j=0;j<2;j++){
    const pipe=new T.Mesh(new T.CylinderGeometry(.076,.076,.2,18),new T.MeshPhongMaterial({color:0x958da0}))
    pipe.rotation.x=Math.PI/2;pipe.position.set(s*(.718+j*.18),.253,2.114);m.add(pipe)
    const jet=new T.Group()
    jet.position.set(pipe.position.x,.253,2.214)
    for(const [color,r,h] of [[0x168cff,.087,.89],[0x9fffff,.07,.53],[0xffffff,.046,.33]]){
     const flame=new T.Mesh(new T.ConeGeometry(r,h,10),new T.MeshBasicMaterial({color,transparent:true,opacity:.82,blending:T.AdditiveBlending,depthWrite:false}))
     flame.rotation.x=Math.PI/2;flame.position.z=h*.5;jet.add(flame)
    }
    halo(jet,0x24cfff,0,0,.24,.64,.59)
    flames.add(jet)
    const hole=new T.Mesh(new T.CircleGeometry(.058,18),new T.MeshBasicMaterial({color:black}))
    hole.position.set(pipe.position.x,.253,2.216);m.add(hole)
   }
  }
 }
 lip.position.set(0,spoiler.position.y,spoiler.position.z)
 box(lip,edge,0,tail+.094,1.844,2.046,.072,.227).rotation.x=.23
 for(let j=-3;j<=3;j++)box(kit,trim,j*.153,.202,2.152,.027,.194,.217).rotation.x=-.28
 box(kit,edge,0,.118,2.205,1.19,.028,.098)
 const fins=new T.Group()
 spoiler.add(fins)
 for(const s of [-1,1])box(fins,edge,s*1.08,1.22,1.78,.065,.26,.6)
 box(fins,black,0,1.31,1.66,2.18,.06,.24)
 const baseWing=spoiler.position.y
 const glowMat=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending})
 const neon=new T.Mesh(new T.PlaneGeometry(5.2,7.4),glowMat)
 neon.rotation.x=-Math.PI/2;neon.position.y=.04;neon.renderOrder=2;suspension.add(neon)
 let letter,plateText
 box(spoiler,edge,0,1.2,1.78,2.22,.075,.31)
 box(spoiler,dark,0,1.147,1.78,2.2,.04,.32)
 if(player){
  if(coupe)for(let i=0;i<6;i++)part(dark,0,1.359-i*.062,.674+i*.135,1.56+i*.025,.044,.114)

  const plate=document.createElement('canvas');plate.width=256;plate.height=96
  const p=plate.getContext('2d');p.fillStyle='#efe5f2';p.fillRect(0,0,256,96);p.fillStyle='#18112a';p.font='italic 900 78px Arial';p.textAlign='center';const decal=new T.CanvasTexture(plate)
  letter=text=>{if(plateText===text)return;plateText=text;p.fillStyle='#efe5f2';p.fillRect(0,0,256,96);p.fillStyle='#18112a';p.fillText(text,128,76,237);decal.needsUpdate=true}
  part(new T.MeshBasicMaterial({map:decal}),0,.6,2.16,.65,.244,.02)
 }
 const patterns={twin:new T.Group(),club:new T.Group(),sprint:new T.Group()}
 m.add(...Object.values(patterns))
 const accent=new T.MeshBasicMaterial({color:0xffffff})
 accent.userData.custom=true
 function band(group,x,w){
  if(!open)box(group,accent,x,roof+.006,(front+rear)/2,w,.009,rear-front-.08)
  if(truck)box(group,accent,x,1.055,1.941,w,.25,.012)
  if(!truck&&!rally&&!surf&&!safari){
   const end=1.46+span,drop=tail-.88
   box(group,accent,x,tail+.005,(1.46+end)/2,w,.009,span)
   box(group,accent,x,tail-drop/2+.006,(end+2.115)/2,w,.009,Math.hypot(2.115-end,drop)).rotation.x=Math.atan2(drop,2.115-end)
  }
  const length=.76-span
  const angle=Math.atan2(hood-tip,length)
  box(group,accent,x,(tip+hood)/2+.006,-2.16+length/2,w,.009,Math.hypot(length,hood-tip)).rotation.x=-angle
  box(group,accent,x,hood+.006,-1.4,w,.009,2*span)
 }
 band(patterns.club,-.39,.274)
 band(patterns.club,-.593,.055)
 for(const s of [-1,1]){
  band(patterns.twin,s*.19,.26)
  box(patterns.twin,accent,s*(waist+.03),.403,0,.026,.076,1.83)
  for(const [dy,h] of [[.357,.084],[.44,.024]])box(patterns.club,accent,s*(waist+.049),dy,0,.024,h,1.85)
  for(let i=0;i<4;i++){
   box(patterns.sprint,accent,s*(waist+.061),.566,-.28+i*.199,.02,.565,.143).rotation.x=.49
   if(!open)box(patterns.sprint,accent,s*(.17+i*.117),roof+.006,(front+rear)/2,.064,.009,rear-front-.08)
  }
 }
 for(const group of [m,suspension,kit,spoiler,lip,fins,...Object.values(patterns)])batchParts(group)
 return controls({m,paint,rim,edge,brake,led,kit,wide,lip,spoiler,fins,baseWing,wheels,neon,glowMat,glass,letter,accent,patterns,flames,surf,hood,trim,suspension,radius})
}

function controls({batch,tune,m,paint,rim,edge,brake,led,kit,wide,lip,spoiler,fins,baseWing,wheels,neon,glowMat,glass,letter,accent,patterns,flames,surf,hood,trim,suspension,radius}){
 let lift=0,instances
 m.userData.customize=options=>{
  paint.color.set(options.paint);rim.color.set(options.rim)
  edge.color.set(options.detail==='body'||!options.detail?options.paint:options.detail)
  brake.color.set(options.brake||'#ff3926')
  led.color.set(options.lamps||'#fffbc7')
  kit.visible=options.kit!=='stock'
  wide.visible=options.kit==='wide'
  lip.visible=options.wing==='lip'
  spoiler.visible=options.wing!=='off'&&!lip.visible
  fins.visible=options.wing==='gt'
  spoiler.position.y=baseWing
  spoiler.scale.set(fins.visible?1.13:1,1,fins.visible?1.05:1)
  spoiler.scale.y=options.wingHeight==='high'?1.45:options.wingHeight==='low'?.68:1
  lift=options.ride==='low'?-.072:options.ride==='high'?.105:0
  m.position.y=lift*m.scale.y
  suspension.position.y=-lift
  const angle=options.camber==='race'?8:options.camber==='sport'?4:0
  for(const {carrier} of wheels){
   carrier.rotation.order='YXZ'
   carrier.rotation.x=-angle*Math.PI/180
   if(tune)carrier.position.y=radius*Math.cos(carrier.rotation.x)-.205*Math.sin(carrier.rotation.x)
  }
  tune?.(options)
  const style=Object.values(spokes).includes(options.wheel)?options.wheel:'star'
  instances?.dispose()
  for(const {face} of wheels)face.select(style,options.rimSize)
  if(batch)instances=wheelBatches(suspension,wheels)
  neon.visible=glowMat.userData.enabled=!!options.neon&&options.neon!=='off'
  if(neon.visible)glowMat.color.set(options.neon)
  lampColor.copy(led.color)
  neonColor.copy(glowMat.color)
  paint.userData.bodyPaint=true
  if(paint.envMap)paint.reflectivity=paint.userData.gloss*(options.finish==='matte'?.05:.28)
  const matte=options.finish==='matte'
  const metallic=options.finish==='metallic',pearl=options.finish==='pearl'
  paint.specular.setHex(matte?0x080808:metallic?0xe1ecff:pearl?0xffdbf8:0x947b85)
  paint.shininess=matte?3:metallic?72:pearl?48:32
  edge.specular.copy(paint.specular);edge.shininess=paint.shininess
  glass.color.set(options.tint||'#161f34')
  letter?.(options.plate||'APEX')
  const decorated=options.stripe&&options.stripe!=='off'
  if(decorated)accent.color.set(options.stripe)
  for(const [key,group] of Object.entries(patterns))group.visible=!!decorated&&key===(options.pattern||'twin')
 }
 let bonnet
 const lampColor=led.color.clone(),neonColor=glowMat.color.clone()
 flames.visible=false
 m.userData.animate=c=>{
  neon.visible=!!glowMat.userData.enabled&&!c.air
  if(c.showroom){
   if(c.disco!=null){
    neon.visible=true
    glowMat.color.setHSL(c.disco,1,.5)
   }else glowMat.color.copy(neonColor)
   led.color.copy(c.lampColor??lampColor).multiplyScalar(c.brightness??1)
   if(c.bonnet&&!bonnet){
    bonnet=new T.Group()
    const length=surf?.36:1.04
    bonnet.position.set(0,hood,-2.16+length)
    box(bonnet,paint,0,0,-length/2,1.36,.055,length)
    box(bonnet,trim,0,-.033,-length/2,1.24,.015,length*.89)
    m.add(bonnet)
   }
   if(bonnet){
    bonnet.visible=!!c.bonnet
    bonnet.rotation.x=c.bonnet||0
   }
  }
  const pitch=c.pitch||0,roll=c.bodyRoll||0
  m.rotation.set(pitch,0,roll)
  const compress=c.showroom?-c.travel*m.scale.y:c.spec?-c.travel:.085*Math.sin(c.landing/.23*Math.PI)
  m.position.y=lift*m.scale.y-compress
  suspension.position.y=(c.showroom?-c.travel:compress)-lift
  suspension.quaternion.copy(m.quaternion).invert()
  for(const {wheel,carrier,s,z,pivot} of wheels){
   // Inside wheel turns tighter. Unwind the front axle slightly in a slide.
   const turn=(c.steer||0)*.14-(c.showroom?0:T.MathUtils.clamp(c.slip||0,-.6,.6)*.055)
   const steering=z<0?Math.atan2(Math.sin(turn),Math.cos(turn)-s*.38*Math.sin(turn)):0
   if(pivot)pivot.rotation.y=-steering
   else carrier.rotation.y=s*Math.PI/2-steering
   const distance=z>0&&c.rearDistance!=null?c.rearDistance:(c.distance??c.d)
   wheel.rotation.z=-s*distance/(radius*m.scale.y)
  }
  instances?.sync()
  flames.visible=!!c.boost
  if(c.boost)flames.children.forEach((f,i)=>f.scale.z=.87+.23*Math.sin(c.time*69+i))
 }
 const shade=new T.Mesh(new T.PlaneGeometry(4.6,8),new T.MeshBasicMaterial({map:glow,transparent:true,color:0x000000,opacity:1,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.018;suspension.add(shade);m.userData.shade=shade
 return m
}
