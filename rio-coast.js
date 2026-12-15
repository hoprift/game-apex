import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {formaActor} from './sole-forma.js'
import {palm} from './vegetation.js'
import {shoreline,sugarloaf,urca} from './rio-terrain.js'

const ivory=0xfff4d5,slate=0x203044,lemon=0xffc814
function shape(group,geometry,color,x,y,z){
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color,flatShading:true}))
 mesh.position.set(x,y,z);group.add(mesh)
 return mesh
}
export function rioPalm(){
 const g=new T.Group()
 palm(g,shape,7.3)
 return g
}
export function rioParasol(tint=0xf63851){
 const g=new T.Group()
 shape(g,new T.CylinderGeometry(.039,.051,2.52,7),ivory,0,1.21,0)
 const sector=Math.PI/5
 for(let j=0;j<10;j++){
  const color=j%2?ivory:tint
  const panel=new T.CylinderGeometry(.07,1.62,.65,2,1,true,sector*j,sector)
  shape(g,panel,color,0,2.15,0).material.side=T.DoubleSide
  const a=sector*(j+.5)
  shape(g,new T.BoxGeometry(.98,.19,.09),color,Math.sin(a)*1.54,1.75,Math.cos(a)*1.54).rotation.y=a
 }
 shape(g,new T.SphereGeometry(.094,8,5),tint,0,2.5,0)
 return g
}
export function rioGondola(){
 const g=new T.Group()
 const box=(color,x,y,z,w,h,d)=>shape(g,new T.BoxGeometry(w,h,d),color,x,y,z)
 for(const [color,y,w,h,d] of [[slate,-5,2.9,.26,4.3],[lemon,-4.47,3.2,.88,4.6],[0x185270,-3.25,3,1.65,4.45],[ivory,-2.36,3.23,.2,4.64],[slate,-2.18,2.16,.19,2.44],[slate,-1, .2,2,.19],[ivory,0,.4,.32,1.65]]){
  box(color,0,y,0,w,h,d)
 }
 for(const s of [-1,1]){
  for(let j=-2;j<=2;j++)box(ivory,s*1.51,-3.25,j*1.08,.09,1.62,.09)
  for(const x of [-.57,.57])box(ivory,x,-3.25,s*2.23,.089,1.62,.09)
  box(slate,0,-.04,.61*s,.57,.45,.32)
 }
 return g
}

// Bake the coloured parts once, then instance complete models along the beach.
function bake(group){
 group.updateMatrixWorld()
 const parts=[]
 group.traverse(mesh=>{
  if(!mesh.isMesh)return
  const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
  g.applyMatrix4(mesh.matrixWorld)
  g.deleteAttribute('uv')
  const rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)mesh.material.color.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
 })
 return mergeGeometries(parts)
}

function waterfront({scene,put,clear,heightAt,place:asset}){
 let seed=1926
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const hues=[0xf63851,lemon,0x0981ff,0x00b990]
 const matrices=Array.from({length:1+hues.length},()=>[])
 const tmp=new T.Object3D()
 function place(i,x,z,scale){
  tmp.position.set(x,heightAt(x,z),z);tmp.rotation.y=rand()*6.28;tmp.scale.setScalar(scale)
  if(asset?.(i?'Copacabana Parasol':'Rio Coconut Palm',x,tmp.position.y,z,tmp.rotation.y,scale,scale,scale))return
  tmp.updateMatrix();matrices[i].push(tmp.matrix.clone())
 }
 for(let z=-252;z<282;z+=10+rand()*10){
  const x=-31+rand()*4
  if(clear(x,z,5)&&heightAt(x,z)<.7)place(0,x,z,.75+rand()*.65)
  for(let j=0;j<3;j++){
   const u=x-7-j*9,v=z+rand()*7
   if(u<shoreline(v)+7||heightAt(u,v)>0||rand()<.22)continue
   const c=Math.floor(rand()*hues.length)
   place(c+1,u,v,.82+rand()*.29)
   for(const a of [-1,1]){
    const y=heightAt(u,v+a*.75)+.027
    if(!asset?.('Copacabana Beach Towel',u,y,v+a*.75,a>0?0:Math.PI))
     put(a===1?ivory:hues[c],u,y+.028,v+a*.75,2,.055,.86,0)
   }
  }
 }
 matrices.forEach((items,i)=>{
  if(!items.length)return
  const mesh=new T.InstancedMesh(bake(i?rioParasol(hues[i-1]):rioPalm()),paint,items.length)
  items.forEach((m,j)=>mesh.setMatrixAt(j,m))
  mesh.name=i?'rio/parasol':'rio/palm'
  scene.add(mesh)
 })
 // Copacabana's two-tone calçada. The wave direction follows the ocean.
 put(0xba9d76,-22.6,-.85,5,8.81,1.58,460)
 const step=460/47
 if(asset?.('Copacabana Wave Paving',-22.6,-.365,-225+step/2,Math.PI/2,step/9.81748)){
  for(let i=1;i<47;i++)asset('Copacabana Wave Paving',-22.6,-.365,-225+(i+.5)*step,Math.PI/2,step/9.81748)
  return
 }
 const pos=[],rgb=[],idx=[]
 for(let j=0;j<10;j++){
  for(let k=0;k<=920;k++){
   const z=-225+k*.5,i=pos.length/3
   for(const n of [j,j+1]){
    const x=-27+n*.88+(n>0&&n<10?.63*Math.sin(z*.64):0)
    pos.push(x,-.035,z)
    rgb.push(...new T.Color(j%2?slate:ivory).toArray())
   }
   if(k)idx.push(i-2,i,i-1,i-1,i,i+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx)
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})))
}

