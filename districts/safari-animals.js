import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {point,wrap,length} from '../route.js'
import {waterLevel} from '../safari-terrain.js'

const ivory=0xfff4db,ink=0x211c24,sides=[-1,1]
const {sin,cos,PI}=Math
const templates=new Map()
const skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

// Bind each section in the same rest pose. One draw per animal, with
// independent bones and a shared geometry for all members of a family.
export function rig(pattern=null){
 const bones=[],pos=[],rgb=[],idx=[],weights=[],joints=[],uv=[]
 const material=pattern?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:pattern}):skin
 function joint(parent,x,y,z){
  const bone=bones.length
  bones.push({parent,x,y,z})
  return bone
 }
 const root=joint(null,0,0,0)
 function add(bone,color,geo){
  const vertices=geo.attributes.position,first=pos.length/3,tint=new T.Color()
  const coat=typeof color==='function'
  tint.set(coat?0xffffff:color)
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
   uv.push(...(coat?color(x,y,z):[0,0]))
   pos.push(x,y,z);rgb.push(tint.r,tint.g,tint.b)
   joints.push(bone,0,0,0);weights.push(1,0,0,0)
  }
  if(geo.index)for(const i of geo.index.array)idx.push(i+first)
  else for(let i=0;i<vertices.count;i++)idx.push(first+i)
 }
 function oval(b,c,x,y,z,w,h,d,rx=0,rz=0,n=12){
  add(b,c,new T.SphereGeometry(1,n,Math.ceil(n*.7)).scale(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z))
 }
 function limb(b,c,p,q,r,R=r,n=12){
  const a=new T.Vector3(...p),v=new T.Vector3(...q).sub(a)
  const geo=new T.CylinderGeometry(R,r,v.length(),n,typeof c==='function'?32:1)
  a.addScaledVector(v,.5)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  add(b,c,geo.translate(a.x,a.y,a.z))
 }
 function eye(b,x,y,z,r){
  const s=Math.sign(x)
  oval(b,ink,x,y,z,.91*r,1.14*r,r)
  oval(b,0x71412b,x+s*.42*r,y,z-.32*r,.62*r,.89*r,.78*r)
  oval(b,ink,x+s*.56*r,y,z-.51*r,.57*r,.72*r,.64*r)
  oval(b,ivory,x+s*.82*r,y+.36*r,z-.9*r,.26*r,.26*r,.26*r,0,0,8)
 }
 function finish(animate){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setIndex(idx);geo.computeVertexNormals()
  return ()=>{
   const group=new T.Group(),model=new T.SkinnedMesh(geo,material),skeleton=[]
   for(const {parent,x,y,z} of bones){
    const bone=new T.Bone()
    bone.position.set(x,y,z)
    if(parent===null)model.add(bone)
    else{
     const p=bones[parent]
     bone.position.sub(new T.Vector3(p.x,p.y,p.z))
     skeleton[parent].add(bone)
    }
    skeleton.push(bone)
   }
   model.bind(new T.Skeleton(skeleton))
   model.computeBoundingSphere();model.boundingSphere.radius*=1.3
   group.add(model)
   group.userData.update=(t,motion=0)=>animate(skeleton,t,motion)
   group.userData.update(0)
   return group
  }
 }
 return {root,joint,oval,limb,eye,finish,add}
}

