import * as T from 'three'
import {point,halfWidth,narrowing} from '../route.js'

const {cos,sin,PI}=Math,turn=2*PI
const ivory=0xffefcf,granite=0xcebba8,blue=0x1e4362,ink=0x172b3b
const brass=0xedac40,bronze=0x367069,red=0xc63834,water=0x22b8c8
const sides=[-1,1]
const verge=(d,offset)=>point(d,halfWidth-narrowing(d)+offset).p

// One static mesh for folded glass, paving, curved façades and stonework.
// All points are in world coordinates, so the same edges meet exactly.
function surfaces(scene){
 const vertices=[],colors=[]
 const tint=new T.Color()
 function tri(c,a,b,d){
  vertices.push(...a,...b,...d)
  tint.set(c)
  for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
 }
 function quad(c,a,b,d,e){
  tri(c,a,b,d);tri(c,a,d,e)
 }
 function disc(c,x,y,z,w,l,n=24){
  const at=a=>[x+w*cos(a),y,z+l*sin(a)]
  for(let i=0;i<n;i++)tri(c,[x,y,z],at(turn*i/n),at(turn*(i+1)/n))
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}))
  m.name='Leipzig · Augustusplatz'
  scene.add(m)
 }
 return {tri,quad,disc,finish}
}

// Front faces along +Z in building coordinates.
function frame(put,x,z,angle){
 const c=cos(angle),s=sin(angle)
 const pos=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s]
 const box=(color,u,h,v,w,t,l,shape='box',tilt=0)=>put(color,...pos(u,h,v),w,t,l,angle,shape,tilt)
 return {pos,box}
}

export default function augustusplatz({scene,place,put,sign,tree,clear}){
 const skin=surfaces(scene)
 const tools={...skin,place,put,sign,tree,clear}
 plaza(tools)
 hochhaus(tools)
 gewandhaus(tools)
 paulinum(tools)
 mendebrunnen(tools)
 promenade(tools)
 skin.finish()
 return animation(scene)
}

function plaza({quad}){
 // Split the paving at the actual outside of the bend. The pale border
 // and the brass inlay frame a recessed row of darker paving stones.
 function edge(d,x,y){
  const p=verge(d,x)
  return [p.x,y,p.z]
 }
 const ribbons=[
  [.5,.95,.14,ivory],[.95,2.3,.12,0x806f68],[2.3,2.55,.14,brass],
  [2.55,5.5,.12,0xe7d2b6],[5.5,5.8,.14,0x9d816c]
 ]
 for(let d=338;d<700;d+=2){
  for(const [a,b,y,color] of ribbons){
   quad(color,edge(d,a,y),edge(d+2,a,y),edge(d+2,b,y),edge(d,b,y))
  }
  quad(0x77685d,edge(d,.5,-.18),edge(d+2,.5,-.18),edge(d+2,.5,.14),edge(d,.5,.14))
  const a=edge(d,5.8,.09),b=edge(d+2,5.8,.09)
  for(let i=0;i<10;i++){
   const p=(v,j)=>[v[0],v[1],v[2]+(-247-v[2])*j/10]
   const c=[0xcab7a4,0xd4c1ab,0xd8c6b3,0xe2cdb2][(i+Math.floor(d/10))%4]
   quad(c,p(a,i),p(b,i),p(b,i+1),p(a,i+1))
  }
 }
}