function ocean({scene,put,place}){
 const geo=new T.BufferGeometry(),pos=[],rgb=[],idx=[]
 const bands=[[100,0x69c5af],[0,0x69c5af],[-14,0x389da6],[-65,0x36688b],[-190,0x514b86],[-1600,0x6a5386]]
 const n=bands.length
 for(let z=-1450;z<=1450;z+=5)for(const [dx,color] of bands){
  const i=pos.length/3
  pos.push(shoreline(z)+dx,-3,z)
  rgb.push(...new T.Color(color).multiplyScalar(.98+.025*Math.cos(z*.27+dx)).toArray())
  if(i>=n&&i%n)idx.push(i-n-1,i-n,i,i-n-1,i,i-1)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx)
 const water=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true}))
 const tide={value:0}
 water.material.onBeforeCompile=shader=>{
  shader.uniforms.tide=tide
  shader.vertexShader='varying vec3 surface;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n surface=position;')
  shader.fragmentShader='varying vec3 surface; uniform float tide;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 eye=normalize(cameraPosition-surface);
   float crossWave=dot(surface.xz,vec2(.746,-.665));
   float along=dot(surface.xz,vec2(.665,.746));
   float wave=sin(along*4.+sin(crossWave*.68+tide)+tide*2.)*.55+
     sin(along*2.7+crossWave*.19-tide)*.35;
   float glow=pow(max(0.,dot(normalize(eye.xz),vec2(.665,.746))),48.);
   float glint=smoothstep(.35,.76,wave)*glow;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.32,.09),glow*.52)
    +vec3(1.,.77,.35)*glint+vec3(.035,.015,.025)*(wave+.9);
  `)
 }
 water.name='rio/ocean';scene.add(water)
 // Three overlapping wave fronts break over the shallow shelf.
 const crests=[]
 for(let j=0;j<3;j++){
  const g=new T.BufferGeometry(),pos=[],idx=[]
  for(let z=-258;z<351;z++){
   const x=shoreline(z)+Math.sin(z*.12+j)*1.25, i=pos.length/3
   const width=.36+.39*Math.cos(z*.24+j)+.21*Math.sin(z*.8)
   pos.push(x,-2.95,z,x+Math.max(0,width),-2.95,z)
   if(i)idx.push(i-2,i,i-1,i-1,i,i+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
  const surf=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}))
  scene.add(surf);crests.push(surf)
 }
 // Sailboats anchored outside the surf line.
 const sails=[],colors=[]
 for(const [x,z,c] of [[-123,76,lemon],[-171,97,0xff374c],[-164,-73,0xff741a],[-281,-14,0x58eeaa],[-119,222,0x0080ff]]){
  if(place?.('Guanabara Twin Sail',x,-3.78,z,Math.PI/2))continue
  put(ivory,x,-3,z,3.3,1.63,9.3,0,'tree')
  put(slate,x,1.8,z,.13,10,.13)
  sails.push(x,-1,z,x,6.6,z,x,-1,z+4,x,-1,z-.4,x,5,z-.4,x,-1,z-3.1)
  for(const color of [c,ivory])for(let i=0;i<3;i++)colors.push(...new T.Color(color).toArray())
 }
 if(sails.length){
  const cloth=new T.BufferGeometry()
  cloth.setAttribute('position',new T.Float32BufferAttribute(sails,3))
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  scene.add(new T.Mesh(cloth,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 return time=>crests.forEach((wave,j)=>{
  tide.value=time
  const t=(time*.12+j/3)%1
  wave.position.x=-16+18*t
  wave.material.opacity=.93*Math.sin(t*Math.PI)
 })
}

function cableway({scene,put,heightAt,place}){
 const bottom=new T.Vector3(urca[0],heightAt(...urca)+9,urca[1])
 const top=new T.Vector3(sugarloaf[0],heightAt(...sugarloaf)+18,sugarloaf[1])
 const yaw=Math.atan2(top.x-bottom.x,top.z-bottom.z)
 const across=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw))
 const position=(t,side)=>{
  const p=bottom.clone().lerp(top,t).addScaledVector(across,side*3.1)
  p.y-=26*t*(1-t)
  return p
 }
 for(const p of [top,bottom]){
  if(place?.('Urca Cable Station',p.x,p.y-22.5,p.z,yaw))continue
  put(0x76807e,p.x,p.y-14,p.z,16,17,14,yaw)
  put(ivory,p.x,p.y-5.8,p.z,17,.64,15,yaw)
  put(lemon,p.x,p.y+1,p.z,17,1.2,15,yaw)
  for(const s of [-1,0,1])put(slate,p.x+s*6.8*across.x,p.y-2.5,p.z+s*6.8*across.z,.55,6,.55,yaw)
 }
 const cabins=[]
 let geometry
 const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 for(const side of [-1,1]){
  const points=Array.from({length:26},(_,j)=>position(j/25,side))
  const cable=new T.TubeGeometry(new T.CatmullRomCurve3(points),25,.099,4)
  scene.add(new T.Mesh(cable,new T.MeshBasicMaterial({color:slate})))
  let cabin=new T.Group()
  if(!formaActor('rio',cabin,'Sugarloaf Gondola',0,-5.13))
   cabin=new T.Mesh(geometry??=bake(rioGondola()),paint)
  cabin.name='rio/bondinho';cabin.rotation.y=yaw
  scene.add(cabin);cabins.push(cabin)
 }
 const update=time=>cabins.forEach((cabin,j)=>{
  const side=j*2-1,t=.5+side*.495*Math.sin(time*.15)
  cabin.position.copy(position(t,side))
 })
 update(0)
 return update
}

export function rioCoast(ctx){
 waterfront(ctx)
 const surf=ocean(ctx),gondolas=cableway(ctx)
 return time=>{surf(time);gondolas(time)}
}