function elephant(){
 const {root,joint,oval,limb,eye,finish}=rig()
 const grey=0x808594,dusk=0x646978,light=0x99949d,ear=0x996c70
 const head=joint(root,0,2.52,-1.23),ears=[],trunk=[]
 oval(root,grey,0,2.25,.25,1.07,1.24,1.95,0,0,24)
 oval(root,grey,0,2.3,-.88,1.04,1.28,1.12)
 oval(head,grey,0,2.67,-1.79,.94,1.06,1.02,0,0,24)
 oval(head,grey,0,2.24,-2.13,.77,.71,.76)
 for(const s of sides){
  const side=joint(head,s*.62,2.88,-1.88)
  ears.push(side)
  oval(side,dusk,s*1.17,2.71,-1.57,.96,1.15,.28,0,s*.37,18)
  oval(side,dusk,s*.98,2.12,-1.68,.56,.67,.23,0,s*.41)
  oval(side,ear,s*1.27,2.75,-1.66,.74,.94,.226,0,s*.39,18)
  for(let k=0;k<4;k++)limb(side,0xa37e7f,[s*.86,2.6,-1.84],[s*(1.71-.06*k),3.35-k*.37,-1.81],.043,.012)
  eye(head,s*.656,2.84,-2.48,.117)
  oval(head,light,s*.64,3.051,-2.42,.19,.055,.092,0,-s*.2)
  const tooth=t=>[s*(.47+.31*t),2.1-.39*sin(t*PI)+.17*t,-2.57-1.42*t]
  for(let k=0;k<9;k++)limb(head,ivory,tooth(k/9),tooth((k+1)/9),.145-.015*k,.13-.015*k)
 }
 const path=[[2.79,-2.56,.393],[2.43,-2.86,.329],[2.01,-3.02,.278],[1.64,-3.08,.245],[1.19,-3.16,.214],[.91,-3.32,.186],[.78,-3.56,.162],[.85,-3.78,.145],[1.07,-3.92,.133]]
 for(let i=0;i<path.length-1;i++){
  const [y,z,r]=path[i],[Y,Z,R]=path[i+1],b=joint(trunk.at(-1)??head,0,y,z)
  trunk.push(b)
  oval(b,grey,0,y,z,r,r,r)
  limb(b,grey,[0,y,z],[0,Y,Z],r,R)
  if(i<5)limb(b,dusk,[0,y*.5+Y*.5,z*.5+Z*.5],[0,y*.4+Y*.6,z*.4+Z*.6],(r+R)*.515,(r+R)*.51)
 }
 oval(trunk.at(-1),dusk,0,1.068,-3.92,.103,.02,.1,-.53)
 const tail=joint(root,0,2.69,2)
 limb(tail,dusk,[0,2.69,2],[0,1.08,2.37],.075,.046)
 oval(tail,ink,0,.98,2.4,.109,.28,.09,-.26)
 const legs=[]
 for(const s of sides)for(const f of sides){
  const x=s*.596,z=f*1.04+.18,hip=joint(root,x,1.96,z),knee=joint(hip,x,.87,z)
  oval(hip,grey,x,1.75,z,.49,.89,.53)
  limb(hip,grey,[x,1.79,z],[x,.84,z],.421,.337)
  oval(knee,grey,x,.87,z,.34,.34,.34)
  limb(knee,grey,[x,.87,z],[x,.18,z],.334,.39)
  limb(knee,dusk,[x,.27,z],[x,.025,z],.39,.417)
  for(let k=-1;k<=1;k++)oval(knee,0xc0ad9c,x+k*.193,.116,z-.378+.056*Math.abs(k),.097,.11,.08)
  legs.push({hip,knee,phase:s*f<0?PI:0})
 }
 return finish((b,t,motion)=>{
  b[head].rotation.set(.08*sin(t*1.46),.23*sin(.86*t),.046*cos(t))
  for(let i=0;i<ears.length;i++)b[ears[i]].rotation.y=sides[i]*(.07+.14*sin(t*3+i*.2))
  trunk.forEach((id,i)=>{
   b[id].rotation.x=.075*sin(t*1.53-i*.36)+.18*Math.pow(.5+.5*cos(t*.85),3)
   b[id].rotation.z=.055*cos(t*1.1-i*.28)
  })
  b[tail].rotation.z=.36*sin(1.95*t)
  for(const {hip,knee,phase} of legs){
   b[hip].rotation.x=motion*.25*sin(t*2.7+phase)
   b[knee].rotation.x=-motion*.28*Math.max(0,cos(t*2.7+phase))
  }
 })
}