function hochhaus({quad,tri,place,put,sign,disc}){
 const x=456,z=-347
 // Six facets alternate between the concave sides of the book and its
 // narrow stone corners. Only the spine rises above the viewing platform.
 if(!place('Leipzig City Tower',451.5,0,-349)){
  const rim=[[-30,4],[9,-29],[14,-29],[21,22],[17,25],[-30,10]]
  const heights=[117,141.3,141.3,117,117,117]
  for(let side=0;side<6;side++){
   const next=(side+1)%6
   const [ax,az]=rim[side],[bx,bz]=rim[next],dx=bx-ax,dz=bz-az
   const edge=(u,y,r=0)=>{
    const curve=side%2?0:.072*sin(PI*u)
    return [x+ax+dx*u-dz*(curve-r),y,z+az+dz*u+dx*(curve-r)]
   }
   const top=u=>117+(heights[side]-117)*(1-u)**3+(heights[next]-117)*u**3
   const stone=side===2?0xe1d6c1:0xf8ebd3
   const n=side%2?1:24
   for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    function band(y,h,c){
     quad(c,edge(a,y),edge(b,y),edge(b,h),edge(a,h))
    }
    const pier=side%2||i===0||i===n-1||side===0&&i>=21||side===2&&i<=2
    if(pier)band(5,117,stone)
    else for(let j=0;j<28;j++){
     const y=5+j*4
     band(y,y+1.53,stone)
     const pane=[0x224661,0x26526e,0x396882,0x284e69][Math.floor(i/3+side+j/12)%4]
     band(y+1.53,y+4,j===26?ink:pane)
     if(i%4===0)quad(ink,edge(a,y+1.53,.001),edge(a+.004,y+1.53,.001),edge(a+.004,y+4,.001),edge(a,y+4,.001))
    }
    if(side<=2){
     const h0=side===1?heights[side]:top(a),h1=side===1?heights[next]:top(b)
     if(h1>117)tri(stone,edge(a,117),edge(b,117),edge(b,h1))
     if(h0>117)tri(stone,edge(a,117),edge(b,h1),edge(a,h0))
     quad(ivory,edge(a,h0),edge(b,h1),edge(b,h1+.7),edge(a,h0+.7))
     tri(0x70818a,[x,117,z],edge(b,h1),edge(a,h0))
    }else tri(0x70818a,[x,117,z],edge(b,117),edge(a,117))
   }
  }
  put(ink,467.5,148.5,-376,.78,13,.78)
  for(let j=0;j<4;j++)put(red,467.5,144+j*3,-376,.81,1.3,.81)
  put(red,467.5,154.74,-376,1.55,1.55,1.55,0,'tree')
 }
 sign('mdr',445,103,-360.5,29,12,-2.27,'#093d6c')
 sign('mdr',474.8,103,-350,28,12,1.71,'#093d6c')
 // Restaurant podium with portico and dark band of shadow.
 disc(0x968274,x,.16,z,37,33)
 if(!place('Panorama Portico',x,0,z-2)){
  put(blue,x,4,z,64,8,55)
  for(const y of [5,8])put(ivory,x,y,z,66,.8,57)
  for(let i=-30;i<=30;i+=5){
   put(ivory,x+i,3,z-28,.6,6,.6)
   put(0x82bbcb,x+i,6.6,z-27.6,4.4,1.7,.26)
  }
  for(const s of sides)for(let i=-24;i<=24;i+=4)put(ivory,x+32*s,4,z+i,.8,8,.28)
  for(let i=0;i<4;i++)put(i%2?granite:ivory,x,.76-i*.18,z-29-i,49,.24,1.08)
 }
 if(!place('Panorama Restaurant Header',456,3.3,-376.3,PI)){
  sign('PANORAMA',456,4.8,-376,20,2.4,PI,'#193d4f')
 }
}

