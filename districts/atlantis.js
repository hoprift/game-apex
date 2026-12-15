import * as T from 'three'
import {formaActor,formaInstances} from '../sole-forma.js'
import {length,point,roadPoint,layout,course,islandWidth,wrap} from '../route.js'

const aqua=0x5dfff5,bronze=0xd49d54,stone=0x94daca,dark=0x163850,pearl=0xffedcb
const sides=[-1,1],circle=Math.PI*2
export default function atlantis({scene,put,heightAt,clear,place=()=>false}){
 const rng=(()=>{let seed=413;return ()=>((seed=seed*16807%2147483647)/2147483647)})()
 function at(d,x,h,c,w,b,l,shape,tilt){
  const {p,angle}=point(d,x)
  put(c,p.x,p.y+h,p.z,w,b,l,angle,shape,tilt)
 }
 function prop(d,x,h,name,yaw=0,sx=1,sy=1,sz=1){
  const {p,angle}=point(d,x)
  return place('Atlantis '+name,p.x,p.y+h,p.z,angle+yaw,sx,sy,sz)
 }
 // The glass, the liner's hull and its decks follow the actual road grade.
 function skin(start,end,profile,color,opacity=1){
  const pos=[],idx=[],n=profile.length,steps=Math.ceil((end-start)/3)
  for(let i=0;i<=steps;i++){
   const d=start+(end-start)*i/steps,{p,right}=point(d)
   profile.forEach(([x,y],j)=>{
    pos.push(p.x+x*right.x,p.y+y,p.z+x*right.z)
    const k=i*n+j
    if(i&&j)idx.push(k-n-1,k-n,k,k,k-1,k-n-1)
   })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  scene.add(mesh);return mesh
 }

 // At the outer reef, columns and shell domes grow in distinct groups.
 function palace(x,y,z,r,h){
  const floor=y+h
  if(place('Atlantis Shell Palace',x,floor-2.9,z,0,r/12,1,r/12)){
   put(0x39747c,x,y+(h-11)/2,z,r*1.65,h+7,r*1.65,0,'cylinder')
   return
  }
  for(const [color,top,width,depth] of [[0x39747c,floor,r*1.65,h+9],[bronze,floor,r*2,.8],[stone,floor+1,r*1.95,1],[stone,floor+9,r*2,1.3],[bronze,floor+10,r*2.15,1]]){
   put(color,x,top-depth/2,z,width,depth,width,0,'cylinder')
  }
  for(let k=0;k<10;k++){
   const a=k*circle/10
   put(pearl,x+.81*r*Math.sin(a),floor+4,z+.81*r*Math.cos(a),1.2,8,1.2,0,'cylinder')
  }
  put(0x169696,x,floor+10,z,1.89*r,1.5*r,1.89*r,0,'tree')
  put(bronze,x,floor+10+.7*r,z,3,8,3,0,'cone')
  put(aqua,x,floor+14+.7*r,z,1.6,2.4,1.6,0,'tree')
 }
 const kraken=roadPoint(layout.fork+136,-4.75).p
 kraken.y=Math.max(kraken.y,point(layout.fork+136).p.y+layout.height)+25
 const swimmers=[390,469,555,1160,1425,2130,2520,length-135].map(d=>point(d))
 for(const s of sides)for(let d=0;d<length;d+=8+6*rng()){
  const urban=d<270||d>length-480||d>1115&&d<1480
  if(d>1195&&d<1368||d>2550&&d<2775)continue
  const {p,angle}=point(d,s*(16+rng()*12)),{x,z}=p,y=heightAt(x,z)
  if(!(d>1490&&d<1850)&&clear(x,z,3)){
   const h=Math.max(2,p.y-y+2)+rng()*4
   const fan=place('Atlantis Reef Fan',x,y-.55,z,angle,1,(h+4.5)/10.19,1)
   if(!fan)put(0x305b74,x,y+h*.15,z,6,h*1.7,6,0,'tree')
   const coral=[0xff7970,0xfdb043,0xba7aec,0x33e6b1][Math.floor(rng()*4)]
   for(let j=-2;j<=2;j++){
    const a=j*.42,b=2+3*rng()
    if(fan)continue
    const dx=Math.sin(a)*b*.48
    put(coral,x+Math.cos(angle)*dx,y+h+.35*b*Math.cos(a),z-Math.sin(angle)*dx,.58,b,.6,angle,'cylinder',-a)
   }
  }
  if(rng()<.57)continue
  const far=point(d,s*(38+108*rng())).p,r=7+rng()*11
  if(!clear(far.x,far.z,r*1.12)||Math.hypot(far.x-kraken.x,far.z-kraken.z)<r+46||
     swimmers.some(({p})=>Math.hypot(p.x-far.x,p.z-far.z)<r+36))continue
  const bottom=heightAt(far.x,far.z)
  if(!Number.isFinite(bottom))continue
  if(urban)palace(far.x,bottom,far.z,r,8+rng()*39)
  else put(rng()>.5?0x25516b:0x32677e,far.x,bottom,far.z,2*r,16+rng()*66,2*r,0,'tree')
 }

 // The west processional route crosses a colonnade below the palace.
 // On the east side the broken reef remains open to the shoals above.
 const indigo=0x28446a,ivory=0xffefc9,jade=0x1b948e,amber=0xffb13b
 const local=(d,s,offset=0)=>s*(islandWidth(d)+4.75)+offset
 function column(d,x,h,r){
  if(prop(d,x,0,'Fluted Column',0,r*1.38,h/3.95,r*1.38))return
  at(d,x,h*.5-2,stone,r,h+4,r,'cylinder')
  for(const y of [.35,1.1,h-1,h-.26]){
   at(d,x,y,y<1||y>h-.5?bronze:ivory,r*1.52,.62,r*1.52,'cylinder')
  }
  at(d,x,h-.1,ivory,r*1.85,.54,r*1.85)
 }
 for(let d=1230;d<=1330;d+=10){
  const x=local(d,-1,-.8)
  if(prop(d,x,-.1,'Palace Colonnade',0,1,1,.8))continue
  for(const s of sides){
   column(d,x+6.95*s,10,1.33)
   at(d,x+s*6.6,10.6,bronze,2,1.3,12)
   at(d,x+s*6.6,11.3,aqua,2.1,.2,12)
   at(d,x+s*6.6,11.9,ivory,2.2,1,12)
   at(d,x+s*3.9,10.7,stone,.68,5.6,1.27,'box',-.94*s)
  }
  at(d,x,12.42,indigo,13.7,.98,12.4)
  at(d,x,12.05,aqua,3.8,.44,1.35)
  if(d===1230||d===1330)at(d,x,13.2,jade,15,6,14,'roof')
 }
 // The pearl sits on a shell of gold and ceramic, visible from both routes.
 const orb=point(1280).p
 const shrine=formaActor('atlantis',scene,'Atlantis Pearl Shrine',orb.x,orb.y,orb.z,0,10,11,10)
 const pearls=[]
 if(shrine)for(const {object} of shrine.levels){
  // Separate the turquoise pearl and highlight from the fixed petals.
  const g=object.geometry,index=g.index.array,base=[],moving=[]
  for(let i=0;i<index.length;i+=3){
   const target=g.attributes.color.getY(index[i])>.98?moving:base
   target.push(index[i],index[i+1],index[i+2])
  }
  const ball=new T.Mesh(g.clone().setIndex(moving),object.material)
  g.setIndex(base)
  object.add(ball);pearls.push(ball)
 }
 for(const d of [1252,1280,1308]){
  if(d===1280&&shrine)continue
  for(let i=0;i<4;i++)at(d,0,i*.53+.38,i%2?stone:bronze,17-i*2,.63,17-i*2,'cylinder')
  if(d!==1280){
   column(d,0,16,3.6)
   at(d,0,18,amber,5.4,6,5.4,'tree')
  }else{
   for(let i=0;i<14;i++){
    const a=i*circle/14,{p}=point(d)
    put(i%2?bronze:jade,p.x+4*Math.sin(a),p.y+5,p.z+4*Math.cos(a),1.8,9,1.8,a,'cone',.48)
   }
  }
 }
 for(const [d,x,r,h] of [[1210,-61,18,23],[1280,-69,25,37],[1344,-57,16,22],[1270,-121,21,49],[1370,-115,15,18]]){
  const {p}=point(d,x)
  if(clear(p.x,p.z,r+1))palace(p.x,heightAt(p.x,p.z),p.z,r,h)
 }
 // Radial stairways taper into the hill under each colonnade.
 if(!prop(1280,-31,-.83,'Processional Steps',Math.PI/2)){
  for(let i=0;i<19;i++){
   const x=-27-i*1.6
   at(1280,x,i*.83-6,stone,1.8,12,16)
   for(const s of sides)at(1280+s*8,x,i*.83+.25,bronze,2,.8,.82)
  }
 }else{
  for(const x of [-40.6,-50.2])prop(1280,x,(-31-x)*.83/1.6-.83,'Processional Steps',Math.PI/2)
  at(1280,-46,1,stone,20,6,16)
 }
 const reef=[0xfa865c,0x33eac9,0xc577e7,0xffd359,0xfd526e]
 function garden(d,x,h,k){
  at(d,x,h*.25-3,0x2d6171,5.7,h*.6+6,6,'tree')
  const {p,angle}=point(d,x)
  if(place('Ivory Tip Coral',p.x,p.y+h*.4,p.z,angle,h*.39,h*.35,3))return
  for(let j=-2;j<=2;j++){
   const a=j*.44,r=h*(.36+.07*Math.cos(j+k))
   const u=x+r*Math.sin(a),v=.45*h+r*Math.cos(a)
   at(d,(x+u)*.5,v-r*.53*Math.cos(a),reef[k%5],.67,r*1.4,.62,'cylinder',-a)
   for(const s of sides){
    at(d,u+s*.4,v,reef[k%5],.52,2.1,.55,'cylinder',-.44*s)
    at(d,u+s*.83,v+.9,ivory,.52,.52,.52,'tree')
   }
  }
 }
 for(let i=0;i<19;i++){
  const d=1210+i*8
  garden(d,20+islandWidth(d),6+i%6,i)
  if(i%2===0)garden(d,35+islandWidth(d),11+i%8,i+2)
 }
 for(let i=0;i<22;i++){
  const d=2576+i*8
  garden(d,-21-islandWidth(d),5+i%7,i+3)
  if(i%3===0)garden(d,-36-islandWidth(d),17,i)
 }
 // Scenic pressure lock with a raised transfer cylinder out to the lab.
 // Its spinning seals are annular, with a permanent open driving envelope.
 const seals=[]
 const sealParts={}
 for(let d=2612;d<=2708;d+=8){
  const x=local(d,1,.95)
  const bulkhead=(d-2612)%48===0
  if(!prop(d,x,-.1,'Pressure Lock')){
   for(const s of sides){
    at(d,x+7.05*s,4,dark,2,16,9.7)
    at(d,x+6.09*s,5,0x257483,.24,7,9.56)
    for(const y of [2.4,7.7])at(d,x+5.92*s,y,aqua,.23,.26,9.5)
    at(d,x+5.96*s,4.7,indigo,.3,7,.6)
    if(bulkhead)at(d,x+8.6*s,5,amber,2.45,17,3.2)
   }
   at(d,x,11.7,indigo,16.9,2,9.7)
   at(d,x,10.67,pearl,6,.22,1.5)
  }
  if(bulkhead){
   const {p,angle}=point(d,x)
   const ring=new T.Group()
   if(!formaActor('atlantis',ring,'Atlantis Seal Wheel',0,-9.425)){
    sealParts.torus??=new T.TorusGeometry(8.15,.42,6,24)
    sealParts.sealMat??=new T.MeshBasicMaterial({color:aqua})
    sealParts.gearGeo??=new T.BoxGeometry(.78,1.38,.8)
    sealParts.gearMat??=new T.MeshLambertMaterial({color:amber})
    ring.add(new T.Mesh(sealParts.torus,sealParts.sealMat))
    const {gearGeo,gearMat}=sealParts
    const teeth=new T.InstancedMesh(gearGeo,gearMat,12)
    for(let j=0;j<12;j++){
     const a=j*circle/12
     teeth.setMatrixAt(j,new T.Matrix4().makeRotationZ(a).setPosition(-Math.sin(a)*8.27,Math.cos(a)*8.27,0))
    }
    ring.add(teeth)
   }
   ring.position.copy(p);ring.position.y+=4.5;ring.rotation.y=angle
   seals.push(ring);scene.add(ring)
  }
 }
 for(const [d,x,h,r] of [[2636,0,24,16],[2684,0,17,14],[2610,61,23,21],[2684,61,17,25],[2735,54,10,17],[2684,112,21,26]]){
  if(prop(d,x,-.25,'Research Drum',0,r/16,(h+.25)/24,r/16))continue
  at(d,x,h*.5-6,dark,r,h+12,r,'cylinder')
  for(const y of [h-7,h-1]){
   at(d,x,y,pearl,r+2,1.7,r+2,'cylinder')
   at(d,x,y+1.1,aqua,r+2,.5,r+2,'cylinder')
  }
  at(d,x,h-4,0x1595ab,r+.48,4,r+.48,'cylinder')
  at(d,x,h,amber,r,r*.44,r,'tree')
  for(const s of sides)at(d,x+s*3,h+3,pearl,.44,8,.44,'cylinder')
 }
 for(let j=0;j<2;j++){
  const d=j?2684:2636
  if(prop(d,32,11.885,'Transfer Tube',0,53/20.01))continue
  at(d,32,14.7,indigo,53,4.65,4.65,'cylinder',Math.PI/2)
  for(let i=8;i<56;i+=5)at(d,i,14.7,i%2?aqua:amber,5.4,.65,5.4,'cylinder',Math.PI/2)
 }
 // Sunken avenue. The central chips in the capitals mark the direction home.
 for(let d=length-296;d<length+205;d+=23)for(const s of sides){
  const {p}=point(d,17*s)
  if(!clear(p.x,p.z,1.91))continue
  const broken=rng()<.3,h=broken?3+rng()*5:12
  if(prop(d,17*s,-.38,'Avenue Beacon',0,1,broken?(h+.8)/15.08:1))continue
  at(d,17*s,h/2-3,stone,2,h+6,2,'cylinder')
  at(d,17*s,h,bronze,3.8,.89,3.8)
  if(!broken)at(d,17*s,h+1.5,aqua,1.7,2.4,1.7,'tree')
 }

 const arch=Array.from({length:15},(_,i)=>[12*Math.cos(Math.PI*i/14),12*Math.sin(Math.PI*i/14)])
 skin(300,620,arch,0x4abde8,.145)
 for(let i=0;i<=14;i+=2){
  const [x,y]=arch[i]
  skin(300,620,[[x,y],[x*.984,y*.984-.09]],0x93f6ff)
 }
 for(let d=300;d<=620;d+=16){
  if(prop(d,0,-.12,'Reef Arch'))continue
  for(let i=0;i<14;i++){
   const a=(i+.5)*Math.PI/14
   at(d,12*Math.cos(a),12*Math.sin(a),d===300||d===620?bronze:0x31758e,.53,2.84,.63,'box',a)
  }
  for(const s of sides)at(d,11*s,1.8,aqua,.45,1.48,1)
 }
 // A crack in the inspection gallery spills into the racing channel.
 const water=skin(457,586,[[-10.25,.11],[10.25,.11]],0x22edfc,.49)
 const {cut}=layout
 const pool=skin(cut+3,cut+157,[[-7.93,.115],[-1.7,.115]],0x3cdffd,.59)
 for(let d=cut;d<=cut+160;d+=16){
  if(prop(d,-11,-.1,'Gallery Marker',Math.PI/2))continue
  at(d,-11,2,stone,2.6,9,2.6,'cylinder')
  at(d,-11,6.6,bronze,3.5,.9,3.5)
  at(d,-10,3.7,aqua,.35,1.5,1.2)
 }
 for(const d of [495,497,500,504])at(d,-11.65,2.1,0x79f6fc,.17,5.6,.19,'box',-.28)
 // A split-open ocean liner. The hull has missing plates and a passage
 // between the load-bearing ribs, not a closed tunnel with a name on it.
 const {start,end}=course.sector
 for(const s of sides){
  skin(start,end,[[s*12,-8],[s*14,1.8],[s*15,3.4]],0x973b36)
  skin(start,end,[[s*15,3.4],[s*15.3,4]],pearl)
  for(const [a,b] of [[0,50],[73,135],[165,224],[240,300]]){
   skin(start+a,start+b,[[s*15.3,4],[s*16,13]],0x22405b)
   skin(start+a,start+b,[[s*16,12],[s*16,13]],bronze)
  }
  for(let i=0;i<300;i+=10){
   const d=start+i
   if(!prop(d,s*12.9,-2.4,'Liner Rib',s>0?0:Math.PI)){
    at(d,s*12.6,5.1,i%30?dark:0x985444,1.35,15,1.4,'box',-.1*s)
    at(d,s*13.4,11.9,bronze,.9,4.7,.95,'box',-.58*s)
    if(i%30===0)at(d,s*11.35,4,0xffc257,.65,1.8,.74)
   }
   if(i%50===0&&!prop(d+2,s*11,0,'Liner Drum Row',Math.PI/2))for(let j=0;j<3;j++)at(d+j*2,s*11,1,0x985444,1.75,2,1.7,'cylinder')
   if(i<45||i>74&&i<132||i>164&&i<222||i>242){
    for(let k=0;k<2;k++){
     if(prop(d+k*4,15.17*s,6.38,'Liner Porthole',-s*Math.PI/2))continue
     at(d+k*4,15.17*s,7.6,bronze,2.35,.86,2.35,'cylinder',Math.PI/2)
     at(d+k*4,15.17*s,7.6,aqua,1.76,.94,1.76,'cylinder',Math.PI/2)
    }
   }
  }
  for(let i=40;i<260;i+=5){
   if(!prop(start+i,11.6*s,13,'Upper Cabin Bay',s*Math.PI/2)){
    at(start+i,11.6*s,16,pearl,1,6,6)
    at(start+i,12.16*s,16.9,dark,.24,1.95,3.6)
   }
   if(i%20===0&&!prop(start+i,14*s,13.83,'Liner Lifeboat',Math.PI/2))at(start+i,14*s,15,0xf37e35,2.65,2.2,8.5,'tree')
  }
 }
 for(const [a,b] of [[0,122],[169,300]])skin(start+a,start+b,[[-16,13],[16,13]],0x535360)
 skin(start+40,start+260,[[-12,19],[12,19]],pearl)
 for(let d=start;d<=end;d+=10){
  if(prop(d,0,11.63,'Liner Light Beam'))continue
  at(d,0,12.55,0x814838,31,.99,1.46)
  at(d,0,11.95,0xffe6a3,5,.3,.78)
 }
 for(const i of [85,188,234]){
  if(prop(start+i,0,18.7,'Liner Funnel'))continue
  at(start+i,0,26,0xcd4834,10,15,10,'cylinder',-.2)
  at(start+i,1.7,34,dark,10.4,3.4,10.4,'cylinder',-.2)
 }

 // Bubbles, orbiting lights and procedural fallbacks share a dynamic batch.
 const body=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),new T.MeshBasicMaterial(),700)
 body.frustumCulled=false;scene.add(body)
 const pose=new T.Object3D(),color=new T.Color()
 let count=0,first=true
 function part(tint,x,y,z,w,h,l,yaw=0,roll=0,pitch=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,l)
  pose.rotation.set(pitch,yaw,roll,'YXZ');pose.updateMatrix()
  body.setMatrixAt(count,pose.matrix)
  if(first)body.setColorAt(count,color.set(tint))
  count++
 }
 const vents=[497,501,532,cut+21,cut+88,cut+130].map(d=>point(d,d<620?-9.2:-7.9).p)
 const shoals=[[256,-1],[1278,1],[1902,1],[2200,-1],[2664,-1]].map(([d,s])=>({d,s,...point(d,local(d,s))}))
 const school=formaInstances('atlantis',scene,'Amber Shoal Fish',shoals.length*14)
 const vessel=formaActor('atlantis',scene,'Atlantis Survey Sub',0,0,0,0,3.5,3.5,3.5)
 // Bind only the flexible extremities of the static library poses.
 function flex(actor,kind){
  if(!actor)return
  const bends=[]
  for(const {object} of actor.levels){
   const pos=object.geometry.attributes.position,vertices=[]
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
    const span=kind==='arms'?Math.hypot(x,z)-.63:kind==='fins'?Math.abs(x)-.53:-z-.7
    if(span<=0)continue
    const phase=kind==='arms'?Math.atan2(x,z)*3-span*3:-span
    vertices.push([j,x,y,z,span,phase])
   }
   bends.push({pos,vertices})
  }
  return time=>{
   for(const {pos,vertices} of bends){
    for(const [j,x,y,z,span,phase] of vertices){
     const delta=span*Math.sin(time+phase)
     if(kind==='tail')pos.setX(j,x+.26*delta)
     else pos.setY(j,y+(kind==='arms'?.22:.42)*delta)
    }
    pos.needsUpdate=true
   }
  }
 }
 const monster=formaActor('atlantis',scene,'Grotto Kraken',0,0,0,0,23,18,23)
 const wildlife=swimmers.map((_,i)=>i%2?
  formaActor('atlantis',scene,'Lagoon Manta',0,0,0,0,5,5,5):
  formaActor('atlantis',scene,'Reef Shark',0,0,0,0,4,4,4))
 const arms=flex(monster,'arms'),swim=wildlife.map((actor,i)=>flex(actor,i%2?'fins':'tail'))
 const sub=point(2660,32)
 return (time,distance=0)=>{
  count=0
  for(let i=0;i<seals.length;i++)seals[i].rotation.z=time*(i%2?.46:-.38)
  const yOrb=orb.y+12.75+.8*Math.sin(time*1.35)
  if(shrine)for(const ball of pearls){
   ball.position.y=(yOrb-orb.y)/11-1.156
   ball.rotation.y=time
  }
  else part(aqua,orb.x,yOrb,orb.z,9,9,9,time)
  for(let i=0;i<18;i++){
   const a=i*circle/18+time*.56
   part(i%2?amber:ivory,orb.x+6*Math.cos(a),yOrb+3*Math.sin(a),orb.z+5*Math.sin(a),1.2,1.2,1.2)
  }
  // These fish drift above the lane until the approaching cars scatter them.
  if(school)for(const mesh of school)mesh.count=0
  for(const {d,p,angle,s} of shoals){
   const gap=wrap(d-distance+length/2)-length/2
   const flee=T.MathUtils.smoothstep(gap,-122,-45)*(1-T.MathUtils.smoothstep(gap,8,90))
   for(let j=0;j<14;j++){
    const v=j*.74+time*1.7,u=j%4*2-3+Math.sin(v)+flee*4*s,w=j-7+Math.sin(v*.71)
    const x=p.x+u*Math.cos(angle)+w*Math.sin(angle),z=p.z-u*Math.sin(angle)+w*Math.cos(angle)
    const y=p.y+6.2+j%3+.58*Math.sin(v)+flee*(4+j%5)
    const yaw=angle-.38*Math.sin(v)-s*flee*.51
    if(school){
     const mesh=school[Math.abs(gap)<55?0:Math.abs(gap)<155?1:2]
     pose.position.set(x,y-.48,z);pose.scale.setScalar(2.1)
     pose.rotation.set(0,yaw+Math.PI+.09*Math.sin(7*v),0)
     pose.updateMatrix();mesh.setMatrixAt(mesh.count++,pose.matrix)
     continue
    }
    part(j%2?amber:aqua,x,y,z,.58,.96,2,yaw)
    part(j%2?ivory:jade,x+Math.sin(yaw)*1.1,y,z+Math.cos(yaw)*1.1,.2,1.1,.74,yaw+Math.sin(7*v)*.44)
   }
  }
  if(school)for(const mesh of school)mesh.instanceMatrix.needsUpdate=true
  // A survey sub shuttles between the roof of the lock and the outer lab.
  const u=time*.45,a=sub.angle+u
  const sx=sub.p.x+30*Math.sin(a),sy=sub.p.y+40+2.6*Math.cos(u*2),sz=sub.p.z+30*Math.cos(a)
  const yaw=a-Math.PI*.5
  if(!vessel){
   part(amber,sx,sy,sz,5.6,5.3,14,yaw)
   part(0x24dbff,sx-4.2*Math.sin(yaw),sy+.56,sz-4.2*Math.cos(yaw),4.3,4,6,yaw)
   part(pearl,sx,sy+2,sz,2,4,3,yaw)
   part(dark,sx,sy+4,sz,.59,3.8,.59)
   part(amber,sx,sy+6,sz,1.3,1.3,1.3)
   part(bronze,sx+7*Math.sin(yaw),sy,sz+7*Math.cos(yaw),.4,4,.5,yaw,time*8)
  }else{
   vessel.position.set(sx,sy-3,sz)
   vessel.rotation.set(0,yaw+Math.PI,.08*Math.sin(u),'YXZ')
  }
  water.position.y=.23+.22*Math.sin(time*.36)
  pool.position.y=.14+.12*Math.sin(time*.64)
  for(const v of vents)for(let k=0;k<11;k++){
   const t=(k*1.18+time*2)%12,r=.09+t*.023
   part(0x9feefb,v.x+Math.sin(k+t),v.y+t,v.z+Math.cos(t*2+k),r,r,r)
  }
  swimmers.forEach(({p,angle},i)=>{
   const t=time*.43+i*2,yaw=angle+Math.atan2(-Math.cos(t),Math.sin(t))
   const x=p.x+22*Math.sin(t+angle),y=p.y+23+2*Math.sin(2*t),z=p.z+22*Math.cos(t+angle)
   const animal=wildlife[i]
   if(animal){
    swim[i](t*(i%2?4:5))
    animal.position.set(x,y-(i%2?1.7:2.5),z)
    animal.rotation.set(.1*Math.cos(2*t),yaw+Math.PI+.1*Math.sin(t*5),.18*Math.sin(t*4),'YXZ')
    return
   }
   const fish=(c,a,b,d,w,h,l,roll=0,pitch=0)=>part(c,x+a*Math.cos(yaw)+d*Math.sin(yaw),y+b,z-a*Math.sin(yaw)+d*Math.cos(yaw),w,h,l,yaw,roll,pitch)
   if(i%2===0){
    fish(0x447190,0,0,0,3.9,3.8,16)
    fish(0xc4e4e6,0,-.8,-1,3.6,2.6,13)
    fish(0x33536c,0,2,0,.4,4,2.3,0,.56)
    const swing=Math.sin(t*5)
    fish(0x426580,swing,0,7,1.87,1.63,6)
    for(const s of sides){
     fish(0x112136,s*1.42,.15,-4.6,.42,.49,.5)
     fish(0x3d6682,s*2.5,-.4,-1,5,.48,2,-s*.27)
     fish(0x345775,swing*1.7,s*1.35,9.5,.75,4.2,1.6,0,s*.49)
    }
   }else{
    fish(0x1e4667,0,0,0,6,1.9,8)
    fish(0x97e2dd,0,-.53,0,5.5,1,7)
    fish(0x22576a,0,0,7,.35,.34,12)
    for(const s of sides){
     const a=Math.sin(t*4)*.66
     fish(0x22537c,s*(2+3*Math.cos(a)),3*Math.sin(a),0,8,1.2,4.8,s*a)
     fish(0x153851,s*1.25,0,-3.3,.74,.8,3.7)
    }
   }
  })
  const {x,y,z}=kraken,h=y+2.6*Math.sin(time*.65)
  if(!monster){
   part(0x93386a,x,h+3,z,27,34,27)
   part(0xbf4577,x,h-5,z,28,21,28)
   for(let j=0;j<8;j++){
    const a=j*circle/8
    if(j%2===0){
     part(0xffcb58,x+12.7*Math.sin(a),h-4,z+12.7*Math.cos(a),6,6,4,a)
     part(0x351634,x+14.1*Math.sin(a),h-4,z+14.1*Math.cos(a),1.6,4,2,a)
    }
    for(let k=0;k<21;k++){
     const b=a+.023*k*Math.cos(time*.7+j+k*.13),r=9+k*1.52,size=7-.23*k
     const u=x+r*Math.sin(b),v=z+r*Math.cos(b),w=h-7+Math.sin(k*.28+j+time)*k*.47
     part(0xbd497a,u,w,v,size,size,size*1.37,b)
     if(k%2===0)part(0xffac99,u,w-.45*size,v,size*.51,.98,size*.58,b)
    }
   }
  }else{
   monster.position.set(x,h-12,z)
   monster.rotation.y=.18*Math.sin(time*.7)
   arms(time*1.3)
   monster.scale.y=18+1.4*Math.sin(time*1.1)
  }
  body.count=count;body.instanceMatrix.needsUpdate=true
  if(first)body.instanceColor.needsUpdate=true
  first=false
 }
}
