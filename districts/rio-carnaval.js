import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {formaInstances} from '../sole-forma.js'
import {point} from '../route.js'

const gold=0xffc526,pink=0xe81c68,blue=0x1654bd,aqua=0x08d6c3,ink=0x191837,cream=0xfff5dc
const paint=[gold,aqua,pink,blue,cream]
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
// One draw per rigid costume or float. Local +Z faces the avenue.
function model(){
 const parts=[]
 function add(c,x,y,z,w,h,d,angle=0,kind='box'){
  let g=kind==='box'?new T.BoxGeometry():kind==='cone'?new T.ConeGeometry(.5,1,10):
   kind==='drum'?new T.CylinderGeometry(.5,.5,1,12):new T.IcosahedronGeometry(.5,kind==='round'?1:0)
  if(g.index)g=g.toNonIndexed()
  g.scale(w,h,d).rotateZ(angle).translate(x,y,z)
  const tint=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<arr.length;i+=3)tint.toArray(arr,i)
  g.setAttribute('color',new T.BufferAttribute(arr,3));parts.push(g)
 }
 function fan(n,x,y,z,r,colors){
  for(let i=-n;i<=n;i++){
   const a=i*1.35/n,c=colors[(i+n)%colors.length],u=Math.sin(a)*r,v=Math.cos(a)*r
   add(c,x+u*.58,y+v*.58,z,r*.32,r*1.24,r*.13,-a,'leaf')
   add(gold,x+u*.81,y+v*.81,z+r*.052,r*.103,r*.38,r*.075,-a,'leaf')
  }
 }
 return {add,fan,finish:()=>new T.Mesh(mergeGeometries(parts),material)}
}

export function carnivalProp(kind){
 const root=new T.Group(),{add,fan,finish}=model()
 const bird=kind==='arara',float=bird||kind==='sol'
 if(float){
  for(const s of [-1,1])for(const x of [-4,0,4])add(ink,x,.57,s*1.95,1.3,1.3,.74,0,'round')
  add(blue,0,1.18,0,13,1.45,4.7)
  for(const y of [.64,1.93])add(gold,0,y,0,13.3,.27,5)
  for(let i=-6;i<=6;i++){
   for(const s of [-1,1])add(i%2?aqua:pink,i,1.28,s*2.39,.81,.81,.14,.785)
   add(i%2?gold:cream,i,2.1,2.2,.65,.65,.65,0,'round')
  }
  for(const s of [-1,1])fan(4,s*4,2,0,2.7,[aqua,blue,pink])
  fan(8,0,3,-.88,8,bird?[blue,aqua]:[pink,0xff6822,gold])
  if(bird){
   add(pink,0,5,.25,5,6.6,3.8,0,'round')
   add(gold,0,4.5,1.2,3.8,4.7,2.6,0,'round')
   add(0xfd3742,0,8.35,.8,4.7,4.6,4,0,'round')
   for(const s of [-1,1]){
    add(cream,s*1.06,8.5,2.37,1.8,2,.8,0,'round')
    add(ink,s*1.06,8.6,2.76,.71,.83,.3,0,'round')
    add(blue,s*2.4,5.1,.92,2.1,5.1,1.9,-s*.44,'round')
   }
   add(ink,0,7.48,2.99,2.4,2.4,1.8,0,'round')
   add(0xff9821,0,8.04,3,2.59,1.76,2,0,'round')
  }else{
   add(gold,0,5.9,.26,7.6,7.6,3.7,0,'round')
   for(const s of [-1,1]){
    add(ink,s*1.35,6.32,2,.57,1.3,.38,0,'round')
    add(pink,s*2,5.52,1.84,.93,.52,.33,0,'round')
    add(ink,s*.5,4.97,2.02,1.2,.23,.17,s*.38)
   }
  }
 }else{
  const drum=kind==='bateria',skin=drum?0x864531:0xbb6740
  for(const s of [-1,1]){
   add(skin,s*.16,.47,0,.19,.81,.21,s*.08)
   add(gold,s*.18,.12,.04,.24,.23,.34)
   add(skin,s*.45,1.28,.07,.17,.76,.19,s*(drum?.73:-.97))
   if(drum)add(cream,s*.52,1.23,.43,.055,.55,.055,s*.38)
  }
  add(drum?blue:aqua,0,1.08,0,.56,.63,.39)
  add(skin,0,1.64,.04,.49,.55,.47,0,'round')
  for(const s of [-1,1])add(ink,s*.09,1.68,.255,.05,.07,.05)
  add(gold,0,1.86,0,.58,.14,.54,0,'drum')
  if(drum){
   add(aqua,0,.88,.53,.73,.68,.73,0,'drum')
   for(const y of [.56,1.22])add(gold,0,y,.53,.79,.09,.79,0,'drum')
   add(cream,0,1.27,.53,.7,.04,.7,0,'drum')
  }else{
   fan(5,0,1.18,-.34,1.26,[pink,aqua,blue])
   fan(2,0,1.84,0,.86,[pink,gold])
   add(pink,0,.93,0,1,.62,1,0,'cone')
   add(gold,0,.65,0,1.02,.08,1.02,0,'drum')
  }
 }
 const mesh=finish()
 root.add(mesh)
 root.userData.update=t=>{
  mesh.rotation.z=Math.sin(t*(float?2:6))*(float?.018:.11)
  mesh.position.y=Math.abs(Math.sin(t*5))*(float?.02:.14)
 }
 return root
}