function gewandhaus({place,put,sign,quad,tri}){
 const yaw=-2.84
 const {pos:p,box:b}=frame(put,294,-332,yaw)
 // Sandstone shoulders step outward beside the forward-canted foyer.
 if(!place('Leipzig Gewandhaus',...p(0,0,-24),yaw)){
  b(0xa88059,0,13,-33,90,26,43)
  b(0xd2a67b,0,27,-29,94,4,55)
  b(0xc39570,0,33,-33,62,10,30)
  b(0x937461,0,38,-33,63,1.8,31)
  for(const s of sides){
   b(0xd2a573,s*43,14,-6,9,28,21)
   b(0x986346,s*42,17,5,7,22,1.2)
   for(let i=0;i<5;i++)b(0xf1cfa0,s*(39+i*1.6),17,5.7,.76,22,.55)
   for(let i=0;i<9;i++){
    b(0x815848,s*45.4,11,-11-i*4.8,1,16,2.4)
    b(0xe4c091,s*45.5,20,-11-i*4.8,1,2.2,4.8)
   }
   b(granite,s*29,10.8,-1,22,1.2,2,'box',s*.49)
   b(brass,s*29,12.4,-1,22,.22,2,'box',s*.49)
  }
  // A stained-glass rhythm in the clerestory suggests the foyer mural.
  const paint=[0xf7b443,0xed7139,0x84416a,0xffcb71,0xff9b58,0xb64235]
  for(let j=0;j<20;j++){
   const u=j*3.8-38
   const pane=(a,y)=>p(a,y,y*.19-3.1)
   quad(j%3?blue:0x355975,pane(u,0),pane(u+3.8,0),pane(u+3.8,24),pane(u,24))
   for(let k=0;k<2;k++){
    const h=14+k*4+sin(.58*j)*2.5
    const lo=p(u,h-.4,h*.19-2.95),hi=p(u+3.8,h+.8,h*.19-2.52)
    const top=p(u+3.8,h+5,h*.19-1.74),left=p(u,h+3.4,h*.19-2.2)
    tri(paint[(j+k)%6],lo,hi,left)
    tri(paint[(j+k+2)%6],left,hi,top)
   }
   quad(0xd9bfa6,pane(u,0),pane(u+.33,0),p(u+.33,25,2.3),p(u,25,2.3))
   b(0xebc291,u+1.9,3.8,-1.7,3.35,5,.19)
   b(0x614745,u+1.9,3.8,-1.5,.18,5,.24)
  }
  b(0xffdfae,0,7.4,1,79,.78,9)
  b(ink,0,7.8,5.5,79,.28,.75)
  b(brass,0,13,.4,76,.41,1.6)
  b(0x69402c,0,25.8,1,84,3.4,7)
  b(ivory,0,27.7,1,86,.65,9)
  for(let i=0;i<7;i++)b(i%2?granite:ivory,0,1.39-i*.19,i*1.2,77,.22,1.24)
 }
 if(!place('Gewandhaus Cornice Sign',...p(0,23.8,5.1),yaw)){
  sign('GEWANDHAUS',...p(0,25.8,4.55),37,3.35,yaw,'#6f4129')
 }
 // The opera house closes the northern end of the fan-shaped square.
 const angle=-2.94
 const {pos:q,box:o}=frame(put,197,-334,angle)
 if(!place('Leipzig Opera',...q(0,0,-24),angle)){
  o(0xeed4a7,0,14,-30,73,28,53)
  o(0xb18461,0,28,-27,76,2,57)
  o(0xefe1c5,0,30,-27,78,2,59)
  o(0xe3c69d,0,34,-38,48,8,31)
  o(bronze,0,39,-38,50,4,33,'roof')
  o(blue,0,13,-3.3,69,22,.65)
  for(let i=-8;i<=8;i++){
   o(0xffedcc,4*i,14,0,.91,25,3)
   o(brass,4*i,25.6,0,1.5,1.2,3.5)
   o(0xedd19a,4*i,3,-2.5,3.8,5,.41)
   o(0xab7858,4*i,3,-2,.32,5,.35)
  }
  for(const s of sides){
   for(let j=0;j<11;j++)o(0x705952,s*36.6,16,-7-j*4.3,.52,16,2.4)
   o(red,s*23,17,1.75,7.4,15,.3)
   o(brass,s*23,10,1.95,7.4,.78,.26)
   o(brass,s*23,18,2,4,4,.9,'tree')
   o(0xefdcb5,s*34,14,0,5,28,6)
   o(bronze,s*34,30,0,4,3.6,4,'tree')
  }
  o(ivory,0,7,2,62,1,11)
  o(ink,0,7.75,7.5,62,.54,.67)
  for(let j=0;j<5;j++)o(j%2?granite:ivory,0,.99-j*.19,2+j,65,.24,1.12)
 }
 if(!place('Opera Leipzig Nameplate',...q(0,24,2.4),angle)){
  sign('OPER  LEIPZIG',...q(0,26,1.95),32,3.8,angle,'#8e3337')
 }
}