// Paint the coat in rest coordinates so the markings stay attached when a
// neck or knee bends. Mapping uses both flanks of the same continuous hide.
function coatMap(tall){
 const n=512,rgba=new Uint8Array(n*n*4)
 const spots=[]
 for(let j=0;j<16;j++)for(let i=0;i<12;i++){
  spots.push([i+.5*(j%2)+.18*sin(i*7+j*3),j+.18*cos(j*5+i*4)])
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const y=j/n*7-.35,z=i/n*5-2.95
  let c
  if(tall){
   const u=i/n*11,v=j/n*15
   let near=10,next=10,id
   for(let b=Math.max(0,Math.floor(v)-1);b<=Math.min(15,Math.ceil(v)+1);b++)
    for(let a=Math.max(0,Math.floor(u)-1);a<=Math.min(11,Math.ceil(u)+1);a++){
     const [x,y]=spots[b*12+a],d=(x-u)**2+(y-v)**2
     if(d<near){next=near;near=d;id=b*12+a}
     else if(d<next)next=d
    }
   c=next-near<.126||near>.35?0xffdb87:[0xa65224,0x904321,0xb85f20,0x9b4424][id%4]
  }else{
   const rear=T.MathUtils.smoothstep(z,.35,1.08)
   const f=z<-1?z*.56-y*.65:z*(1-.46*rear)+rear*y*.72
   c=sin(f*27+sin(y*4+z*2.7)*1.5+sin(z*8-y*2.4)*.68)>.02?ink:0xfff7df
  }
  if(i<14&&j<14)c=0xffffff
  rgba.set([c>>16,(c>>8)&255,c&255,255],(j*n+i)*4)
 }
 const map=new T.DataTexture(rgba,n,n)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 return map
}

function grazer(tall){
 const {root,oval,eye,limb,joint,finish}=rig(coatMap(tall))
 const coat=(x,y,z)=>[(z+2.95+.24*Math.abs(x))/5,(y+.35+.1*Math.abs(x))/7]
 const gold=tall?0xf9bd54:ivory,dark=tall?0x75351e:ink
 const h=tall?2.59:1.28,L=tall?1.06:.827,w=tall?.554:.438
 const legs=[],ears=[]
 oval(root,coat,0,h,0,w,w*1.17,L*1.38,tall?-.1:0,0,24)
 oval(root,coat,0,h+.1,-L*.68,w*1.03,w*1.29,L*.69,0,0,18)
 oval(root,coat,0,h,.71*L,w*1.05,w*1.18,.69*L)
 const neck=joint(root,0,h+.1,-.7*L),H=tall?5.33:2.26,Z=tall?-1.82:-1.22
 const path=t=>[0,h+.19+t*(H-h-.19),-.75*L+t*(Z+.75*L)]
 limb(neck,coat,path(0),path(1),w*.78,w*.44,24)
 for(let i=0;i<15;i++){
  const [,y,z]=path(i/15)
  oval(neck,dark,0,y+.116,z+w*(.84-i*.023),.082,tall?.162:.141,.143,-.57,0,8)
 }
 const head=joint(neck,0,H,Z)
 oval(head,coat,0,H,Z,.315,.345,.455,-.2,0,20)
 oval(head,coat,0,H-.116,Z-.291,.241,.237,.449,-.49)
 oval(head,tall?0xe9a957:0x373340,0,H-.281,Z-.596,.252,.183,.225,-.31)
 oval(head,dark,0,H-.394,Z-.525,.21,.093,.198,-.25)
 for(const s of sides){
  const ear=joint(head,s*.177,H+.187,Z+.069)
  ears.push(ear)
  oval(ear,gold,s*.296,H+.387,Z+.102,.109,.266,.074,.15,-s*(tall?.994:.344))
  oval(ear,tall?0xde8947:0x76565b,s*.303,H+.391,Z+.064,.082,.211,.047,.15,-s*(tall?.994:.344))
  oval(head,dark,s*.139,H-.24,Z-.779,.051,.041,.039)
  eye(head,s*.261,H+.047,Z-.233,.067)
  if(tall){
   limb(head,gold,[s*.134,H+.225,Z],[s*.159,H+.575,Z+.059],.068,.048)
   oval(head,dark,s*.159,H+.569,Z+.059,.079,.078,.079)
  }
  for(const f of sides){
   const x=s*w*.57,z=f*L*.77,hip=joint(root,x,h,z),knee=joint(hip,x,h*.49,z)
   oval(hip,coat,x,h*.9,z,w*.49,w*1.17,w*.738,-.13*f,0,16)
   limb(hip,coat,[x,h*.89,z],[x,h*.49,z],w*.37,w*.193)
   oval(knee,gold,x,h*.49,z,w*.233,w*.269,w*.229)
   limb(knee,tall?0xffde9d:ivory,[x,h*.49,z],[x,.104,z],w*.176,w*.139)
   oval(knee,dark,x,.114,z-.024,.125,.116,.153)
   legs.push({hip,knee,phase:f*s<0?PI:0})
  }
 }
 const tail=joint(root,0,h+.1,1.32*L)
 limb(tail,gold,[0,h+.1,1.32*L],[0,h*.53,1.59*L],.053,.035)
 oval(tail,dark,0,h*.52,1.6*L,.087,.266,.099,-.28)
 return finish((b,t,motion)=>{
  const dip=Math.pow(.5+.5*sin(t*.97),3)
  b[neck].rotation.x=-.043-.073*sin(t*2.72)-(tall?.396:.955)*dip*(1-motion)
  b[head].rotation.y=.38*cos(1.37*t)
  b[head].rotation.x=.075*cos(2*t)+(tall?.22:-.182)*dip
  b[tail].rotation.z=.42*sin(2.4*t)
  ears.forEach((id,i)=>b[id].rotation.z=.12*cos(t*4+i))
  for(const {hip,knee,phase} of legs){
   const a=t*(tall?2.7:6.4)+phase
   b[hip].rotation.x=motion*.39*sin(a)
   b[knee].rotation.x=-motion*.51*Math.max(0,cos(a))
  }
 })
}

