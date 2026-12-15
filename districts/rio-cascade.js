import * as T from 'three'
import {point} from '../route.js'
import {rio} from '../rio-map.js'
import {mouth,source,riverZ,riverY,riverWidth} from '../rio-river.js'

export function cascade({scene,put,clear,heightAt,place}){
 const pos=[],rgb=[],idx=[],uv=[]
 const color=new T.Color(),cols=32
 let seed=814
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 let distance=0
 for(let x=mouth;x<=source;x++){
  const z=riverZ(x),y=riverY(x),w=riverWidth(x)
  distance+=Math.hypot(1,z-riverZ(x-1),y-riverY(x-1))
  const rapid=T.MathUtils.smoothstep(x,1016,1026)*(1-T.MathUtils.smoothstep(x,1034,1041))
  for(let j=0;j<=cols;j++){
   const k=2*j/cols-1,i=pos.length/3
   pos.push(x,y+.075*Math.sin(1.7*x+k*9),z+(w+5)*k)
   color.setHex(0x086788).lerp(new T.Color(0x28d9b8),Math.abs(k)*.97)
   color.lerp(new T.Color(0xa6fafa),rapid*(.59+.34*Math.sin(j*12.7)))
   rgb.push(...color.toArray());uv.push(distance,k)
   if(x>mouth&&j)idx.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1)
  }
  if(x%3===0)for(const side of [-1,1]){
   const v=z+side*(w+rand()*5-1),size=2+rand()*6
   if(!clear(x,v,size))continue
   const h=heightAt(x,v)
   if(x>1020&&x<1043)put(0x46534c,x,h-5,v+side*2,size*1.8,18,size*2,x,'tree')
   if(place?.('Tijuca Moss Rocks',x,h-.6*size,v,x,size/8,size/6,size/6))continue
   put(0x485c5d,x,h,v,size,size*1.35,size*1.4,x,'tree')
   put(0x458637,x,h+size*.46,v,size*.82,size*.54,size*1.15,x,'tree')
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const time={value:0}
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
  shader.uniforms.flowTime=time
  shader.vertexShader='varying vec3 stream;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n stream=vec3(uv,position.x);')
  shader.fragmentShader='varying vec3 stream; uniform float flowTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float v=stream.y;
   float u=stream.x+flowTime*5.+sin(v*12.+stream.x*.12);
   float falls=smoothstep(1017.,1025.,stream.z)*(1.-smoothstep(1034.,1038.,stream.z));
   float ripples=sin(u*1.9+v*31.+sin(u*.52+v*62.))*.4+sin(u*3.1-v*7.+cos(v*90.+stream.x))*.6;
   float foam=smoothstep(.86,1.,ripples)*.45+smoothstep(.68,.82,abs(v))*.38;
   float strands=sin(v*94.+sin(v*211.)+sin(u*.18))*.5+sin(v*217.+u*.16)*.5;
   float spray=smoothstep(.45,.94,strands+sin(u*.55+flowTime*5.+v*73.)*.38);
   diffuseColor.rgb+=vec3(.39,.66,.54)*foam+vec3(.045,.065,.09)*ripples;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.58,.76)+strands*.11+spray*.65,falls);
  `)
 }
 const mesh=new T.Mesh(geo,material)
 mesh.name='rio/river';scene.add(mesh)
 // Masonry abutments and beams support the existing racing surface.
 const [from,to]=rio.riverBridge
 for(let d=from;d<=to;d+=4){
  const {p,angle}=point(d)
  if(place?.('Tijuca Bridge Deck',p.x,p.y-1.91,p.z,angle))continue
  put(0x43545a,p.x,p.y-1.25,p.z,24,1.32,4.7,angle)
  for(const s of [-1,1]){
   const {p}=point(d,s*12.4)
   put(0x895335,p.x,p.y-.55,p.z,.8,1.14,4.6,angle)
   put(0xffbd5c,p.x,p.y+.77,p.z,.26,.18,4.55,angle)
   put(0x482d29,p.x,p.y+.35,p.z,.36,1.05,.36,angle)
  }
 }
 for(const d of [3378,3435]){
  const {p,angle}=point(d)
  if(!place?.('Tijuca Abutment',p.x,p.y-13.95,p.z,angle))put(0x5e5952,p.x,p.y-7,p.z,24,13.3,4,angle)
 }
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.5),new T.MeshBasicMaterial({color:0xe1fcf5}),150)
 spray.name='rio/spray'
 const dots=Array.from({length:spray.count},()=>[rand(),rand()*31-15.5,.4+rand()*.95])
 const tmp=new T.Object3D()
 scene.add(spray)
 function animate(t){
  time.value=t
  dots.forEach(([phase,z,size],i)=>{
   const a=(t*.69+phase)%1
   const x=1024-a*8+Math.sin(z*12)
   tmp.position.set(x,riverY(x)+size*7*a*(1-a),riverZ(x)+z)
   tmp.scale.set(2*size,size*(1-a),size)
   tmp.updateMatrix();spray.setMatrixAt(i,tmp.matrix)
  })
  spray.instanceMatrix.needsUpdate=true
 }
 animate(0);spray.computeBoundingSphere();spray.boundingSphere.radius+=10
 return animate
}
