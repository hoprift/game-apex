import {formaAssets} from './forma-assets.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Static workshop. Bake the props into one vertex-coloured mesh per material.
export function workshop(stage){
 stage.background=new T.Color(0x171e2b)
 stage.fog=new T.Fog(0x142034,8,28)
 stage.add(new T.HemisphereLight(0xfffaff,0x8997ff,1.8))
 for(const [x,z,color] of [[4,4,0xffeeee],[-5,-4,0x87ceff]]){
  const light=new T.DirectionalLight(color,2.4)
  light.position.set(x,5,z);stage.add(light)
 }
 const assets=formaAssets('workshop')
 if(assets&&pit(stage,assets))return
 const parts=[],lights=[]
 const steel=0x323d4d,dark=0x10141b,red=0xc30e36,silver=0x99a6b5
 function add(geo,color,x,y,z,lit=false){
  const g=geo.toNonIndexed(),rgb=new T.Color(color)
  const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
  for(let i=0;i<colors.count;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
  g.setAttribute('color',colors)
  g.translate(x,y,z)
  ;(lit?lights:parts).push(g)
 }
 function box(color,x,y,z,w,h,d,lit=false){
  add(new T.BoxGeometry(w,h,d),color,x,y,z,lit)
 }
 // Painted service bay on a lightly mottled epoxy floor.
 const tile=document.createElement('canvas')
 tile.width=tile.height=256
 const ctx=tile.getContext('2d')
 ctx.fillStyle='#565e68';ctx.fillRect(0,0,256,256)
 for(let i=0;i<18000;i++){
  ctx.fillStyle=i%2?'#ffffff0a':'#00000012'
  ctx.fillRect(Math.random()*256,Math.random()*256,2,2)
 }
 ctx.strokeStyle='#363e48';ctx.strokeRect(0,0,256,256)
 const map=new T.CanvasTexture(tile)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(12,12)
 const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshPhongMaterial({map,specular:0x242833,shininess:18}))
 floor.rotation.x=-Math.PI/2;stage.add(floor)
 for(const s of [-1,1]){
  box(0xe4e8ec,s*2.15,.003,0,.065,.005,7)
  for(const end of [-1,1]){
   box(0xe4e8ec,s*1.72,.003,end*3.5,.92,.005,.07)
   for(let j=0;j<5;j++)box(0xffaf26,s*2.36,.003,end*(3.4-j*.22),.22,.005,.11)
  }
  box(steel,s*9,4,0,.2,8,22)
  box(red,s*8.88,1.65,0,.04,.22,22)
  for(let z=-9;z<=9;z+=3){
   box(dark,s*8.7,4,z,.4,8,.35)
   box(0xe1f6ff,s*8.47,2.6,z,.07,3,.12,true)
  }
  for(const z of [-6,0,6]){
   box(dark,s*8.84,3.55,z,.15,2.6,5.4)
   for(let j=-2;j<=2;j++)box(0x66849a,s*8.72,3.55,z+j, .12,2.4,.94,true)
  }
 }
 box(dark,0,8,0,18,.2,22)
 for(let z=-9;z<=9;z+=3){
  box(steel,0,7.6,z,18,.35,.3)
  for(const x of [-4,4])box(0xf1fbff,x,7.38,z,5,.06,.36,true)
 }
 for(const s of [-1,1]){
  box(steel,0,4,s*10.8,18,8,.25)
  box(dark,0,2.6,s*10.55,7.6,5.2,.3)
  for(let j=0;j<16;j++)box(0x455061,0,.16+j*.31,s*10.34,7,.29,.12)
  box(red,0,5.55,s*10.4,18,.4,.25)
  for(const x of [-5.6,5.6]){
   // Tool chests, drawer pulls, backboards and inspection lamps.
   box(dark,x,1.6,s*10,3.35,3.2,.4)
   box(red,x,.72,s*9.52,3.2,1.35,1)
   box(silver,x,1.44,s*9.5,3.35,.1,1.1)
   for(let j=0;j<6;j++){
    box(dark,x,.21+j*.2,s*9,3.08,.04,.04)
    box(silver,x,.27+j*.2,s*8.97,1.25,.04,.04)
   }
   for(let j=0;j<10;j++)box(silver,x-1.28+j*.28,2.48,s*9.76,.08,.36+j*.055,.08)
   box(0xfff8dd,x,3.15,s*9.65,3.2,.08,.4,true)
   for(let j=0;j<4;j++){
    const y=.18+j*.36
    add(new T.CylinderGeometry(.56,.56,.34,32),dark,x,y,s*7.9)
    add(new T.CylinderGeometry(.565,.565,.025,32),j===2?0xefaa21:steel,x,y,s*7.9)
   }
  }
  const sign=document.createElement('canvas')
  sign.width=1024;sign.height=160
  const p=sign.getContext('2d')
  p.fillStyle='#131925';p.fillRect(0,0,1024,160)
  p.font='italic 900 108px Arial';p.textAlign='center'
  p.fillStyle='#fff';p.fillText('PIT',255,119)
  p.fillStyle='#ff2555';p.fillText('BOX',545,119)
  p.fillStyle='#fff';p.fillText(s>0?'01':'02',895,119)
  const label=new T.CanvasTexture(sign);label.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.PlaneGeometry(6.4,1),new T.MeshBasicMaterial({map:label}))
  board.position.set(0,2.7,s*10.22);board.rotation.y=s>0?Math.PI:0;stage.add(board)
 }
 stage.add(new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true})),
  new T.Mesh(mergeGeometries(lights),new T.MeshBasicMaterial({vertexColors:true})))
}
// Batch the repeating architectural bays and equipment by model.
function pit(stage,assets){
 const placements=new Map()
 function place(name,x,y,z,yaw=0,sx=1,sy=1,sz=1){
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.set(sx,sy,sz);obj.updateMatrix()
  if(!placements.has(name))placements.set(name,[])
  placements.get(name).push(obj.matrix)
 }
 for(const x of [-8,0,8])for(const z of [-8,0,8])place('Pit Epoxy Floor Section',x,-.139,z)
 place('Pit Service Bay',0,-.029,0)
 for(const s of [-1,1]){
  const yaw=s>0?Math.PI:0,side=-s*Math.PI/2
  for(const z of [-8.25,-2.75,2.75,8.25])place('Pit Sidewall Bay',s*9,0,z,side,5.5/6)
  for(const z of [-6,0,6])place('Pit Window Bank',s*8.59,2.21,z,side)
  for(let z=-9;z<=9;z+=3)place('Pit Strip Light Post',s*8.34,0,z,side)
  for(const x of [-6,0,6])place('Pit Sidewall Bay',x,0,s*10.91,yaw)
  place('Pit Roller Door',0,0,s*10.27,yaw)
  place('Pit Box Sign',0,2.4,s*9.81,yaw)
  for(const x of [-5.66,5.66]){
   place('Pit Drawer Chest',x,0,s*9.49,yaw)
   place('Pit Tool Board',x,1.533,s*9.86,yaw)
   place('Pit Inspection Light',x,3.213,s*9.79,yaw)
   place('Pit Slick Stack',x,0,s*7.9)
   place('Pit Single Slick',x+Math.sign(x)*1.24,0,s*8.05)
  }
 }
 for(let z=-9;z<=9;z+=3){
  place('Pit Light Truss',0,7.27,z)
  for(const x of [-4,4])place('Pit Overhead LED Batten',x,6.9,z)
 }
 if([...placements.keys()].some(n=>!assets[n]))return false
 for(const [name,transforms] of placements){
  const {position,color,index}=assets[name].lods[0]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(ArrayBuffer.isView(index)?new T.BufferAttribute(index,1):index);g.computeVertexNormals()
  const lit=/Window|Light Post|Batten|Inspection|Box Sign/.test(name)
  const Material=lit?T.MeshBasicMaterial:T.MeshLambertMaterial
  const mesh=new T.InstancedMesh(g,new Material({...(lit?{}:{flatShading:true}),vertexColors:true,side:T.DoubleSide}),transforms.length)
  transforms.forEach((transform,i)=>mesh.setMatrixAt(i,transform))
  mesh.name=name;stage.add(mesh)
 }
 const ceiling=new T.Mesh(new T.BoxGeometry(18,.2,22),new T.MeshLambertMaterial({color:0x10141b}))
 ceiling.position.y=8;stage.add(ceiling)
 return true
}