function hippo(){
 const {root,oval,eye,limb,joint,finish}=rig()
 const grey=0x856879,warm=0xab727a,mauve=0x7a566a,dusk=0x422d3c
 const head=joint(root,0,1.35,-1.02),jaw=joint(head,0,1.05,-1.35),ears=[]
 oval(root,grey,0,1.1,.19,.837,.817,1.59,0,0,24)
 oval(root,grey,0,1.18,-.76,.779,.739,.94,0,0,18)
 oval(head,grey,0,1.31,-1.34,.679,.629,.703,0,0,20)
 oval(head,mauve,0,1.162,-1.817,.62,.48,.651)
 oval(head,warm,0,1.098,-2.163,.706,.391,.577,0,0,20)
 oval(head,dusk,0,.849,-2.082,.679,.17,.587)
 oval(jaw,mauve,0,.721,-1.98,.647,.228,.618)
 oval(jaw,0xcc6974,0,.851,-2.031,.578,.123,.456)
 for(const s of sides){
  const ear=joint(head,s*.48,1.691,-1.116)
  ears.push(ear)
  oval(ear,grey,s*.56,1.778,-1.12,.129,.19,.081,0,-s*.64)
  oval(ear,warm,s*.572,1.792,-1.15,.084,.144,.069,0,-s*.64)
  oval(head,mauve,s*.418,1.684,-1.551,.182,.194,.241)
  eye(head,s*.48,1.72,-1.701,.09)
  oval(head,mauve,s*.32,1.379,-2.35,.143,.171,.189)
  oval(head,dusk,s*.32,1.478,-2.419,.082,.08,.105)
  limb(jaw,ivory,[s*.481,.837,-2.264],[s*.448,1.176,-2.349],.09,.038)
  limb(jaw,ivory,[s*.153,.838,-2.379],[s*.153,1.01,-2.408],.074,.065)
  for(let j=0;j<6;j++)oval(head,mauve,s*(.234+.12*(j%3)),1.03+.086*Math.floor(j/3),-2.69+.059*(j%3),.025,.024,.024,0,0,6)
  for(const z of [-.643,.929]){
   oval(root,grey,s*.494,.625,z,.265,.524,.329)
   limb(root,mauve,[s*.494,.617,z],[s*.494,.043,z-.025],.218,.191)
   for(let j=-1;j<=1;j++)oval(root,dusk,s*.494+j*.107,.078,z-.184,.065,.074,.123)
  }
 }
 return finish((b,t)=>{
  const yawn=Math.pow(.5+.5*cos(t*.862),6)
  b[head].rotation.x=.075*sin(t)+.434*yawn
  b[head].rotation.y=.19*sin(t*.762)
  b[jaw].rotation.x=-.775*yawn
  ears.forEach((ear,i)=>b[ear].rotation.x=.46*sin(17*t+i)*Math.pow(.5+.5*cos(t*2.7),5))
 })
}

