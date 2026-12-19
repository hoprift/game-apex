import {formaScenery} from './sole-forma.js'
import {themesById,hex} from './expansion-colors.js'
import {buildDistrict} from './districts/index.js'
import {leipzigLight} from './districts/leipzig-light.js'
import {buildSole} from './sole.js'
import {blocks,islandWidth,roadPoint} from './route.js'
import {nightfall} from './sky.js'
import {sceneLife} from './scene-life.js'
import {attractions} from './attractions.js'
import {finishes} from './junction.js'
import {buildRoutes} from './adventure.js'
import {buildSector} from './sectors.js'
import {destinations} from './destinations.js'
import {landmarks} from './landmarks.js'
import {landscape} from './terrain.js'
import {raceEvents} from './events.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {box,car} from './car.js'
import {coastVerge} from './coast-terrain.js'
import {crossingBank,layout,forked,waterfront,gap,narrowing,extraWidth,course,length,point,biome,interior,inSector,halfWidth as w,jumps,rampLength} from './route.js'
import {propsAlongRoad} from './scenery.js'
import {staticBatch,sceneryDetail} from './scenery-lod.js'
import {roadTiles} from './road-geometry.js'
export function world(scene){
 const theme=themesById[course.id]
 const dividedRoad=blocks().length>0
 const sole=course.id==='sole'
 const roadside=formaScenery(course.id,scene)
 const heightAt=landscape(scene,roadside.place)
 buildRamps(scene)
 buildPads(scene,roadside.local)
 const n=Math.ceil(length/.95)
 const road=roadTiles(scene)
 const samples=Array.from({length:n+1},(_,i)=>point(length*i/n))
 function strip(l,r,h,k,color,repeat=1,inside=false,u0=0,u1=1){
  if(dividedRoad&&!inside&&l<0&&r>0){
   strip(l,0,h,k,color,repeat,false,0,.5)
   strip(0,r,h,k,color,repeat,false,.5,1)
   return
  }
  const vertices=[],uv=[],indices=[]
  samples.forEach(({p,right,up},i)=>{
   const extra=extraWidth(i*length/n),trim=narrowing(i*length/n)
   const offset=dividedRoad?Math.sign(l+r)*islandWidth(i*length/n):0
   for(let a of [l,r])vertices.push(...p.clone().addScaledVector(right,offset+(a>0?a+extra-trim:a<0?a+trim:0)).addScaledVector(up,a===l?h:k).toArray())
   uv.push(u0,i/n*repeat,u1,i/n*repeat)
   const j=i*2
   const hidden=l*r>0&&(interior(i*length/n)||l*layout.side>0&&forked((i-.5)*length/n))
   if(i&&!hidden&&!gap((i-.5)*length/n)&&inSector((i-.5)*length/n)===inside)indices.push(j-2,j-1,j,j,j-1,j+1)
  })
  road.add(2,vertices,indices,uv,color)
 }
 const asphalt=document.createElement('canvas');asphalt.width=asphalt.height=1024
 const c=asphalt.getContext('2d')
 const g=c.createLinearGradient(0,0,1024,0)
 const surfaces={
  sole:['#ffe0a2','#957567','#585562','#69626a'],
  alpine:['#d4faff','#80adca','#426688','#5a7c9a'],
  mesa:['#ffc46b','#ab6240','#683e37','#824e3f'],
  port:['#765ac9','#282243','#171c36','#252f50'],
  dubai:['#ffbb57','#67514e','#37374a','#48485a'],
  sakura:['#ff9da7','#734c62','#383548','#494762'],
  lava:['#ff5922','#7c2822','#251e2f','#362738'],
  hawaii:['#53efff','#1e7283','#2c495c','#375769'],
  moon:['#68faff','#53627b','#20273d','#343c56'],
  savanna:['#f0ab54','#bb6934','#a85a32','#d58442']
 }
 const colors=theme?[theme.light,theme.rail,theme.road,theme.road].map(hex):surfaces[course.id]
 const stops=colors?[...colors,...colors.slice(0,3).reverse()]:['#ff2075','#824663','#3e204b','#303954','#343f59','#39465e','#343f59','#303954','#352252','#224579','#27ccff']
 stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
 c.fillStyle=g;c.fillRect(0,0,1024,1024)
 for(let i=0;i<170000;i++){
  c.fillStyle=Math.random()>.57?'#f0aaff12':'#06021d36'
  c.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*7,Math.random()*2.5)
 }
 if(course.zone===9||course.zone===2){
  c.fillStyle='#401a1129'
  for(const x of [133,391,648,896])for(const offset of [-46,46]){
   for(let y=0;y<1024;y+=16)c.fillRect(x+offset+Math.sin(y*Math.PI/512)*4,y,23,11)
  }
 }else if(course.zone===8||course.zone===6){
  c.fillStyle='#ffd479'
  for(const x of [502,522])c.fillRect(x-4,0,8,1024)
 }else{
  c.fillStyle='#ffdeffbc'
  for(const i of [341,683])c.fillRect(i-4,0,8,325)
 }
 const map=new T.CanvasTexture(asphalt);map.colorSpace=T.SRGBColorSpace;map.wrapT=T.RepeatWrapping;map.anisotropy=8
 strip(-w,w,0,0,map,Math.round(length/13))

 const wind={value:0}
 if(course.zone!==15&&course.id!=='savanna'&&course.water!=null){
  const sea=box(scene,course.water,425,theme?-3.25:-2.3,0,2000,.5,2000)
  if(course.id==='dubai')sea.material.onBeforeCompile=shader=>{
   shader.uniforms.wind=wind
   shader.vertexShader='varying vec2 bay;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bay=position.xz;
   `)
   shader.fragmentShader='uniform float wind; varying vec2 bay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float drift=sin(bay.x*.074+bay.y*.13+wind*.4);
    float swell=sin(bay.y*.28+sin(bay.x*.18)+wind*.65+drift*2.);
    float ripple=sin(bay.y*2.7+bay.x*.4+swell*3.+wind*1.6)+sin(bay.x*.86-bay.y*1.9-wind+3.*drift);
    float glint=smoothstep(1.78,1.99,ripple)*smoothstep(-.4,.95,drift)*(1.-smoothstep(.2,1.6,fwidth(bay.y)));
    diffuseColor.rgb=mix(vec3(.006,.22,.33),diffuseColor.rgb,.56+.22*swell+.08*ripple);
    diffuseColor.rgb+=glint*vec3(.31,.28,.19);
   `)
  }
 }
 // The terrain follows the road elevation, then drops to the water.
 for(const s of [-1,1]){
  const verts=[],colors=[],faces=[]
  const widths=[w,w+1,w+4,w+7,w+10,w+14]
  const N=widths.length
  samples.forEach(({p,angle,right},i)=>{
   const d=i/n*length,zone=biome(d)
   const water=s===1&&waterfront(d)
   widths.forEach((width,j)=>{
    const a=(width-narrowing(d)+(theme?islandWidth(d):0))*s+(s>0?extraWidth(d):0)
    const hill=Math.sin(d*.079+j)*.5+Math.cos(d*.145)*.45
    const y=water&&j>=(zone===5?3:2)?-2.5:p.y+right.y*a-.065-(j===5?2.8:j===4?.38:0)
    verts.push(p.x+a*Math.cos(angle),y,p.z-a*Math.sin(angle))
    const color=new T.Color(theme?theme.ground:sole?(p.x<265?0xd4ad80:0x9ca34c):[0x63c653,0xdce9f7,0xd88c55,0x419755,0x45495b,0xf7ca88,0x649e50,0x39263a,0xffdb91,0xdfa341,0x9396a4][zone])
    if(course.id==='coast2')color.setHex(coastVerge(d,s,j,water))
    if(course.id==='cairo'&&p.x>520){
     const paving=p.x<650?0xecd4b0:p.z< -105?0xe2a47a:0xc2bbb5
     color.setHex(j===0?0x6a6362:j===1||j===4?0xffe6bc:paving)
     if(i%5===0)color.multiplyScalar(.79)
    }
    color.multiplyScalar(.84+.19*hill+(j%2)*.12)
    colors.push(...color.toArray())
    const k=i*N+j
    const paved=course.id==='leipzig'||sole&&p.x<235&&Math.abs(p.z)<412||
     course.riverBridges?.some(([start,end])=>d>=start&&d<=end)||
     course.riverBridge&&d>=course.riverBridge[0]&&d<=course.riverBridge[1]
    if(i&&j&&!paved&&!gap(d)&&!(zone===5&&crossingBank(d))&&!inSector(d)&&!inSector(d-length/n))faces.push(k-N-1,k-N,k,k-N-1,k,k-1)
   })
  })
  road.add(N,verts,faces,colors)
 }
 const props=new T.Group()
 if(theme)for(const {center,span} of blocks()){
  // Follow the same cross sections as the two drivable strips, including on slopes.
  const verts=[],colors=[],faces=[]
  for(let i=0;i<=span*2;i++){
   const d=center-span+i,r=islandWidth(d),{p,right}=point(d)
   const edge=Math.min(.32,r*.4)
   const row=[[-r,.01],[-r,.23],[-r+edge,.23],[r-edge,.23],[r,.23],[r,.01]]
   for(const [j,[x,h]] of row.entries()){
    const k=verts.length/3
    verts.push(p.x+x*right.x,p.y+h,p.z+x*right.z)
    const color=(j===2||j===3)?theme.soil:(i%6<3?theme.light:theme.rail)
    colors.push(...new T.Color(color).toArray())
    if(i&&j)faces.push(k-7,k-1,k,k-7,k,k-6)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces)
  scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  for(const s of [-1,1])for(const lead of [18,32]){
   const g=new T.Group(),{p,q}=point(center-span-lead,s*4)
   props.add(g);g.position.copy(p);g.quaternion.copy(q);g.rotateY(-s*.36)
   if(roadside.local(g,'Fork Direction Arrow',0,.03))continue
   box(g,0xfff3cf,0,.043,0,.3,.03,3)
   for(const a of [-1,1])box(g,0xfff3cf,a*.52,.043,-.93,.31,.03,1.58).rotation.y=a*.77
  }
 }
 const startWidth=w-narrowing(0)
 for(let row=0;row<2;row++)for(let i=0;i<34;i++){
  box(props,(row+i)%2?0x17142a:0xffeafa,(i-16.5)*startWidth/17+point(0).p.x,.022,point(0).p.z-2.45+row*.55,startWidth/17,.01,.55)
 }
 for(let s of [-1,1]){
  const neon=theme?theme.light:sole?0xffcd54:course.zone===8?(s===1?0x33ffff:0xff5463):course.zone===9?(s===1?0xffb52b:0xff5926):course.zone===7?(s===1?0xffaf20:0xff4512):course.zone===6?(s===1?0xff779e:0xffceac):course.zone===5?(s===1?0x4effee:0xffbc41):s===1?0x46efff:0xff1570
  strip(s*(w-0.34),s*(w-0.21),.018,.018,0xffdfff)
  strip(s*(w-0.04),s*(w+0.33),.012,.012,neon)
  if(sole)continue
  if(theme){strip(s*w,s*(w+.15),0,.46,theme.rail);strip(s*w,s*(w+.15),.46,.56,theme.light);continue}
  strip(s*(w+0.36),s*(w+0.37),0,.68,0x190f30)
  strip(s*(w+0.35),s*(w+0.34),.54,.67,neon)
  strip(s*(w+0.34),s*(w+0.33),.17,.22,neon)
  for(let d=0;d<length;d+=6){
   if(interior(d)||inSector(d)||gap(d)||forked(d)||s>0&&extraWidth(d))continue
   const {p,angle}=point(d,s*(w+0.49-narrowing(d)))
   box(props,0x100d22,p.x,p.y+.37,p.z,.32,.82,.39).rotation.y=angle
   if(d%24===0){
    const {p}=point(d,s*(w+1.15-narrowing(d)))
    box(props,0x161027,p.x,p.y+1.58,p.z,.17,3.16,.17)
    box(props,neon,p.x,p.y+2.34,p.z,.19,1.69,.19)
   }
  }
 }
 const sector=buildSector(scene,props,strip,roadside.local)
 road.finish()
 const animate=theme?null:sole?buildSole(scene,heightAt):propsAlongRoad(props,scene,heightAt)
 const special=theme||sole?null:destinations(props,scene,heightAt,roadside.local)
 const transit=theme||sole?null:landmarks(props,scene,roadside.local)
 const routes=buildRoutes(scene,props,roadside.local)
 const events=raceEvents(scene,props,roadside.local)
 const district=buildDistrict(scene,props,heightAt)
 const live=theme?null:attractions(scene,props,roadside.local),life=sceneLife(scene,car)
 props.updateMatrixWorld()
 // Batch by location so the renderer can cull distant scenery.
 const groups=new Map(),boxes=new Map()
 props.traverse(o=>{
  if(!o.isMesh)return
  const key=(o.userData.frond?'palm':o.userData.neon?'light':'')+Math.floor(o.matrixWorld.elements[12]/120)+','+Math.floor(o.matrixWorld.elements[14]/120)
  if(o.geometry.type==='BoxGeometry'&&!o.userData.frond&&!o.userData.neon){
   const {width,height,depth}=o.geometry.parameters
   if(width>0&&height>0&&depth>0&&o.matrixWorld.determinant()>0){
    if(!boxes.has(key))boxes.set(key,[])
    const matrix=o.matrixWorld.clone().scale(new T.Vector3(width,height,depth))
    boxes.get(key).push([matrix,o.material.color])
    return
   }
  }
  if(!groups.has(key))groups.set(key,[])
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  const colors=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.deleteAttribute('uv');groups.get(key).push(geo.applyMatrix4(o.matrixWorld))
 })
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 const neon=new T.MeshBasicMaterial({vertexColors:true})
 const palm=material.clone()
 palm.onBeforeCompile=shader=>{
  shader.uniforms.wind=wind
  shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float gust=sin(position.x*.13+position.z*.17+wind*2.);
   transformed.x+=.26*gust;
   transformed.y+=.16*cos(wind*3.+position.x*.51+position.z*.34);
  `)
 }
 for(const [key,list] of groups)scene.add(new T.Mesh(mergeGeometries(list),key.startsWith('palm')?palm:key.startsWith('light')?neon:material))
 const unitBox=new T.BoxGeometry(),painted=new T.MeshLambertMaterial({flatShading:true})
 for(const items of boxes.values())scene.add(staticBatch(unitBox,painted,items))
 if(course.id==='leipzig')leipzigLight(scene)
 const drawRoadside=roadside.finish()
 const detail=sceneryDetail(scene)
 return (dt,time,d,camera,driver,laps=1,reaction)=>{
  detail(camera)
  drawRoadside(camera)
  const clock=driver?.time??time
  if(course.zone===0)neon.color.setScalar(.6+nightfall(clock)*1.8)
  district?.(clock,d,camera)
  wind.value=clock
  live?.(clock,d);life(clock,d,laps)
  routes(time,driver);sector(time,driver);special?.(dt);transit?.(dt);animate?.(dt,d,camera);events(dt,time,d,camera,reaction)
 }
}

function buildRamps(scene){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=1024
 const c=canvas.getContext('2d')
 const [floor,rail,light]=finishes[course.id].map(n=>'#'+n.toString(16).padStart(6,'0'))
 c.fillStyle=floor;c.fillRect(0,0,512,1024)
 for(let y=0;y<1024;y+=32){
  c.fillStyle=rail;c.fillRect(0,y,512,3)
  for(const x of [0,476]){
   c.fillStyle=y%64?light:'#fff5da';c.fillRect(x,y,36,32)
  }
 }
 for(let y=140;y<1024;y+=245){
  c.beginPath();c.moveTo(70,y+80);c.lineTo(256,y-70);c.lineTo(442,y+80)
  c.strokeStyle='#151f34';c.lineWidth=54;c.stroke()
  c.strokeStyle=light;c.lineWidth=36;c.stroke()
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const deck=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide})
 for(const lip of jumps){
  const vertices=[],uv=[],faces=[]
  for(let i=0;i<=40;i++){
   const t=i/40,d=lip-rampLength*(1-t)
   for(const side of [-1,1]){
    const {p}=point(d,side*(w+.3-narrowing(d)))
    vertices.push(p.x,p.y+.02+1.6*t*t,p.z)
    uv.push((side+1)/2,t)
   }
   const j=i*2
   if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces)
  scene.add(new T.Mesh(geo,deck))
 }
}

import {pads} from './pads.js'
function buildPads(scene,model){
 for(const effect of [-1,1]){
  const name=effect>0?'Circuit Boost Pad':'Circuit Slow Pad'
  const frame=new T.Group()
  let placed=false
  for(const [d,x,type] of pads){
   if(type!==effect)continue
   const {p,q,up}=roadPoint(d,x)
   frame.position.copy(p).addScaledVector(up,.04)
   frame.quaternion.copy(q)
   placed=model?.(frame,name)
   if(!placed)break
  }
  if(placed)continue
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=384
  const c=canvas.getContext('2d')
  c.fillStyle=effect>0?'#00ffac':'#ff421c'
  c.fillRect(0,0,256,384)
  c.fillStyle=effect>0?'#006465':'#970d38'
  c.fillRect(10,10,236,364)
  c.strokeStyle='white';c.lineWidth=28
  for(let y=85;y<350;y+=106){
   c.beginPath();c.moveTo(48,y+effect*32);c.lineTo(128,y-effect*32);c.lineTo(208,y+effect*32);c.stroke()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const material=new T.MeshBasicMaterial({map})
  for(const [d,x,type] of pads){
   if(type!==effect)continue
   const {p,q,up}=roadPoint(d,x)
   const pad=new T.Mesh(new T.PlaneGeometry(2.85,4.8),material)
   pad.position.copy(p).addScaledVector(up,.058)
   pad.quaternion.copy(q);pad.rotateX(-Math.PI/2)
   scene.add(pad)
  }
 }
}