function paulinum({place,put,sign,tri,quad}){
 const yaw=-2.25
 const {pos:p,box:b}=frame(put,373,-322,yaw)
 if(!place('Leipzig Paulinum',...p(0,-.4,-20.6),yaw)){
  const stone=0xe6e1d3
  b(0x407e98,0,15,-23,44,31,45)
  for(const s of sides){
   for(let j=0;j<11;j++)b(stone,s*22.2,16,-2-j*4,.6,32,1)
   b(ivory,s*21.4,16,.5,2,33,3)
   b(0x437a94,s*21.4,36,.5,1.22,8,1.22,'cone')
  }
  // The displaced apex, glazed nave and traceried circular window
  // distinguish the Paulinum from the old brick and tile façades.
  const apex=5
  for(const s of sides){
   const u=s*22,dx=u-apex
   quad(0x538da0,p(u,31,0),p(apex,55,0),p(apex,55,-45),p(u,31,-45))
   b(ivory,(apex+u)/2,43,1,Math.hypot(dx,24)+2,2,2,'box',Math.atan(-24/dx))
  }
  tri(blue,p(-22,31,-45),p(22,31,-45),p(apex,55,-45))
  const roof=u=>55-24*Math.abs((u-apex)/(u>apex?17:27))
  for(let i=-20;i<20;i+=2){
   const h=roof(i),v=roof(i+2)
   const c=[0x398199,0x72b9cd,0x4ea2be,0x568ca2][Math.abs(i/2)%4]
   quad(c,p(i,0,0),p(i+2,0,0),p(i+2,v,0),p(i,h,0))
   b(0xc6e8ed,i,h*.5,.34,.31,h,.48)
  }
  for(let i=0;i<6;i++){
   const a=i*6-18
   b(0x173b59,a+3,13,.49,5.35,24,.34)
   tri(blue,p(a+.32,25,.75),p(a+5.68,25,.75),p(a+3,30,.75))
   for(const s of sides)b(ivory,a+3+s*1.43,27.5,1,.41,6,.45,'box',s*.53)
   for(let k=-1;k<=1;k++)b(0x80c7d9,a+3+k*1.6,13,.8,.39,24,.35)
   b(0x163b4b,a+3,3.55,1.2,5.6,6,.36)
   b(brass,a+3,3.55,1.45,.29,5.7,.26)
  }
  b(stone,0,7,1.6,42,.61,4)
  const circle=(r,a,v)=>p(2+cos(a)*r,37.5+sin(a)*r,v)
  for(let i=0;i<24;i++){
   const a=i*PI/12,d=(i+1)*PI/12
   tri(i%2?0x1d526f:0x306681,p(2,37.5,1),circle(7,a,1),circle(7,d,1))
   quad(ivory,circle(6.7,a,1.4),circle(7.5,a,1.4),circle(7.5,d,1.4),circle(6.7,d,1.4))
   if(i%2===0)b(ivory,2+cos(a)*3.5,37.5+sin(a)*3.5,1.45,7,.42,.4,'box',a)
  }
  b(brass,2,37.5,1.6,3,3,1.5,'tree')
  for(let j=0;j<5;j++)b(j%2?granite:ivory,0,.99-j*.19,2+j,46,.24,1.12)
 }
 if(!place('Paulinum Entrance Lettering',...p(0,6,3.96),yaw)){
  sign('PAULINUM',...p(0,7,3.66),18,2.1,yaw,'#11627b')
 }
 // Modern lecture wing framing the eastern edge of the campus.
 const wing=place('Leipzig Lecture Wing',455,-.5,-269,PI)
 if(!wing){
  put(0x98b8bd,455,10,-269,64,21,39)
  for(let y=3;y<21;y+=4)put(blue,455,y,-269,64.4,2.8,39.6)
  for(let x=424;x<488;x+=3)put(ivory,x,10,-289,.64,21,.75)
  put(ivory,455,21,-269,65,1,40)
 }
 sign('UNIVERSITÄT LEIPZIG',455,17,wing?-291.2:-289.55,33,3.55,PI,'#153e56')
}