function fishEagle(){
 const {root,oval,eye,limb,joint,finish}=rig()
 const bronze=0x9f4e27,coffee=0x59322b,black=0x231e28,beak=0xffb52a
 const wings=[],head=joint(root,0,.097,-.301)
 oval(root,bronze,0,0,0,.18,.154,.426)
 oval(head,ivory,0,.069,-.271,.169,.175,.202,-.24)
 oval(head,ivory,0,.142,-.402,.136,.128,.16)
 limb(head,beak,[0,.124,-.502],[0,.106,-.637],.071,.026)
 limb(head,black,[0,.108,-.63],[0,.049,-.631],.032,.006)
 for(let i=-3;i<=3;i++){
  const x=i*.042
  limb(root,ivory,[x*.26,0,.22],[x*1.25,-.064,.671-.01*i*i],.026,.046,8)
 }
 for(const s of sides){
  eye(head,s*.111,.167,-.456,.029)
  oval(root,bronze,.083*s,-.08,.115,.084,.093,.162)
  limb(root,beak,[.084*s,-.124,.131],[.085*s,-.159,.303],.024,.016)
  for(let i=-1;i<=1;i++)limb(root,black,[.085*s,-.159,.303],[.085*s+i*.02,-.147,.356],.012,.003,6)
  const shoulder=joint(root,.126*s,.042,-.13),wrist=joint(shoulder,.624*s,.098,-.14)
  wings.push({shoulder,wrist,s})
  oval(shoulder,coffee,.386*s,.054,-.031,.368,.067,.25,0,.132*s)
  oval(wrist,coffee,.784*s,.088,-.109,.25,.055,.18,0,-.076*s)
  for(let j=0;j<9;j++){
   const x=.14+j*.057
   oval(shoulder,j%2?black:0x362835,x*s,.045+.007*j,.166,.064,.03,.19,.096)
   oval(shoulder,j%2?0x744132:coffee,x*s,.084+.006*j,.059,.067,.025,.18,.096)
  }
  for(let i=0;i<8;i++){
   const x=.624+i*.045
   const c=i%2?0x362736:black
   limb(wrist,c,[x*s,.083,-.183],[(x+.035*i)*s,.032,.334-i*.062],.054,.031,8)
   oval(wrist,coffee,x*s,.09,-.108,.067,.034,.185,.144)
  }
 }
 return finish((b,t)=>{
  const push=.5+.5*cos(t*1.5)
  b[head].rotation.y=.3*sin(t*.71)
  b[head].rotation.x=-.19+.15*cos(t*.85)
  for(const {shoulder,wrist,s} of wings){
   b[shoulder].rotation.z=s*(.038+.57*push*sin(t*9))
   b[wrist].rotation.z=s*(.047+.42*push*sin(t*9-1.6))
  }
 })
}

