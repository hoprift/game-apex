import * as T from 'three'
import {point,wrap} from '../route.js'

const red=0xd8193f,ice=0xeaf5ff,steel=0x465366,indigo=0x172b52,blue=0x699ec0
const sides=[-1,1]
const TAU=Math.PI*2

// The two tunnels are aligned with the actual curved racing line. The grass
// and both tiers use a common coordinate system centred on the halfway line.
export default function arena({scene,put,sign,place=()=>false}){
 const {p,angle}=point(3860)
 const c=Math.cos(angle),s=Math.sin(angle)
 const world=(x,z)=>[p.x+c*(x+9)+s*z,p.z-s*(x+9)+c*z]
 function part(color,x,y,z,w,h,l,yaw=0,kind='box',roll=0){
  const [u,v]=world(x,z)
  put(color,u,y,v,w,h,l,angle+yaw,kind,roll)
 }
 function board(text,x,y,z,w,h,yaw=0,bg='#182344'){
  const [u,v]=world(x,z)
  sign(text,u,y,v,w,h,angle+yaw,bg)
 }
 const bowl=new T.Group()
 bowl.name='Red Bull Arena · Stadion im Stadion'
 const [x0,z0]=world(0,0)
 bowl.position.set(x0,0,z0);bowl.rotation.y=angle
 scene.add(bowl)
 // One coloured mesh for the entire curved bowl, with higher canopies on the sides.
 const xyz=[],rgb=[],tint=new T.Color()
 function quad(a,b,c,d,color){
  tint.set(color)
  for(const v of [a,b,c,a,c,d]){
   xyz.push(...v)
   rgb.push(tint.r,tint.g,tint.b)
  }
 }
 const polar=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*(r+23)]
 const N=96,da=TAU/N
 function span(a,r1,y1,r2,y2,paint,lift=0){
  const u=lift*Math.cos(a)**2,v=lift*Math.cos(a+da)**2
  quad(polar(a,r1,y1+u),polar(a+da,r1,y1+v),polar(a+da,r2,y2+v),polar(a,r2,y2+u),paint)
 }
 let seed=147
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<N;i++){
  const a=i*da,b=a+da/2,portal=Math.abs(Math.cos(b))<.46
  // Earth berm enclosing the old Zentralstadion, concrete ribs and striped seating.
  if(!portal){
   span(a,72,-.55,61,9,0x538442)
   span(a,61,9,61,27,i%3?0x9caab5:steel)
   span(a,37,-.7,37,2,indigo)
   span(a,36.9,1.35,36.9,1.84,i%6<3?red:ice)
  }
  for(let row=portal?12:0;row<20;row++){
   const r=37+row*1.2,y=2+row*1.19
   const walk=i%8===0||row===10
   span(a,r,y,r+1.2,y,walk?steel:0x9e1533)
   span(a,r+1.2,y,r+1.2,y+1.19,walk?0xc0c6c7:row%4?red:0x981438)
   if(walk)continue
   for(let j=0;j<3;j++){
    const [x,,z]=polar(a+da*(j+.5)/3,r+.55,0)
    const col=rand()<.52?red:rand()<.67?ice:indigo
    // Fold the distant crowd into the seating mesh rather than thousands of actors.
    const dx=Math.sin(b)*.36,dz=-Math.cos(b)*.36,h=y+1.1+rand()*.63
    quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,h,z+dz],[x-dx,h,z-dz],col)
    if(row%2===0)quad([x-dx*.65,h,z-dz*.65],[x+dx*.65,h,z+dz*.65],
     [x+dx*.65,h+.42,z+dz*.65],[x-dx*.65,h+.42,z-dz*.65],rand()<.7?0xf9bd91:0x613925)
   }
  }
  if(portal){
   span(a,51,14.4,61,14.4,steel)
   span(a,51,14.4,51,16.3,red)
   span(a,61,14.4,61,27,i%2?steel:blue)
  }
  // Upper red LED ring and scalloped roof with a translucent-looking front lip.
  span(a,60.9,25.9,60.9,27.2,i%8<6?red:ice)
  span(a,61,27.2,61,30,steel)
  span(a,66,29,60,30.5,i%2?blue:ice,8)
  span(a,60,30.5,35,33,i%4?0xc8dcec:ice,8)
  span(a,35,33,30,33.2,blue,8)
  span(a,30,33.2,30,32.4,ice,8)
  span(a,66,29,66,27.8,indigo,8)
  if(i%2===0){
   const [x,,z]=polar(a,61,0)
   const top=30+8*Math.cos(a)**2
   part(steel,x,(27+top)/2,z,.65,top-26,.65)
   const [u,,v]=polar(a,32,0)
   part(ice,u,top+1.8,v,2.1,.7,1.1,Math.PI/2-a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 bowl.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})))

 // Mowed turf, corner flags, penalty areas and the two tunnel portals.
 const pitch=place('Arena Mown Pitch',x0,-.55,z0,angle)
 if(!pitch){
  for(let i=0;i<16;i++)part(i%2?0x40a057:0x52b55a,0,-.28,(i-7.5)*6.5,68,.49,6.51)
  part(ice,0,-.025,0,68,.015,.25)
 }
 for(const side of sides){
  if(!pitch){
   part(ice,side*33.8,-.025,0,.24,.015,104)
   part(ice,0,-.025,side*51.7,68,.015,.24)
   part(ice,0,-.025,side*35,40,.015,.24)
  }
  for(const end of sides){
   if(!pitch)part(ice,20*end,-.025,side*43.3,.24,.015,16.8)
   const [fx,fz]=world(33.6*end+.4,side*51.5)
   if(place('Leipzig Corner Flag',fx,0,fz,angle,1.35,1.65,1))continue
   part(ice,33.6*end,1.3,side*51.5,.1,2.6,.1)
   part(red,33.6*end+.42,2.27,side*51.5,.84,.59,.08)
  }
  const front=side>0
  const dx=front?-.8:1.75
  const [tx,tz]=world(dx,side*76)
  const tunnel=place('Arena Player Tunnel',tx,-.5,tz,angle+(front?0:Math.PI),7.2,4.7,5.7)
  if(!tunnel){
   for(const k of sides){
    part(indigo,dx+k*17,7,side*76,5,15,23)
    part(red,dx+k*14.5,7,side*76,.3,14,23)
    part(ice,dx+k*14.26,6,side*76,.22,.26,23)
    for(let j=0;j<4;j++)part(ice,dx+k*16,8,side*(68+j*5),.85,13,.4)
   }
   part(indigo,dx,15,side*76,40,4,23)
   for(let j=0;j<5;j++)part(ice,dx,12.85,side*(66+j*5),31,.26,.7)
  }
  const yaw=front?0:Math.PI
  board('RED BULL ARENA',dx,18,side*88,38,7,yaw,'#c81038')
  board('RB LEIPZIG',dx,17,side*63.9,32,6,Math.PI-yaw,'#c81038')
  part(indigo,dx,18,side*87.6,39,7.4,.62)
  part(indigo,dx,17,side*64.4,33,6.5,.7)
  board('RB LEIPZIG',side*44,14,0,29,6,-side*Math.PI/2,'#be1234')
  part(indigo,side*44.6,14,0,.85,6.6,30)
 }
 // Floodlight pylons visible above the rim before the downhill approach.
 for(const x of [-43,43])for(const z of [-58,58]){
  const [px,pz]=world(x,z)
  if(place('Arena Twin Floodlight Pylon',px,0,pz,angle))continue
  part(steel,x,25,z,1.1,50,1.1)
  part(indigo,x,51,z,12,5,.9)
  for(const side of sides)for(let k=-2;k<=2;k++)for(let j=0;j<2;j++)
   part(0xfff8d3,x+k*2.15,50+j*2,z+side*.6,1.9,1.7,.35)
 }
 // Hand-held cards perform a wave. The paper burst follows the leading car.
 const cards=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),144)
 const tmp=new T.Object3D()
 const particles=new Float32Array(360*3),colors=[]
 for(let i=0;i<360;i++)colors.push(...new T.Color(i%3?red:ice).toArray())
 const paper=new T.BufferGeometry()
 paper.setAttribute('position',new T.BufferAttribute(particles,3))
 paper.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const confetti=new T.Points(paper,new T.PointsMaterial({vertexColors:true,size:.28}))
 cards.frustumCulled=confetti.frustumCulled=false
 bowl.add(cards,confetti)
 for(let i=0;i<144;i++)cards.setColorAt(i,new T.Color(i%8<4?ice:red))
 return (time,d)=>{
  const pos=wrap(d)
  cards.visible=pos>3450&&pos<4180
  confetti.visible=pos>3740&&pos<3960
  if(!cards.visible)return
  for(let i=0;i<144;i++){
   const a=TAU*i/144
   const y=22+3.4*Math.max(0,Math.sin(a*3+time*4))**3
   tmp.position.set(...polar(a,54,y))
   tmp.rotation.set(0,Math.PI/2-a,0)
   tmp.scale.set(2.2,1.65,.18);tmp.updateMatrix()
   cards.setMatrixAt(i,tmp.matrix)
  }
  cards.instanceMatrix.needsUpdate=true
  if(!confetti.visible)return
  for(let i=0;i<360;i++){
   const t=(time*.42+i*.618)%1
   particles[3*i]=-9+Math.sin(i*37.7)*17+2*Math.sin(i+time*3)
   particles[3*i+1]=15*(1-t*t)
   particles[3*i+2]=Math.sin(i*45.4)*43+12*t
  }
  paper.attributes.position.needsUpdate=true
 }
}