const fountainX=340,fountainZ=-371
function mendebrunnen({place,put,quad,tri,disc}){
 const x=fountainX,z=fountainZ
 // Long quatrefoil basin, stepped outer coping, dark bronze figures
 // and a tall tapering obelisk in front of the concert hall.
 const pool=(a,r,y)=>{
  const petal=1+.095*cos(4*a)
  return [x+22*r*cos(a)*petal,y,z+14*r*sin(a)*petal]
 }
 if(!place('Mende Quatrefoil Pool',x,0,z)){
  const profile=[
   [1.32,.11,0x927c69],[1.27,.28,ivory],[1.15,.28,granite],
   [1.11,.5,ivory],[1,.5,0xab8b78],[1,1.05,granite],
   [.94,1.05,ivory],[.94,.83,bronze]
  ]
  for(let i=0;i<64;i++){
   const a=i*PI/32,b=(i+1)*PI/32
   for(let j=1;j<profile.length;j++){
    const [r,h]=profile[j-1],[s,k,c]=profile[j]
    quad(c,pool(a,r,h),pool(b,r,h),pool(b,s,k),pool(a,s,k))
   }
   tri(i%3?water:0x36bec7,[x,.83,z],pool(a,.94,.83),pool(b,.94,.83))
  }
  for(const [h,r,c] of [[1.1,13,bronze],[1.8,11,ink],[2.5,10,bronze],[3.3,9,granite],[4.2,8,brass],[5,7,bronze],[6,6,0x594037],[6.8,7,granite]]){
   put(c,x,h,z,r,1,r,PI/4,'cylinder')
  }
 }
 if(!place('Mende Obelisk',x,7,z,0,3.1,4.6,3.1)){
  const corner=(a,h,r)=>[x+cos(a)*r,h,z+sin(a)*r]
  for(let j=0;j<4;j++){
   const a=j*PI/2,b=a+PI/2
   quad(0xbe8060,corner(a,7,2.95),corner(a,22.4,1.57),corner(b,22.4,1.57),corner(b,7,2.95))
   tri(0xd79c7e,corner(a,22.4,1.57),[x,24.8,z],corner(b,22.4,1.57))
  }
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4
  if(!place('Mende Bronze Hippocamp',x+cos(a)*7.3,.3,z+sin(a)*7.3,PI/2-a)){
   const {box:b}=frame(put,x,z,PI/2-a)
   b(bronze,0,1.3,6.6,2.6,1.9,5.1,'tree')
   b(0x225251,0,2.4,7.3,2.4,2.8,3.8,'tree')
   b(bronze,0,3.8,7.8,1.7,2.7,1.7,'tree')
   b(0x387767,0,4.7,8.5,1.5,1.38,2.8,'tree')
   for(const s of sides){
    b(0x436e5c,s*1.16,3.5,6.5,1.5,3.1,.94,'tree',s*-.64)
    b(0x305748,s*.5,5.43,8.15,.28,.84,.42,'cone',-s*.16)
   }
  }
  // Faceted water splashes around the jet landings.
  const [u,,v]=pool(a,.79,1)
  disc(0x87e9e9,u,.86,v,1.7,.84)
  put(0xc0f4ed,u,.98,v,1.25,.78,1.25,0,'tree')
 }
}