function lion(){
 const {root,joint,oval,limb,eye,finish}=rig()
 const gold=0xeaa349,pale=0xffdb94,mane=0x84381e
 const head=joint(root,0,1.22,-.79),tail=joint(root,0,1,.84)
 oval(root,gold,0,.94,0,.396,.444,1.09)
 oval(root,pale,0,.72,.02,.319,.26,.81)
 for(const s of sides){
  for(const z of [-.65,.66]){
   const x=s*.226,knee=z>0?z+.13:z+.025
   oval(root,gold,x,.877,z,.207,.419,.289,0,0,16)
   limb(root,gold,[x,.79,z],[x,.386,knee],.166,.094)
   limb(root,gold,[x,.41,knee],[x,.117,z],.098,.082)
   oval(root,gold,x,.112,z-.046,.141,.113,.193)
   for(let i=-1;i<=1;i++)oval(root,pale,x+.078*i,.076,z-.157,.052,.061,.092)
  }
 }
 limb(tail,gold,[0,1,.84],[0,.68,1.34],.066,.045)
 limb(tail,gold,[0,.68,1.34],[0,.35,1.52],.047,.034)
 limb(tail,gold,[0,.35,1.52],[0,.29,1.8],.038,.033)
 oval(tail,mane,0,.29,1.81,.088,.089,.161)
 oval(head,mane,0,1.25,-.815,.536,.659,.455,0,0,20)
 for(let i=0;i<18;i++){
  const a=i*PI/9
  oval(head,[0x9d4220,0x74301b,0xb35321][i%3],.421*sin(a),1.25+.51*cos(a),-.991,.139,.217,.227,0,-a)
 }
 oval(head,gold,0,1.385,-1.15,.366,.377,.338,0,0,22)
 oval(head,ivory,0,1.112,-1.442,.159,.079,.114)
 oval(head,ink,0,1.178,-1.496,.136,.066,.081)
 for(const s of sides){
  oval(head,gold,s*.314,1.676,-1.178,.134,.146,.086)
  oval(head,0x643028,s*.322,1.68,-1.234,.091,.09,.04)
  eye(head,s*.16,1.437,-1.427,.049)
  oval(head,0xc6732c,s*.174,1.508,-1.399,.095,.028,.052,0,.24*s)
  oval(head,pale,s*.101,1.24,-1.478,.138,.106,.133)
  for(let i=0;i<3;i++)limb(head,ivory,[s*.167,1.214+i*.023,-1.58],[s*.38,1.16+i*.06,-1.612],.006,.002)
 }
 oval(head,ink,0,1.319,-1.587,.101,.056,.055)
 return finish((b,t)=>{
  b[head].rotation.set(.06*sin(t*1.35),.39*sin(t*.71),.045*cos(t))
  b[tail].rotation.y=.82*sin(2*t)
  b[tail].rotation.x=-.14*(1+sin(1.7*t))
 })
}

function flamingo(){
 const {root,joint,oval,limb,eye,finish,add}=rig()
 const pink=0xff8397,leg=0xde4862,blush=0xffbdbe
 const body=joint(root,0,.89,0),head=joint(body,0,1.68,-.34)
 for(const s of sides){
  const x=s*.079,z=s*.089
  limb(root,leg,[x,.89,0],[x,.416,z+.067],.026,.018)
  oval(root,leg,x,.416,z+.067,.032,.044,.032)
  limb(root,leg,[x,.416,z+.067],[x,.022,z],.017,.014)
  oval(root,leg,x,.022,z-.049,.056,.021,.093)
 }
 oval(body,blush,0,.935,.035,.223,.201,.421,.12,0,18)
 for(const s of sides){
  oval(body,ink,s*.106,.947,.322,.11,.088,.268,.17)
  oval(body,0xf43257,s*.143,.983,.083,.118,.145,.367,.24)
  for(let i=0;i<6;i++)oval(body,i%2?pink:0xff9ca7,s*.221,1.042-i*.019,-.098+i*.054,.048,.077,.167,.41)
 }
 const neck=new T.CatmullRomCurve3([[0,1,-.226],[0,1.21,-.413],[0,1.39,-.313],[0,1.58,-.249],[0,1.723,-.361]].map(p=>new T.Vector3(...p)))
 add(body,pink,new T.TubeGeometry(neck,36,.054,12))
 oval(body,pink,0,1.072,-.321,.086,.137,.081,.66)
 oval(head,pink,0,1.733,-.388,.114,.117,.138,0,0,18)
 limb(head,blush,[0,1.733,-.449],[0,1.692,-.603],.077,.066)
 limb(head,ink,[0,1.709,-.588],[0,1.568,-.664],.067,.023)
 oval(head,ink,0,1.695,-.599,.066,.065,.063)
 for(const s of sides){
  oval(head,0xffdc67,s*.095,1.76,-.441,.022,.028,.028)
  eye(head,s*.111,1.76,-.444,.014)
 }
 return finish((b,t)=>{
  b[body].rotation.x=-.095+.105*sin(t*.93)
  b[head].rotation.set(-.19+.23*cos(t*1.77),.44*sin(t*1.25),0)
 })
}

