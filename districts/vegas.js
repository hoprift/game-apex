import {formaActor} from '../sole-forma.js'
import * as T from 'three'
import {length,point,roadPoint,layout} from '../route.js'

const gold=0xffc149,pink=0xff287c,ice=0x5ffbff,cream=0xfff1b3,ink=0x161330,
 red=0x971337,glass=0x252658,stone=0x5f5576,sides=[-1,1]

// An emissive LED skin. The moving sun sets behind striped dunes on the sphere.
function show(scene,p){
 const shell=formaActor('vegas',scene,'Strip Sunset Sphere',p.x,p.y-5,p.z)
 const mat=new T.ShaderMaterial({
  defines:shell?{FORMA_SHELL:1}:{},
  uniforms:{time:{value:0}},
  vertexShader:`varying vec3 dir;
   void main(){
    #ifdef FORMA_SHELL
     dir=normalize(position-vec3(0.,49.,0.));
    #else
     dir=normal;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`uniform float time;
   varying vec3 dir;
   void main(){
    vec3 n=normalize(dir);
    vec2 uv=vec2(atan(n.z,n.x),asin(n.y));
    float u=uv.x+.14*time;
    float h=uv.y+.18*sin(5.*u+.45*time)+.05*cos(11.*u);
    vec3 col=mix(vec3(1.,.017,.23),vec3(.05,.003,.48),smoothstep(.0,1.3,h));
    float sun=length(vec2(sin(1.5*u)*.8,uv.y-.18));
    col+=.13*vec3(1.,.19,.01)/(.15+sun);
    if(sun<.53 && (uv.y>.24 || sin(uv.y*49.)>-.33))
      col=vec3(1.,.31+uv.y,.049);
    if(h<0.) col=mix(vec3(.015,.006,.12),vec3(.03,1.,1.),pow(.5+.5*cos(h*27.+time*2.),7.)*exp(h*1.6));
    float grid=sin(uv.y*200.)*sin(uv.x*200.);
    gl_FragColor=vec4(col*(.8+.2*grid),1.);
    #include <colorspace_fragment>
   }`
 })
 if(shell){
  shell.levels[0].object.material.dispose()
  for(const {object} of shell.levels)object.material=mat
 }else{
  const globe=new T.Mesh(new T.SphereGeometry(49,64,40),mat)
  globe.position.copy(p);globe.position.y+=44
  scene.add(globe)
 }
 return t=>mat.uniforms.time.value=t
}

export default function vegas({scene,put,clear,heightAt,place=()=>false}){
 function frame({p,angle}){
  const c=Math.cos(angle),s=Math.sin(angle)
  const drawPart=(color,x,y,z,w,h,l,kind,tilt)=>put(color,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,w,h,l,angle,kind,tilt)
  drawPart.place=(name,x=0,y=0,z=0,yaw=0,sx=1,sy=1,sz=1,tint)=>
   place(name,p.x+x*c+z*s,p.y+y,p.z+z*c-x*s,angle+yaw,sx,sy,sz,tint)
  return drawPart
 }
 const panels=new Map(),reels=[]
 function sign(text,d,x,y,w,h,angle=0){
  if(!panels.has(text)){
   const canvas=document.createElement('canvas')
   canvas.width=1024;canvas.height=256
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#280b37';ctx.fillRect(0,0,1024,256)
   ctx.strokeStyle='#fe227a';ctx.lineWidth=12;ctx.strokeRect(8,8,1008,240)
   ctx.fillStyle='#ffef94'
   for(let i=32;i<1020;i+=32)for(const j of [28,228])ctx.fillRect(i-6,j-6,12,12)
   ctx.font='italic 900 156px Arial';ctx.textAlign='center'
   ctx.shadowBlur=15;ctx.shadowColor='#ff5220'
   ctx.fillText(text,502,182,922)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   panels.set(text,new T.MeshBasicMaterial({map}))
  }
  const pose=point(d,x),m=text==='7 7 7'?new T.Object3D():new T.Mesh(new T.PlaneGeometry(w,h),panels.get(text))
  m.position.copy(pose.p);m.position.y+=y;m.rotation.y=pose.angle+angle
  if(text==='7 7 7'){
   m.scale.set(w,h,1);m.updateMatrix();reels.push(m.matrix)
  }else scene.add(m)
 }
 const lots=[]
 function claim(p,r){
  if(!clear(p.x,p.z,r)||lots.some(([q,size])=>(p.x-q.x)**2+(p.z-q.z)**2<(r+size)**2))return false
  lots.push([p,r])
  return true
 }
 const globe=point(259,-79)
 claim(globe.p,53)
 const animate=show(scene,globe.p),base=frame(globe)
 base(ink,0,-8,0,71,26,71,'cylinder')
 for(let i=0;i<4;i++)base(i%2?pink:ice,0,.4+1.5*i,0,72,.5,72,'cylinder')
 // Each nozzle traces two parabolas. Water jets run in a travelling wave.
 const pools=[]
 for(const [d,x] of [[164,40],[1190,-41],[2130,42],[length-115,-51]]){
  const a=point(d,x)
  if(!claim(a.p,25))continue
  const b=frame(a)
  b(ink,0,-8,0,47,18,47,'cylinder')
  b(ice,0,1.18,0,46,.42,46,'cylinder')
  b(0x0877c9,0,1.49,0,44,.3,44,'cylinder')
  b(gold,0,3,0,8,3,8,'cylinder')
  b(cream,0,6,0,5,5,5,'tree')
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(24*2*32*3),3)
  geo.setAttribute('position',pos)
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,11,0),30)
  const spray=new T.Points(geo,new T.PointsMaterial({color:0xaaeeff,size:.6,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}))
  spray.position.copy(a.p);scene.add(spray)
  pools.push([a.p,pos])
 }
 // Keep buildings back from the casino wings, the parking decks and the valet lane.
 for(let d=1390;d<1715;d+=20)lots.push([point(d).p,28])
 for(let d=840;d<1090;d+=15)lots.push([roadPoint(d,4.75).p,25])
 for(let d=2185;d<2350;d+=16)lots.push([point(d,-13).p,10])
 for(const [start,end] of [[2470,2630],[3050,3230]]){
  for(let d=start;d<=end;d+=16)lots.push([point(d).p,49])
 }
 // The elevated shuttle connects both climbs. Keep the land under the
 // guideway clear, including the two station platforms.
 for(let z=-510;z<=550;z+=26)lots.push([new T.Vector3(340,0,z),23])
 const colors=[pink,ice,gold,0xaf76ff,0xff561b]
 function hotel(pose,k,rear){
  const {p}=pose,r=rear?27:23
  if(!claim(p,r))return
  const b=frame(pose),h=rear?41+k*31%93:15+k*13%54
  const trim=colors[k%5],wall=[glass,0x423468,0x132d4f,0x5f3242][k%4]
  const floor=Math.min(-6,heightAt(p.x,p.z)-p.y-9)
  b(stone,0,(floor+5)/2,0,26,5-floor,32)
  const pyramid=k%7===0,roundHotel=k%4===0
  const name=pyramid?'Strip Pyramid Hotel':roundHotel?'Strip Violet Rotunda':'Strip Rose Needle Hotel'
  if(b.place(name,0,0,0,0,1,pyramid?1:roundHotel?(h+6)/46.93:(h+19)/86))return
  b(trim,0,5,0,26.4,.61,32.4)
  if(k%7===0){
   b(ink,0,22,0,31,34,31,'roof')
   b(gold,0,37,0,4,4,4,'roof')
   b(ice,0,56,0,.68,36,.68)
   return
  }
  const round=k%4===0?'cylinder':'box'
  b(wall,0,h*.5+2,0,21,h-4,28,round)
  for(let i=8;i<h-1;i+=rear?8:4.7)b((k+i)%3<1?trim:0xbcafd3,0,i,0,21.5,.74,28.5,round)
  for(const s of sides)b(trim,0,h*.5+3,s*14,2,h-5,.64)
  b(trim,0,h,0,22,1.25,29,round)
  b(ink,0,h+3,0,17,5,18,round)
  b(trim,0,h+5.5,0,17,.4,18,round)
  if(k%3===0)b(gold,0,h+12,0,2,15,2,'cone')
 }
 for(let i=0;i<length/52;i++)for(const s of sides)hotel(point(i*52,43*s),i*2+(s>0?1:0),false)
 for(let x=-270;x<1250;x+=64)for(let z=-638;z<680;z+=67){
  const k=Math.round(Math.abs(x*17+z*13))
  if(k%5)hotel({p:new T.Vector3(x,heightAt(x,z),z),angle:0},k,true)
 }
 // Fan palms and a low gold-lit boulevard edge alternate with the marquee signs.
 for(let d=6;d<length;d+=21)for(const s of sides){
  if(d>2440&&d<2655||d>3010&&d<3270)continue
  if(d>1370&&d<1720||s>0&&d>806&&d<1110||s<0&&d>2170&&d<2370)continue
  const pose=point(d,s*14),b=frame(pose),h=7+(d%5)
  const scale=(h+1)/4.44
  if(b.place('Strip Fan Palm',0,-.5,0,d,scale,scale,scale))continue
  b(0x995344,0,(h-5)/2,0,.63,h+5,.63,'cylinder')
  for(let j=0;j<5;j++){
   const a=j*2*Math.PI/5
   put(j%2?0x0f987b:0x2dcb94,pose.p.x+Math.cos(a)*1.5,pose.p.y+h,pose.p.z-Math.sin(a)*1.5,4.9,.76,1.44,a,'tree',-.27)
  }
  b(gold,0,h-.6,0,1.25,.78,1.25,'tree')
 }
 for(const [d,label] of [[75,'VEGAS'],[1386,'JACKPOT'],[1694,'777'],[length-65,'VEGAS']]){
  const b=frame(point(d))
  if(!b.place('Strip Jackpot Portal')){
   for(const s of sides)b(gold,12*s,4,0,1.4,16,1.4)
   b(red,0,11.8,0,29,7,2)
   b(gold,0,15.4,0,30,.48,2.4)
  }
  sign(label,d-1.3,0,11.8,27,6.6)
 }
 // The parking aisle follows the upper route. Each bay is attached to the
 // actual deck rather than a parallel road at a guessed elevation.
 const parking=layout.fork+layout.rise
 for(let d=parking;d<layout.fork+layout.fall;d+=5){
  const b=frame(roadPoint(d,4.75)),i=(d-parking)/5
  const stack=b.place('Strip Parking Stack',11,-13.06)
  for(let j=0;j<=3;j++){
   const y=-j*4.25
   if(!stack){
    b(stone,11.3,y-.46,0,12.4,.83,7)
    b(j===0?ice:gold,17.5,y+.2,0,.5,1.1,7)
   }
   if((i+j)%3!==1){
    if(b.place('Strip Valet Coupe',10,y))continue
    b(colors[(i+j)%5],10,y+.56,0,4.6,.95,2.12)
    b(ink,10,y+1.28,0,2.56,.64,1.95)
    b(cream,7.68,y+.7,0,.08,.23,1.5)
    for(const z of [-1.25,1.25])b(ink,9+z,y+.32,.94,.68,.64,.34,'tree')
   }
  }
  if(!stack){
   if(i%2===0)for(const x of [6.4,16])b(0x9494a9,x,-10,2,.81,32,.88)
   b(ink,11,5.6,0,14,.62,7)
   b(ice,4.1,5.5,0,.43,.46,7)
  }
 }
 // A red carpet arcade with alternating gaming tables and rows of reel machines.
 for(let d=1400;d<=1700;d+=5){
  const b=frame(point(d)),i=(d-1400)/5
  if(!(i%3===0&&b.place('Strip Casino Ceiling',0,7.5))){
   b(ink,0,13,0,49,2,8)
   b(red,0,11.97,0,14,.22,6)
   if(i%3===0){
    b(gold,0,11.3,0,46,.85,.67)
    b(gold,0,10.6,0,.31,2,.31)
    for(let j=0;j<3;j++)b(j===1?cream:gold,0,9.85-j*.59,0,5-j*1.45,.62,5-j*1.45,'cylinder')
   }
  }
  for(const s of sides){
   if(!b.place('Strip Gaming Arcade',s*17,-.55,0,-s*Math.PI/2,.38,1,1.8)){
    b(red,s*17,-4,0,14.7,8,7.5)
    b(0x521541,23*s,6,0,2,13,8)
    b(gold,8*s,11.8,0,.8,.58,6)
   }
   if(i%3===0){
    if(!b.place('Strip Casino Column',18*s)){
     b(cream,18*s,5.8,0,1.7,12,1.7,'cylinder')
     for(const y of [.6,10.6])b(gold,18*s,y,0,2.5,1.5,2.5,'cylinder')
    }
    if(!b.place('Emerald Gaming Table',13*s,0,0,0,2.7,2.5,2.7)){
     b(ink,13*s,1,0,2,2,2,'cylinder')
     b(gold,13*s,2,0,5,.44,5,'cylinder')
     b(0x069865,13*s,2.25,0,4.65,.18,4.65,'cylinder')
     for(let j=0;j<3;j++)b(colors[j],12.2*s,2.56,j*.54-.54,.41,.5,.41,'cylinder')
    }
   }else{
    if(!b.place('Strip Triple Seven',14*s,0,0,-s*Math.PI/2,3,3,3)){
     b(ink,14*s,2.6,0,2.4,5.2,3.8)
     b(pink,14*s,5.18,0,2.6,.4,4.1)
     b(gold,12.67*s,1.97,0,.7,.39,3.8)
     for(let j=-1;j<2;j++)b(cream,12.73*s,3.46,j*1.13,.23,1.56,1)
     sign('7 7 7',d,12.55*s,3.47,3.46,1.53,-s*Math.PI/2)
    }
    if(!b.place('Casino Velvet Stool',11.32*s,0,0,0,2.5,2,2.5)){
     b(gold,11.32*s,.64,0,.25,1.3,.25,'cylinder')
     b(red,11.32*s,1.31,0,1.34,.4,1.34,'cylinder')
    }
   }
  }
 }
 if(reels.length){
  const slots=new T.InstancedMesh(new T.PlaneGeometry(),panels.get('7 7 7'),reels.length)
  reels.forEach((m,i)=>slots.setMatrixAt(i,m))
  scene.add(slots)
 }
 for(let d=2200;d<=2340;d+=10){
  const b=frame(point(d))
  if(!b.place('Strip Valet Canopy',-9,-.75)){
   b(red,-9,6.8,0,14,.75,12)
   b(gold,-2,6.55,0,.47,.86,11)
   b(gold,-11,2,0,.6,10,.6)
  }
  b(ink,-13,-3,0,7,6,12)
  if(!b.place('Strip Valet Coupe',-13,0,0,Math.PI/2,1.1,1,1)){
   b(colors[(d/10)%5],-13,.58,0,2.43,1.15,5.1)
   b(glass,-13,1.48,0,2.25,.89,2.96)
  }
 }
 if(!frame(point(2193.7,-9)).place('Strip Valet Fascia',0,5.63))sign('VALET',2194,-9,6.8,12,2.1)
 const updateStrip=nightStrip(scene,frame,sign,heightAt,clear)
 return (time,d)=>{
  animate(time)
  updateStrip(time,d)
  const eye=point(d).p
  for(const [center,pos] of pools){
   if(center.distanceToSquared(eye)>460**2)continue
   for(let i=0;i<48;i++){
    const a=i*Math.PI/12,r=i<24?10:17
    const h=(i<24?18:9)*(1+.5*Math.sin(2*time+3*a))
    for(let j=0;j<32;j++){
     const t=(j/32+time*.72)%1,rho=r+(i<24?-6:4)*t
     pos.setXYZ(32*i+j,Math.cos(a)*rho,1.7+4*h*t*(1-t),Math.sin(a)*rho)
    }
   }
   pos.needsUpdate=true
  }
 }
}

function nightStrip(scene,frame,sign,heightAt,clear){
 const stage=(d,x=0)=>frame(point(d,x))
 function vehicle(b,x,y,z,color,cab=false){
  if(cab?b.place('Strip Taxi Sedan',x,y,z):b.place('Strip Valet Coupe',x,y,z,Math.PI/2,1.1,1,1))return
  b(ink,x,y+.37,z,2.25,.58,4.7)
  b(color,x,y+.87,z,2.15,.77,5.2)
  b(glass,x,y+1.49,z+.08,1.98,.67,2.83)
  b(color,x,y+1.86,z+.08,1.95,.14,2.86)
  if(cab)b(cream,x,y+2.06,z,.89,.34,.45)
  for(const a of sides){
   b(cream,x+a*.78,y+.9,z-2.63,.43,.32,.11)
   b(pink,x+a*.78,y+.9,z+2.63,.43,.32,.11)
  }
 }
 function crowd(b,x,y,z,col){
  if(b.place('Strip Show Guest',x,y,z,x<0?Math.PI/2:-Math.PI/2))return
  b(ink,x,y+.43,z,.51,.86,.38)
  b(col,x,y+1.17,z,.76,.83,.44)
  b(0xf7a46d,x,y+1.8,z,.55,.57,.53,'tree')
  b(ink,x,y+2,z,.59,.22,.52)
 }
 // The hilltop pools step uphill. Each basin has its own level and nozzles.
 const jets=[]
 for(let i=0;i<9;i++){
  const d=2506+11*i,p=point(d),b=frame(p),r=4+3*Math.sin(Math.PI*i/8)
  b(stone,0,-1.3,0,r*2+1,4.7,11.3)
  const terrace=b.place('Strip Fountain Terrace',0,0,0,0,(r*2+1)/17,1,1)
  if(!terrace){
   b(gold,0,1.12,0,r*2+1,.32,11.3)
   b(0x066bce,0,1.38,0,r*2,.24,10.6)
  }
  for(const s of sides){
   if(!terrace)b(ice,s*r,1.55,0,.24,.31,11)
   for(let j=-2;j<=2;j++){
    const root=point(d+j*1.78,s*(r-1.1)).p
    root.y=p.p.y+1.5
    jets.push({root,phase:i*.7+j*.24,s})
   }
  }
  // Open-air stage with tiered seating faces the fountain across the left lane.
  const seats=b.place('Strip Amphitheatre',-30,-1.3,0,Math.PI/2,.84,1,1)
  if(!seats)for(let k=0;k<4;k++){
   const x=-25-3*k
   b(ink,x,-3+k*.68,0,3.3,6+1.36*k,12.4)
   b(k%2?pink:ice,x+1.5,1.36*k,0,.36,.25,12.4)
   for(let j=-1;j<=1;j++)crowd(b,x,k*1.36,j*2.7,[gold,ice,pink][(i+j+4+k)%3])
  }
  b(glass,-38,3,0,2,17,13)
  b(i%2?ice:pink,-37,8,0,.8,7,1)
  // Full-height hotel arcade, with check-in counters and gilded chandeliers.
  b(red,32,-3.3,0,16,7,14)
  const arcade=b.place('Strip Grand Hotel Arcade',29.25,-.3,0,-Math.PI/2)
  if(!arcade){
   b(ink,25,11,0,29,2.2,14.4)
   b(gold,11,10.1,0,.55,1.62,13)
   b(cream,24.5,4.6,3,1.32,12.2,1.32,'cylinder')
  }
  if(!b.place('Grand Hotel Pendant',17,6.6,0,0,2.4,2.4,2.4)){
   b(gold,17,9.1,0,.23,2.1,.23)
   for(let k=0;k<3;k++)b(k===1?cream:gold,17,8-k*.45,0,3.6-k,.51,3.6-k,'cylinder')
  }
  if(!arcade){
   b(glass,42,18,0,12,53,14)
   for(let k=0;k<8;k++)b(k%3?cream:pink,35.9,10+k*4.6,0,.48,1.13,13.2)
  }
  if(i%2){
   if(!b.place('Strip Check In Desk',28,.2,0,-Math.PI/2,2.8,1.6,2.4)){
    b(0x853323,28,1.06,0,1.5,1.72,7)
    b(gold,28,1.98,0,1.93,.19,7.23)
   }
   for(const s of sides)crowd(b,29.42,.18,s*1.4,cream)
  }else{
   if(!b.place('Hotel Lounge Sofa',28,.2,0,-Math.PI/2,2.5,2.2,2.6)){
    b(ink,28,.8,0,2.6,1.2,6)
    b(red,28.8,1.84,0,1.3,1.34,6)
   }
   if(!b.place('Brass Lounge Table',26,.2,0,0,2.4,2,2.4)){
    b(gold,26,.76,0,1.75,1,1.75,'cylinder')
   }
  }
 }
 sign('GRAND HOTEL',2499,14,10.7,20,3.1)
 const geo=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(jets.length*18*3),3)
 geo.setAttribute('position',dots)
 const spray=new T.Points(geo,new T.PointsMaterial({color:0x5effff,size:.45,transparent:true,opacity:.91,blending:T.AdditiveBlending,depthWrite:false}))
 spray.frustumCulled=false
 scene.add(spray)

 // The motel cinema faces approaching racers above a small parking court.
 for(let d=3108;d<=3172;d+=8){
  const b=stage(d)
  if(!b.place('Strip Cinema Parking Pad',0,-1.7)){
   b(ink,0,-.8,0,27,2,9)
   for(const s of sides){
    b(ice,13.3*s,.32,0,.28,.26,9)
    b(cream,s*6,.23,3.65,11,.05,.13)
   }
  }
  if(d<3156)for(let k=-2;k<=2;k++)if((d/4+k)%4)
   vehicle(b,k*4.1,.22,0,[gold,ice,red,cream,stone][k+2])
 }
 const screen=stage(3159)
 const cinema=screen.place('Strip Sunset Cinema')
 if(!cinema){
  for(const s of sides)screen(stone,10*s,6,0,1.8,13,1.4)
  screen(ink,0,11,0,26,13,1.1)
  for(const y of [4.6,17.4])screen(pink,0,y,.5,26,.42,.4)
 }
 if(!screen.place('Drive In Roof Sign',0,17.4))sign('DRIVE IN',3158,0,19,17,3.1)
 const movie=new T.Mesh(new T.PlaneGeometry(24.4,11.6),new T.ShaderMaterial({
  uniforms:{clock:{value:0}},vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float clock;
   void main(){
    vec2 p=v-vec2(.5,.4);p.x*=2.1;
    vec3 col=mix(vec3(1.,.04,.2),vec3(.01,.0,.13),v.y);
    if(length(p)<.29)col=vec3(1.,.63,.1);
    float u=floor((v.x+clock*.12)*28.);
    if(v.y<.14+.31*fract(sin(u*12.23)*122.2))col=vec3(.04,.03,.13);
    if(v.y<.14)col=mix(vec3(.12,.03,.23),vec3(.18,.84,1.),step(.95,fract(v.y*78.+clock*3.)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }))
 const pose=point(3159)
 movie.position.copy(pose.p).add(new T.Vector3(0,11,cinema ? 1.86 : .63).applyQuaternion(pose.q))
 movie.rotation.y=pose.angle;scene.add(movie)
 for(let i=0;i<11;i++){
  const d=3090+i*10,b=stage(d),c=[pink,ice,gold][i%3]
  // Covered neon food market to the left, cab rank on the open right.
  b(stone,-32,-1.7,0,14,3.4,11)
  if(!b.place('Strip Food Market Canopy',-25.5)){
   b(ink,-25,8.5,0,25,.89,11)
   b(c,-25,7.92,0,25,.42,.47)
   b(c,-27,4,4,.63,8,.63)
   b(glass,-36,3.5,0,5,7,11)
   b(c,-31,5,0,6,.47,8,'roof')
  }
  if(!b.place('Neon Supper Counter',-30,0,0,Math.PI/2,2.9,2,3)){
   b(red,-30,1,0,2.5,2,7)
   for(let j=-2;j<=2;j++)b([cream,gold,ice][(j+2)%3],-30,2.34,j*1.22,.84,.68,.85,'cylinder')
  }
  crowd(b,-27.5,0,-1,c)
  b(ink,34,-1.7,0,18,3.4,11)
  b(gold,26.5,.16,0,.37,.31,11)
  b(cream,30,.07,0,.23,.09,4)
  if(i!==5)vehicle(b,28.5,0,0,gold,true)
  b(stone,39,-.6,0,6,2,11)
  b(glass,43,9,0,5,23,11)
  b(i%2?pink:gold,40,9,0,.63,1.27,11)
  crowd(b,38,.44,1,c)
 }
 if(!stage(3084,-19).place('Strip Night Market Sign',0,7.3))sign('NIGHT MARKET',3084,-19,8.8,16,2.7)
 if(!stage(3085,27).place('Strip Taxi Beacon')){
  sign('TAXI',3084,27,3,6,2)
  stage(3085,27)(gold,0,1,0,.35,4,.35)
 }

 // Straight viaduct from the Sphere district to the upper hotel district.
 const rail=(x,z)=>frame({p:new T.Vector3(x,0,z),angle:0})
 for(let z=-510;z<550;z+=20){
  const b=rail(340,z+10)
  if(!b.place('Strip Monorail Deck',0,35,0,0,1,2/2.49,1)){
   b(stone,0,36,0,7,2,20.05)
   for(const s of sides)b(ice,s*3.5,36,0,.16,.29,20.05)
  }
  if(Math.abs(z%60)===30&&clear(340,z+10,6)){
    const y=heightAt(340,z+10)-3
    if(!b.place('Strip Monorail Pier',0,y,0,0,1,(35-y)/35)){
     b(ink,0,(y+35)/2,0,3.7,35-y,4.8)
     b(stone,0,33,0,6,4,6)
    }
  }
 }
 for(const z of [-475,515]){
  const b=rail(340,z)
  if(b.place('Strip Monorail Station'))continue
  b(glass,0,14,0,30,44,65)
  b(gold,0,36,0,30,1.9,65)
  for(const s of sides)for(let k=-2;k<=2;k++)b(ice,s*11,41,k*14,1.3,10,1.3)
  b(ink,0,46,0,31,2,65)
 }
 const train=new T.Group()
 const cab=new T.Group()
 const car=(c,x,y,z,w,h,l,parent=train)=>{
  const obj=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshLambertMaterial({color:c}))
  obj.position.set(x,y,z);parent.add(obj)
 }
 for(let i=-1;i<=1;i++){
  if(formaActor('vegas',train,'Strip Monorail Coach',0,0,i*17))continue
  car(cream,0,2,i*17,4.7,4,16)
  car(glass,0,2.76,i*17,4.83,1.76,16.08)
  car(pink,0,.78,i*17,4.92,.54,16.15)
 }
 if(!formaActor('vegas',cab,'Strip Taxi Sedan')){
  car(ink,0,.4,0,2.1,.64,4.8,cab)
  car(gold,0,.93,0,2.31,.84,5.1,cab)
  car(glass,0,1.58,0,2,.75,2.76,cab)
  car(gold,0,1.99,0,2,.14,2.75,cab)
  car(cream,0,2.23,0,.9,.42,.55,cab)
  for(const s of sides)car(cream,s*.77,.95,-2.61,.52,.33,.15,cab)
 }
 scene.add(train,cab)
 return (time,d)=>{
  train.position.set(340,37,20+495*Math.cos(time*.085))
  const phase=time*.29
  const drive=point(3139+39*Math.sin(phase),32.7+2.6*Math.cos(phase))
  cab.position.copy(drive.p)
  cab.rotation.y=drive.angle+Math.atan2(2.6*Math.sin(phase),39*Math.cos(phase))
  movie.material.uniforms.clock.value=time
  spray.visible=Math.abs(d%length-2550)<415
  if(!spray.visible)return
  const rise=Math.max(0,1-Math.abs(d%length-2535)/88)
  jets.forEach(({root,phase,s},i)=>{
   const h=4+7*(1+Math.sin(phase+time*2.83))+rise*9
   for(let j=0;j<18;j++){
    const u=(j/18+time*.63)%1
    dots.setXYZ(i*18+j,root.x-u*s*1.6,root.y+4*h*u*(1-u),root.z+u*s*3.6)
   }
  })
  dots.needsUpdate=true
 }
}