const parade=[0x006f83,0xf5ae36,0xc83535,0x1d6cb1,0xeb663d,0x008f82]
const flags=[352,370,388,406,424,442,460,478,568,586,604,622,640]
const flagPositions=()=>flags.map(d=>verge(d,7.9))
function promenade({place,put,tree,clear,disc,sign,quad}){
 let seed=420781
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const choose=list=>list[Math.floor(rnd()*list.length)]
 function person(x,z,cheer=false){
  const shirt=choose(parade),skin=choose([0xd57e56,0xffbb87,0x964f3a,0xffd0a6])
  const h=.84+rnd()*.23
  disc(0x928171,x+.22,.15,z+.21,.69,.43,7)
  if(place(cheer?'Messe Cheering Visitor':'Augustusplatz Visitor',x,.1,z,-2.8+sin(x),h,h,h)){
   rnd()
   if(cheer)rnd()
   return
  }
  put(ink,x,.53*h,z,.48,.86*h,.44)
  put(shirt,x,1.23*h,z,.75,.86*h,.49)
  put(skin,x,1.93*h,z,.58,.68*h,.58,0,'tree')
  put(rnd()<.48?ink:shirt,x,2.14*h,z,.6,.26*h,.61)
  if(cheer){
   const side=rnd()<.5?1:-1
   put(shirt,x+.55*side,1.66*h,z,.27,.68,.31,0,'box',-.7*side)
   put(skin,x+.78*side,2.05*h,z,.25,.5,.26,0,'box',-.33*side)
  }
 }
 // Small groups leave open views, especially on the eastward jump.
 for(const d of [346,359,375,398,417,440,458,475,504,536,563,576,605,628,657]){
  const n=5+Math.floor(rnd()*6)
  for(let i=0;i<n;i++){
   const p=verge(d+(i%6-2)*1.43,3.2+Math.floor(i/6)*1.4+rnd()*.65)
   person(p.x,p.z,rnd()<.5)
  }
 }
 for(const p of flagPositions()){
  put(ink,p.x,4.85,p.z,.17,9.7,.17)
  put(brass,p.x,9.86,p.z,.42,.42,.42,0,'tree')
  put(granite,p.x,.5,p.z,.85,1,.85,0,'cylinder')
 }
 // Café tables and chairs occupy the curved corner outside the opera.
 for(let i=0;i<12;i++){
  const p=verge(351+i*9,14.5+(i%2)*5+Math.max(0,i-8)*4)
  const {x,z}=p
  if(!clear(x,z,4.5))continue
  disc(0xaa9383,x+1,.16,z+1,3.9,3.3)
  const parasol=place('Opera Terrace Parasol',x,0,z,0,2.35,1.83,2.35)
  if(!parasol)put(ink,x,2,z,.17,4,.17)
  if(!place('Opera Bistro Table',x,0,z,0,2.4,1.95,2.4)){
   put(0x985e3c,x,.74,z,.69,1.36,.69,0,'cylinder')
   put(ivory,x,1.41,z,2.8,.18,2.8,0,'cylinder')
  }
  if(!parasol){
   put(ivory,x,3.52,z,7,.21,7,0,'cylinder')
   put(i%2?red:0x117d77,x,4.32,z,7,1.6,7,0,'cone')
  }
  for(const s of sides){
   if(!place('Opera Bistro Chair',x+s*1.86,0,z,-s*PI/2,2,2,2)){
    put(0x734127,x+s*1.86,.63,z,.91,1,.87)
    put(0x734127,x+s*2.23,1.28,z,.18,1.29,.87)
   }
   person(x+s*1.73,z)
   if(!place('Opera Coffee Cup',x+s*.9,1.5,z,0,2,2,2)){
    put(ivory,x+s*.9,1.7,z,.32,.5,.32,0,'cylinder')
   }
  }
 }
 // A double-deck city bus waits at the edge of the old town.
 if(!place('Leipzig Double Decker',230,0,-360,-.27,1.55,1.56,1.73)){
  const {box:b}=frame(put,230,-360,-.27)
  b(ink,0,.68,0,3.6,.6,15)
  b(red,0,3.09,0,3.4,4.68,15.2)
  for(const h of [2.26,4.55])b(ink,0,h,0,3.52,1.39,15.28)
  b(brass,0,3.24,0,3.54,.34,15.34)
  for(let i=-6;i<=6;i+=2)b(red,0,3.5,i,3.63,3.8,.16)
  b(ivory,0,5.42,0,3.6,.22,15.4)
  for(const s of sides){
   b(ink,0,.79,5*s,3.79,1.4,1.53,'tree')
   b(ivory,s*.99,1,-7.66,.58,.37,.11)
  }
 }
 for(let i=0;i<16;i++)person(236+rnd()*3,-367+i*1.1)
 // Two rows of lindens, flower beds and low benches connect the buildings.
 for(let i=0;i<7;i++){
  tree(152+i*10,-345-i*1.6,7+rnd()*3)
  tree(156+i*11,-257,10+rnd()*3)
 }
 for(let i=0;i<8;i++){
  const x=260+i*12,z=-356-(x-260)*.29
  if(Math.abs(x-fountainX)<35)continue
  if(place('Augustusplatz Rose Bed',x,0,z,-.24,2.85,2.5,2.9))continue
  put(ivory,x,.58,z,8,1.16,3,-.24)
  put(0x337044,x,1.29,z,7.7,.83,2.85,-.24)
  for(let j=-3;j<=3;j++)put(j%2?red:brass,x+j,1.91,z+j*.24,1.13,.77,1.3,0,'tree')
 }
 for(let i=1;i<8;i++){
  const x=365+i*7,z=-365+i*.32
  if(!place('Augustusplatz Granite Seat',x,0,z)){
   disc(0x9a8673,x,.14,z,3.1,2.4)
   put(granite,x,.39,z,5.4,.74,2)
   put(0x95562e,x,.79,z,5.6,.22,2.2)
  }
  if(i%2)tree(x,z+3.1,7.5)
  else person(x+.4,z-1.6)
 }
 for(let i=0;i<18;i++)person(276+rnd()*54,-345+rnd()*3)
 if(!place('Augustusplatz Plaza Sign',164,0,-351,-2.14)){
  sign('AUGUSTUSPLATZ',164,3.9,-351,13,1.7,-2.14)
  put(ink,164,1.96,-351,.25,4,.25)
 }

 // The sheltered cycle stand sits just beyond the fountain, below the
 // sightline to the tower. Each wheel is an open ring rather than a disc.
 const {pos:p,box:rack}=frame(put,395,-377,2.95)
 rack(0x8c7c72,0,.2,0,35,.18,7)
 const shelter=place('Augustusplatz Bike Shelter',...p(-12,.29,0),2.95,2.06,1.85,2.9)
 if(shelter)for(const u of [-4,4,12])place('Augustusplatz Bike Shelter',...p(u,.29,0),2.95,2.06,1.85,2.9)
 if(!shelter){
  for(let i=-16;i<=16;i+=8){
   rack(blue,i,2.3,-1.7,.32,4.6,.32)
   rack(brass,i,4.55,0,.26,.23,7)
  }
  rack(0x288e99,0,4.78,0,34,.24,7.2)
  rack(ink,0,4.61,3.34,34,.52,.5)
  rack(brass,0,4.66,3.66,34,.19,.15)
 }
 for(let i=-4;i<=4;i++){
  const u=i*3.4
  if(place('Augustusplatz City Bike',...p(u,.29,.7),2.95,1.62,1.62,1.62))continue
  const tint=i%2?brass:0x1699bc
  for(const s of sides){
   const rim=(a,r)=>p(u+s*.91+r*cos(a),.8+r*sin(a),.7)
   for(let j=0;j<12;j++){
    const a=turn*j/12,b=a+turn/12
    quad(ink,rim(a,.39),rim(a,.53),rim(b,.53),rim(b,.39))
   }
   rack(tint,u+s*.72,1.19,.7,.13,.98,.14,'box',s*.34)
   rack(tint,u+s*.4,1.13,.7,.14,1.08,.14,'box',-s*.89)
  }
  rack(tint,u,1.42,.7,1.22,.13,.14)
  rack(ink,u+.48,1.66,.7,.58,.13,.3)
  rack(ink,u-.52,1.82,.7,.18,.17,.84)
  rack(blue,u+.91,.58,.2,.17,.95,.94)
 }
 if(!place('Cycle Hire Terminal',...p(17.1,.29,1.5),2.95,2,2,2)){
  rack(ink,17.1,1.97,1.5,1.65,3.62,.65)
  rack(0x7be6de,17.1,2.49,1.86,1.35,1.51,.1)
 }
 for(const i of [-16,-8,8,16]){
  const [x,,z]=p(i,0,4.3)
  person(x,z)
 }
 // Small stalls for festival programmes and flowers on the western edge.
 for(let i=0;i<3;i++){
  const x=268+12*i,z=-377+i*2.7
  const hue=i===1?red:bronze
  disc(0x988470,x+1,.18,z+1,6,4)
  if(place('Leipzig Flower Stall',x,0,z,PI,2.6,2.5,2.75))for(let k=0;k<9;k++)rnd()
  else{
   put(0x8a5336,x,1.2,z,8,2,5)
   put(ivory,x,2.24,z,8.5,.19,5.45)
   for(const s of sides)for(const t of sides)put(ink,x+s*3.9,3.6,z+t*2.2,.16,3.3,.16)
   put(hue,x,6.1,z,10,2.8,7,0,'roof')
   for(let k=-4;k<=4;k++){
    put(k%2?ivory:hue,x+k,4.65,z-3.5,1,.69,.19)
    put(choose(parade),x+k*.83,2.7,z-1.6,.84,.83,.94,0,'tree')
   }
  }
  for(let k=0;k<6;k++)person(x-3.4+k*1.35,z-4.1-rnd()*1.8)
 }
}