export function carnaval({scene,props,put,place:asset}){
 const casts=new Map(),tmp=new T.Object3D()
 function cast(name,d,x,phase){
  if(!casts.has(name))casts.set(name,[])
  const {p,q}=point(d,x)
  casts.get(name).push({p,q,d,phase,side:Math.sign(x)})
 }
 // Stepped stands behind the procession and strands of pennants over the track.
 for(let i=0;i<30;i++){
  const d=3994+8*i
  const center=point(d)
  const strand=i%4===0&&asset?.('Samba Lantern Strand',center.p.x,center.p.y,center.p.z,center.angle)
  for(const s of [-1,1]){
   const {p,q}=point(d,s*21)
   const deck=new T.Mesh(new T.BoxGeometry(21,2.4,8.2),new T.MeshLambertMaterial({color:0xb1726a}))
   deck.position.copy(p);deck.quaternion.copy(q);deck.translateY(-1.28);props.add(deck)
   const place=(x,y,c,w,h,l,off=0,kind='box')=>{
    const {p,angle}=point(d+off,x*s)
    put(c,p.x,p.y+y,p.z,w,h,l,angle,kind)
   }
   const row=point(d,s*26.475)
   const stands=asset?.('Samba Parade Bleachers',row.p.x,row.p.y-.5,row.p.z,row.angle-s*Math.PI/2)
   if(!stands)for(let j=0;j<4;j++){
    const x=24+j*1.65
    place(x,j*.55-1,blue,1.8,4+j*1.1,8.6)
    place(x,j*1.1+1,gold,1.81,.17,8.6)
    for(let k=0;k<6;k++){
     const off=k*1.3-3.3,y=j*1.1+1.6
     place(x,y,paint[(i+j*3+k*k)%5],.65,1,.62,off)
     place(x,y+.76,(i+k)%2?0xa35b37:0xf0af7c,.55,.57,.55,off,'tree')
    }
   }
   if(i%4===0&&!strand){
    place(12.8,6,ink,.18,12,.18,0,'cylinder')
    for(let j=0;j<10;j++){
     const y=9.6+.024*j*j
     place(.64+j*1.28,y,cream,1.36,.095,.095)
     place(.64+j*1.28,y-.58,paint[(j+i)%5],1.18,1.19,.08,0,'tree')
    }
   }
   if(i%7===2)cast((i+(s>0?1:0))%2?'arara':'sol',d,s*18,i)
   if(i%7!==2)for(let k=0;k<3;k++){
    cast(i%7<4?'passista':'bateria',d-2.6+k*2.6,s*14.1,i+k)
    if(i%7!==1&&i%7!==3)cast('bateria',d-2.6+k*2.6,s*18,i+k+.8)
   }
  }
 }
 const batches=[]
 for(const [kind,actors] of casts){
  const names={arara:'Arara Parade Float',sol:'Sol Parade Float',bateria:'Rio Bateria Drummer',passista:'Rio Passista'}
  const float=kind==='sol'||kind==='arara'
  let meshes=formaInstances('rio',scene,names[kind],actors.length)
  const scale=meshes&&float?3.4:1
  if(!meshes){
   const geo=carnivalProp(kind).children[0].geometry
   const mesh=new T.InstancedMesh(geo,material,actors.length)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false;scene.add(mesh)
   meshes=[mesh]
  }
  batches.push({meshes,actors,float,scale})
 }
 return (t,d)=>{
  for(const {meshes,actors,float,scale} of batches){
   for(const mesh of meshes){mesh.count=0;mesh.visible=false}
   if(!(d>3530&&d<4670))continue
   tmp.scale.setScalar(scale)
   actors.forEach(({p,q,side,phase,d:meter})=>{
    const distance=Math.abs(d-meter)
    const mesh=meshes[distance<55?0:distance<155?1:2]??meshes[0]
    const beat=5*t+phase
    tmp.position.copy(p);tmp.quaternion.copy(q)
    tmp.translateZ(3*Math.sin(.53*t)+.18*Math.cos(beat))
    tmp.translateY(float?0:.15*Math.abs(Math.sin(beat)))
    tmp.rotateY(-side*1.28+(float?0:.32*Math.sin(beat)))
    tmp.rotateZ(Math.cos(beat)*(float?.013:.12))
    tmp.updateMatrix();mesh.setMatrixAt(mesh.count++,tmp.matrix)
   })
   for(const mesh of meshes)if(mesh.count){
    mesh.visible=true
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
}