const species={lion,flamingo,elephant,hippo,eagle:fishEagle,zebra:()=>grazer(false),giraffe:()=>grazer(true)}
export function animalProp(name){
 if(!templates.has(name))templates.set(name,species[name]())
 return templates.get(name)()
}

// Rotate lower legs from the resting pose, with diagonal pairs moving together.
export function stride(actor,hip){
 const legs=[]
 for(const {object} of actor.levels){
  const pos=object.geometry.attributes.position
  const joints=[]
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i)
   if(y<hip)joints.push([i,hip-y,z,Math.sign(pos.getX(i)*z)])
  }
  legs.push({pos,joints})
 }
 return angle=>{
  const swing=sin(angle),drop=cos(angle)
  for(const {pos,joints} of legs){
   for(const [i,r,z,side] of joints)pos.setXYZ(i,pos.getX(i),hip-r*drop,z+r*swing*side)
   pos.needsUpdate=true
  }
 }
}

const fauna={
 elephant:'Savanna Bull Elephant',zebra:'Savanna Zebra',giraffe:'Acacia Giraffe',
 lion:'Savanna Lion',hippo:'Waterhole Hippo',flamingo:'Lagoon Flamingo',eagle:'African Fish Eagle'
}
function wildlifeModel(name){
 const group=new T.Group()
 // The library animals face +Z. Road travel and the procedural rigs face -Z.
 const animal=formaActor('savanna',group,fauna[name],0,name==='eagle'?-.24:0,0,Math.PI)
 if(!animal)return animalProp(name)
 const trot=name==='zebra'&&stride(animal,.72)
 group.userData.update=(t,gait=0)=>{
  animal.rotation.y=Math.PI+.07*sin(t*1.6)
  animal.rotation.z=.025*sin(t*2.7)
  if(gait){
   animal.position.y=.12*gait*Math.abs(sin(t*6))
   trot(.51*gait*sin(t*6))
  }
  if(name==='eagle')animal.rotation.z=.17*sin(3*t)
  else animal.scale.y=1+.014*sin(t*3)
 }
 return group
}