// A single moving mesh carries both the fountain arcs and the woven
// banners. Dynamic coordinates are absolute functions of race time.
function animation(scene){
 const positions=[],indices=[],colors=[],update=[]
 function strip(segments,tint,move){
  const first=positions.length/3,shade=new T.Color()
  for(let i=0;i<=segments;i++){
   const j=first+i*2
   positions.push(0,0,0,0,0,0)
   shade.set(tint(i))
   colors.push(shade.r,shade.g,shade.b,shade.r,shade.g,shade.b)
   if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
  }
  update.push((time,buffer)=>move(time,buffer,first,segments))
 }
 flagPositions().forEach(({x,z},index)=>{
  const main=index%2?0x134d95:0xfab821
  const alternate=index%2?0xffdc5d:0x155695
  strip(12,i=>i===2||i===3||i===10?alternate:main,(t,p,first,n)=>{
   for(let i=0;i<=n;i++){
    const u=i/n,wave=t*3.4+index+i*.44
    const y=9.6-u*5
    p.setXYZ(first+i*2,x,y,z)
    p.setXYZ(first+i*2+1,x+1.25+.52*sin(wave),y+.23*cos(wave),z+2.55+.24*cos(wave))
   }
  })
 })
 for(let i=0;i<8;i++){
  const a=i*PI/4,dx=cos(a),dz=sin(a)
  const reach=.79*(1+.095*cos(4*a))
  for(let axis=0;axis<2;axis++)strip(18,j=>j%3===0?0xf5ffff:0x78dfed,(t,p,first,n)=>{
   const height=4.8+1.8*sin(t*2.35+i*PI/2)
   for(let j=0;j<=n;j++){
    const u=j/n,r=.135+.042*sin(j-t*15)
    const x=fountainX+dx*(9.7+(reach*22-9.7)*u)
    const z=fountainZ+dz*(9.7+(reach*14-9.7)*u)
    const y=4.73-3.85*u+height*4*u*(1-u)
    if(axis){
     p.setXYZ(first+2*j,x,y+r,z)
     p.setXYZ(first+2*j+1,x,y-r,z)
    }else{
     p.setXYZ(first+2*j,x+r*dz,y,z-r*dx)
     p.setXYZ(first+2*j+1,x-r*dz,y,z+r*dx)
    }
   }
  })
 }
 const geo=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.boundingSphere=new T.Sphere(new T.Vector3(320,5,-370),182)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.name='Leipzig · Mendebrunnen und Fahnen'
 scene.add(mesh)
 const animate=t=>{
  for(const move of update)move(t,pos)
  pos.needsUpdate=true
 }
 animate(0)
 return animate
}
