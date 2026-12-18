import * as T from 'three'
import {formaAssets} from '../forma-assets.js'

const black=0x14182b,ivory=0xfff3d9,gold=0xffc620
// Breast, crown, leading edge, coverts, primaries, tips, cheek, upper mandible.
const plumage=[
 [0xf52e29,0xff4630,0xe52337,0xffd323,0x127bef,0x1635aa,ivory,0xffda97],
 [0xffae19,0x16a783,0x078ac8,0x0dc7cb,0x1e60ca,0x173377,ivory,0x343543],
 [0x79cb32,0xfa4237,0x15a45a,0x8bd131,0x0c9ad0,0x0b468d,0xffe6c6,0xe5ae79],
 [0x2847bf,0x2466eb,0x244cdc,0x3278f7,0x1738b0,0x142566,gold,0x343543]
]
const cache=new Map()
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})

// Build coloured triangles directly into a single draw. The same geometry
// is shared by birds of a colour, with independent animation weights.
function plumageMesh(id){
 const [belly,head,back,band,blue,tip,mask,bill]=plumage[id]
 const pos=[],rgb=[]
 function face(color,a,b,c,d){
  const tint=new T.Color(color)
  for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
   pos.push(...p);rgb.push(tint.r,tint.g,tint.b)
  }
 }
 function oval(color,x,y,z,w,h,d,level=0){
  const shape=new T.IcosahedronGeometry(1,level).scale(w,h,d).translate(x,y,z)
  const v=shape.getAttribute('position'),t=new T.Color(color)
  for(let i=0;i<v.count;i++){
   pos.push(v.getX(i),v.getY(i),v.getZ(i));rgb.push(t.r,t.g,t.b)
  }
 }
 // A feather has a raised central shaft and tapered, swept-back vanes.
 function feather(color,edge,x,y,z,X,Y,Z,r){
  const l=Math.hypot(X-x,Z-z),u=r*(Z-z)/l,v=-r*(X-x)/l
  const root=[x,y,z],end=[X,Y,Z]
  const p=(t,s,h)=>[x+t*(X-x)+s*u,y+t*(Y-y)+h,z+t*(Z-z)+s*v]
  const spine=p(.48,0,.026),left=p(.42,-1,0),right=p(.42,1,0)
  const a=p(.83,-.65,0),b=p(.83,.65,0)
  face(color,root,left,spine);face(color,root,spine,right)
  face(color,left,a,b,spine);face(color,right,spine,b)
  face(edge,a,end,b)
 }
 oval(belly,0,0,-.045,.202,.191,.48,1)
 oval(back,0,.098,.029,.185,.126,.408,1)
 oval(belly,0,.079,-.341,.177,.198,.221,1)
 oval(head,0,.166,-.446,.189,.189,.199,1)
 // Lower bill and the hooked, two-tone upper mandible.
 oval(black,0,.06,-.632,.094,.069,.094,1)
 oval(bill,0,.158,-.636,.119,.099,.12,1)
 for(const s of [-1,1]){
  const a=[s*.096,.188,-.691],b=[s*.077,.129,-.685]
  const c=[0,.012,-.728],d=[0,.197,-.757]
  face(bill,a,b,c,d);face(bill,b,[0,.126,-.67],c)
  face(bill,a,d,[0,.241,-.699])
  oval(mask,s*.144,.166,-.51,.05,.106,.114,1)
  oval(black,s*.19,.195,-.529,.025,.04,.038,1)
  oval(0xffffff,s*.213,.204,-.54,.008,.01,.01)
  if(id!==3)for(let k=0;k<2;k++)oval(back,s*(.19-.009*k),.148-.026*k,-.509,.006,.007,.051)
  oval(black,s*.079,-.104,.263,.043,.039,.096)
 }
 for(let i=-3;i<=3;i++){
  const t=Math.abs(i)
  feather(t===0?back:t===1?band:blue,tip,i*.027,.082-t*.013,.173,i*.077,-.056-t*.018,1.127-t*.134,.069)
 }
 const wingStart=pos.length
 for(const s of [-1,1]){
  // Separated primary tips fan out from the wrist. The inner feathers
  // shorten towards the body to leave a notch above the paired tail.
  for(let k=0;k<12;k++){
   const t=k/11
   const x=1.419-1.128*Math.pow(t,1.37),z=-.067+.61*Math.sin(t*2.48)
   feather(k%2?blue:tip,tip,s*(.678-.52*t),.046-.026*t,-.19+.23*t,s*x,.016-.106*t,z,.112)
  }
  for(let k=0;k<10;k++){
   const t=k/9
   feather(band,k<4?blue:band,s*(.54-.45*t),.093,-.206+.099*t,s*(1.119-.899*t),.036,-.074+.493*Math.sin(t*2.27),.115)
  }
  for(let k=0;k<9;k++){
   const t=k/8
   feather(back,band,s*(.398-.34*t),.116,-.223+.058*t,s*(.932-.73*t),.079,-.141+.396*Math.sin(t*2.1),.115)
  }
  oval(back,s*.398,.092,-.13,.37,.075,.15,1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return wingPoses(g,wingStart)
}

// One shared rig for all blue-and-gold flock members. The library bird
// faces +Z, while the path tangent drives the original birds along -Z.
function blueGold({position,color,index}){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 if(index.length)g.setIndex(ArrayBuffer.isView(index)?new T.BufferAttribute(index,1):index)
 g.translate(0,-.24,-.287).rotateY(Math.PI)
 return wingPoses(g,0,.24)
}

function wingPoses(g,wingStart,shoulderX=.1){
 const pos=g.attributes.position.array
 g.computeVertexNormals()
 // Shoulder and wrist angles follow separate arcs. Upstroke folds and
 // sweeps the primaries back. No per-frame vertex uploads are needed.
 const poses=[[.93,.54,.07],[.1,.56,0],[-.65,-.84,.04],[.18,-.71,.32]]
 g.morphAttributes.position=poses.map(([shoulder,wrist,sweep])=>{
  const coords=pos.slice()
  for(let i=wingStart;i<pos.length;i+=3){
   const x=Math.abs(pos[i]),side=Math.sign(pos[i]),h=pos[i+1]-.08
   if(!wingStart&&x<=shoulderX)continue
   const inner=Math.max(0,Math.min(x,.69)-shoulderX),outer=Math.max(0,x-.69)
   const theta=x>.69?wrist:shoulder
   coords[i]=side*(Math.min(shoulderX,x)+inner*Math.cos(shoulder)+outer*Math.cos(wrist)*Math.cos(sweep)-h*Math.sin(theta))
   coords[i+1]=.08+inner*Math.sin(shoulder)+outer*Math.sin(wrist)+h*Math.cos(theta)
   coords[i+2]=pos[i+2]+outer*Math.sin(sweep)
  }
  return new T.Float32BufferAttribute(coords,3)
 })
 return g
}

export function macaw(variant=0,useForma=false){
 const id=T.MathUtils.euclideanModulo(Math.floor(variant),plumage.length)
 const model=useForma&&id===1&&formaAssets('rio')?.['Rio Blue Gold Macaw']?.lods[0]
 const key=model||id
 if(!cache.has(key))cache.set(key,model?blueGold(model):plumageMesh(id))
 const g=new T.Group(),mesh=new T.Mesh(cache.get(key),paint)
 if(model)mesh.name='Rio Blue Gold Macaw'
 g.name='rio/macaw/'+id
 g.add(mesh)
 const weights=mesh.morphTargetInfluences
 g.userData.update=t=>{
  const time=t*(1+id*.033)
  const cycle=T.MathUtils.euclideanModulo(time,3.8),beat=time*2.63*4
  const strength=T.MathUtils.smoothstep(cycle,0,.3)*(1-T.MathUtils.smoothstep(cycle,1.76,2.24))
  // Periodic Catmull-Rom weights preserve velocity through mid-stroke.
  const k=Math.floor(beat),f=beat-k,f2=f*f,f3=f2*f
  weights[(k-1)&3]=strength*(-.5*f+f2-.5*f3)
  weights[k&3]=strength*(1-2.5*f2+1.5*f3)
  weights[(k+1)&3]=strength*(.5*f+2*f2-1.5*f3)
  weights[(k+2)&3]=strength*(-.5*f2+.5*f3)
  mesh.rotation.x=.032*Math.sin(3*time)-.057*strength*Math.sin(beat*Math.PI/2)
  mesh.position.y=-.037*strength*Math.cos(beat*Math.PI/2)
 }
 g.userData.update(0)
 return g
}