export default function wildlife({scene,heightAt}){
 const actors=[]
 function add(name,d,scale,move){
  const model=wildlifeModel(name)
  model.name='savanna/'+name;model.scale.setScalar(scale)
  scene.add(model);actors.push({model,d,move})
  move(model,0)
 }
 // The first rows stand on the graded verge. Farther away, the terrain
 // surface takes over. Match the verge's shoulder and its outside bevel.
 function place(model,d,offset,yaw){
  const {p,angle,pitch,right}=point(d,offset),x=Math.abs(offset)
  const bevel=x<=19?0:x<22?(x-19)*.38/3:.38+(x-22)*2.42/4
  const ground=heightAt(p.x,p.z),shoulder=x<=26?p.y-.065-bevel:-Infinity
  const blend=T.MathUtils.smoothstep(ground-shoulder,-.24,.24)
  const dx=heightAt(p.x+.5,p.z)-heightAt(p.x-.5,p.z)
  const dz=heightAt(p.x,p.z+.5)-heightAt(p.x,p.z-.5)
  const a=angle+yaw
  const slope=T.MathUtils.lerp(pitch*cos(yaw)-right.y*sin(yaw),-dx*sin(a)-dz*cos(a),blend)
  const roll=T.MathUtils.lerp(pitch*sin(yaw)+right.y*cos(yaw),dx*cos(a)-dz*sin(a),blend)
  model.position.set(p.x,Math.max(ground,shoulder)-.06,p.z)
  model.rotation.set(T.MathUtils.clamp(slope,-.23,.23),a,T.MathUtils.clamp(roll,-.19,.19),'YXZ')
 }
 // A family trots in a closed loop beside the road. Slow the gait where
 // the running line bends back toward the other zebras.
 for(let i=0;i<6;i++)add('zebra',188,i===1||i===4?1.09:1.55,(model,t)=>{
  const a=t*.152+i*1.03
  place(model,188+27*sin(a),-26.7+6.6*cos(a),Math.atan2(6.6*sin(a),27*cos(a)))
  model.userData.update(t+.48*i,.25+.75*Math.abs(cos(a)))
 })
 // Keep the calf between the two adults. Each animal turns and feeds on
 // its own clock instead of the entire herd mirroring the same pose.
 for(const [name,d,x,yaw,scale] of [
  ['elephant',698,-19,-2.14,1.53],['elephant',709,-22,-1.92,.93],
  ['elephant',723,-20,-.94,1.68],['elephant',730,-35,-1.67,1.33],
  ['giraffe',775,18.5,2.24,1.69],['giraffe',787,22,1.36,1.23],
  ['giraffe',803,19,1.94,1.85],['giraffe',821,25,2.21,1.56],
  ['lion',2380,19,2.38,2.14],
  ['flamingo',3350,-19,-2.41,2.12],
  ['zebra',2460,-19,-1.48,1.52],['zebra',2468,-21,-2.37,1.32],
  ['giraffe',4145,-21,-1.04,1.69],['giraffe',4158,-19,-2.23,1.15]
 ]){
  add(name,d,scale,(model,t)=>{
   place(model,d,x,yaw)
   model.userData.update(t+d*.371)
  })
 }
 const ring=new T.RingGeometry(.95,1,44).rotateX(-PI/2)
 for(const d of [341,3340]){
  const {p}=point(d)
  for(let i=0;i<3;i++)add('eagle',d,1.58+.21*i,(model,t)=>{
   const a=t*.31+1.93*i,r=26+i*7
   model.position.set(p.x+cos(a)*r,p.y+13+3*i+1.16*sin(a*2),p.z+sin(a)*r-(d===341?0:68))
   model.rotation.set(.062*cos(2*a),PI-a,-.31,'YXZ')
   model.userData.update(t+.781*i)
  })
 }
 const wake=new T.MeshBasicMaterial({color:0xbcecd9,transparent:true,opacity:.59,depthWrite:false})
 for(const [d,x,z,yaw,scale] of [
  [1880,-13,52,-1.81,2.25],[1880,-17,63,-2.55,1.45],[1880,-26,73,-1.75,2],
  [3320,619,180,2.83,1.88],[3335,636,191,3.54,2.1],[3340,647,185,3.94,1.41],
  [3365,664,188,2.38,1.97],[3370,675,179,2.63,2.25]
 ]){
  const ripple=new T.Mesh(ring,wake)
  scene.add(ripple)
  add('hippo',d,scale,(model,t)=>{
   ripple.visible=model.visible
   if(!model.visible)return
   const a=t+.31*x,depth=1.285-.347*cos(.862*a)
   model.position.set(x+sin(a*.42),waterLevel-depth*scale,z+cos(a*.57))
   model.rotation.y=yaw+.22*sin(.37*a)
   model.userData.update(a)
   ripple.position.copy(model.position);ripple.position.y=waterLevel+.065
   ripple.rotation.y=model.rotation.y
   const r=scale*(1.15+.12*sin(2.2*a))
   ripple.scale.set(r,1,1.9*r)
  })
 }
 return (t,d)=>{
  for(const {model,d:mark,move} of actors){
   const delta=wrap(d-mark+length/2)-length/2
   const visible=delta>-370&&delta<265
   if(!visible&&!model.visible)continue
   model.visible=visible
   move(model,t)
  }
 }
}



