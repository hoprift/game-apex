import * as T from 'three'
import {point,widening} from '../route.js'

// The pool, stairs, relief and crown all share the same centre line.
const X=930,Z=37,sides=[-1,1]
const granite=0xa28774,ashlar=0xb9a18b,ledge=0xd6c2a8,shade=0x72594d
const recess=0x453b3b,bronze=0x3c6258,slate=0x36434a

// Build the battered walls and inset corners as one mesh. The fine horizontal
// courses follow the sloping faces rather than sticking out as separate boxes.
function masonry(scene){
 const vertices=[],colors=[],tint=new T.Color()
 function face(color,...points){
  tint.setHex(color)
  for(let i=2;i<points.length;i++){
   for(const p of [points[0],points[i-1],points[i]]){
    vertices.push(...p)
    colors.push(tint.r,tint.g,tint.b)
   }
  }
 }
 function square(y,w,c){
  const a=w-c
  return [[-a,y,-w],[a,y,-w],[w,y,-a],[w,y,a],[a,y,w],[-a,y,w],[-w,y,a],[-w,y,-a]]
 }
 function circle(y,r){
  return Array.from({length:36},(_,i)=>[r*Math.sin(i*Math.PI/18),y,-r*Math.cos(i*Math.PI/18)])
 }
 function courses(shape,rows){
  let previous
  for(const [color,...args] of rows){
   const rim=shape(...args)
   if(previous)for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length
    face(color,previous[i],rim[i],rim[j],previous[j])
   }
   previous=rim
  }
  face(ledge,...previous.reverse())
 }
 // Four broad terraces lead to the chamfered central block.
 for(let i=0;i<4;i++){
  const w=48-4*i,y=i*5.5
  courses(square,[[0,y-.2,w,3],[granite,y+4.4,w-1.6,3],[shade,y+4.7,w-1.6,3],
   [ashlar,y+5,w-1.2,3],[ledge,y+5.5,w-1.2,3]])
 }
 const core=[[0,22,32,11],[shade,23,32,11]]
 for(let i=0;i<15;i++){
  const y=23+2*i,w=32-i*.53,c=11-i*.17
  core.push([i%3?granite:0xa88d7b,y+1.85,w-.49,c],[0x856b5e,y+2,w-.53,c])
 }
 courses(square,[...core,[shade,54,24,8],[ashlar,55.8,25,8],[ledge,56.6,25,8],
  [granite,58,22,9],[ledge,59,22,9]])
 courses(circle,[[0,59,22],[shade,60,22],[ledge,60.9,22.5],[recess,72,17.4],
  [granite,74,19.5],[shade,74.6,19.6],[ledge,75.2,19.9],[ashlar,78,18.3],
  [granite,81,16.3],[ashlar,84,13.7],[granite,86,11.1],[ashlar,88.4,7.6]])
 courses(square,[[0,88.4,6.6,.6],[shade,89.3,6.6,.6],[ledge,89.8,7.1,.6],[granite,91,7.1,.6]])

 // The portico is recessed into the battered wall. Project its courses
 // onto the plane of the facade so the dark opening stays visible.
 function portal(color,w,low,high,depth,x=0){
  const z=y=>-32+(y-23)*.265-depth
  face(color,[x-w,low,z(low)],[x-w,high,z(high)],[x+w,high,z(high)],[x+w,low,z(low)])
 }
 portal(shade,13,22,49,.65)
 portal(ledge,12,22,48,1)
 portal(granite,10.6,22,47,1.1)
 portal(recess,9.3,22,46,1.2)
 portal(0x231f28,7.2,22,43,1.3)
 portal(bronze,6.1,22,34,1.4)
 for(let i=-5;i<=5;i++)portal(0x233d40,.29,22,33.6,1.47,i*1.1)
 for(const y of [24,28,32,34])portal(0x97805b,6.2,y,y+.26,1.58)
 for(const s of sides)for(let y=23;y<48;y+=2){
  portal(0x947d6a,.92,y,y+.13,1.48,s*11.4)
 }
 for(let i=-4;i<=4;i++)portal(0x5b5757,.12,35,42.9,1.46,i*1.4)
 portal(granite,7.3,34,35,1.6)
 portal(shade,13.5,49,49.5,.87)
 portal(ledge,14,49.5,50.7,1.22)
 // Radiating facets sit behind Michael's layered pinions.
 for(let i=-11;i<11;i++){
  const top=x=>[2.15*x,21.1,-45.5]
  face(i%2?granite:ashlar,[0,9,-45.5],top(i),top(i+1))
 }
 for(const s of sides)for(let i=0;i<9;i++){
  const x=s*(23-i*1.98),y=18.6-i*.65,z=-46-i*.22
  face(i%2?ashlar:ledge,[s*1.2,13,z],[x,y+3,z],[x-s*2.7,y-.2,z-.5],[s*3,10,z-.7])
  face(shade,[s*3,10,z-.7],[x-s*2.7,y-.2,z-.5],[x-s*3.1,y-.9,z-.4])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const building=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}))
 building.name='Leipzig · Völkerschlachtdenkmal'
 building.position.set(X,0,Z)
 scene.add(building)
}

function sculpture(place,put,model){
 // Each guardian faces radially outwards. Keep the broad shoulder line,
 // folded arms and separated feet legible from the opposite end of the pool.
 if(!model)for(let i=0;i<12;i++){
  const a=(i+.5)*Math.PI/6,sn=Math.sin(a),cs=Math.cos(a)
  function part(c,x,y,r,w,h,l,tilt=0,kind='box'){
   put(c,X+r*sn+x*cs,y,Z+r*cs-x*sn,w,h,l,a,kind,tilt)
  }
  part(shade,0,66.4,19.1,6.9,11.4,4.4)
  part(ashlar,0,67.1,21,4.4,5.8,3.8)
  part(ledge,0,70.6,21,6.3,2,3.5)
  part(granite,0,72.3,21.5,3.1,3.5,3)
  part(ledge,0,73.6,21.7,3.6,1.9,3.4,0,'tree')
  part(recess,0,72,23.1,2.4,.51,.36)
  part(ledge,0,71.8,23.4,.58,1.2,.53)
  for(const s of sides){
   part(ashlar,1.6*s,63.4,21.7,2.1,5,3.1,-s*.15)
   part(ledge,1.8*s,61.3,22.2,2.4,1.2,3.8)
   part(ashlar,2.7*s,69,22,1.5,3.4,2.6,-s*.22)
   part(ledge,1.6*s,68.1,23.6,3.2,1.3,1.2,-s*.32)
  }
  part(granite,0,64.9,23.5,.74,6,.86)
  part(ledge,0,62,23.6,2.4,2.6,2.4,0,'tree')
 }
 const block=(c,x,y,z,...args)=>put(c,X+x,y,Z+z,...args)
 block(shade,0,11,-39,53,21,12)
 block(granite,0,11,-45.1,51,19,.5)
 block(shade,0,4.7,-47.6,52,1,1.6)
 block(ashlar,0,5.5,-47.9,52,.65,1.9)
 block(ledge,0,2.4,-48,52,.5,1.8)
 block(ledge,0,21.6,-42,54,.9,8)
 // Strong centre silhouette flanked by narrower, weathered stone reliefs.
 const relief=model&&place('Monument Michael Relief',X,2,Z-49,Math.PI)
 if(!relief){
  block(ashlar,0,10.5,-47.6,4.4,11,3.6)
  block(ledge,0,15.2,-48.3,7,2.6,3.2)
  block(granite,0,18.1,-48.4,3.5,4.5,3.5)
  block(ledge,0,19.4,-48.4,4.5,3.5,4.4,0,'tree')
  block(recess,0,18,-50.3,2.6,.48,.3)
  block(ledge,0,17.9,-50.6,.6,1.2,.6)
  block(granite,0,12,-49.3,4,4,1)
  block(ledge,0,12.4,-49.9,2.1,2.1,.38,0,'box',Math.PI/4)
 }
 for(const s of sides){
  if(!relief){
   block(ashlar,3.6*s,12.8,-48.6,1.6,5.5,2,0,'box',s*.34)
   block(ledge,1.5*s,6,-48.3,2,7,2.5,0,'box',s*.09)
  }
  if(!place('Monument Stone Procession',X+s*15,2,Z-47.4,Math.PI)){
   for(let i=0;i<8;i++){
    const x=s*(6+i*2.5),h=4+(i*7%5)
    block(i%2?granite:ashlar,x,2+h/2,-46.5,2.4,h,2.2)
    block(i%2?ledge:granite,x,h-.1,-47.9,2.7,1.7,1.6,0,'box',.47*s*Math.sin(3*i+2))
    block(ashlar,x,6.7,-48.3,2.7,2.4,1.5,0,'tree')
    block(ledge,x,h+2,-46.8,2.3,2.6,2.4,0,'tree')
   }
  }
  // Staircases bend in towards the portal above the relief.
  if(!place('Monument Grand Stair',X+s*32,0,Z-43,Math.PI)){
   for(let i=0;i<44;i++){
    const y=.5*(i+1)
    block(i%2?ashlar:0xc2aa92,s*32,y/2,-56+i*.46,10.8,y,.48)
   }
   for(let i=0;i<11;i++)for(const x of [26.5,37.5]){
    block(granite,x*s,1+i,-55.3+i*1.84,1.6,2+2*i,1.88)
    block(ledge,x*s,2.35+2*i,-55.3+i*1.84,1.8,.78,1.97)
   }
   block(ashlar,s*30,11,-33,15,22,6)
  }
  if(!place('Monument Stair Sphinx',X+s*38,0,Z-56,Math.PI)){
   block(granite,s*38,4,-56,5.8,8,6)
   block(ledge,s*38,8,-56,6.3,.7,6.4)
   block(ashlar,s*38,10,-56,4.3,4.6,4,0,'tree')
   block(granite,s*38,9.3,-57.7,2.8,2.5,1.6,0,'tree')
   block(shade,s*38,10.4,-57.83,2.2,.39,.39)
   block(ledge,s*38,10.2,-58.12,.62,.86,.54)
  }
 }
}

// Project a simplified mirror image into the pond from the current viewpoint.
// The rippled silhouette needs no second scene render or reflection texture.
function reflectingPool(scene,place,put){
 const time={value:0}
 const water=new T.MeshBasicMaterial({color:0x55adbb})
 water.onBeforeCompile=shader=>{
  shader.uniforms.uTime=time
  shader.fragmentShader='uniform float uTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=(vUv-.5)*vec2(51.,-52.);
   float ripples=sin(p.y*8.+sin(2.*p.x+uTime)+uTime*2.)
                +.5*sin(5.*p.x+13.*p.y-uTime);
   vec3 ray=vec3(p.x+930.,.23,p.y-47.)-cameraPosition;
   vec2 hit=vec2(p.x,.23)+vec2(ray.x,-ray.y)*(67.-p.y)/max(.01,ray.z);
   hit+=vec2(.65,1.4)*ripples;
   float edge=hit.y<22.?47.-.57*hit.y:hit.y<60.?38.-.25*hit.y:
              hit.y<75.?21.:max(6.,21.-.99*(hit.y-75.));
   float stone=step(abs(hit.x),edge)*step(hit.y,91.)*step(0.,ray.z);
   vec3 pool=mix(vec3(.047,.255,.263),vec3(.39,.75,.81),smoothstep(-25.,25.,-p.y));
   pool=mix(pool,vec3(.13,.25,.27),stone*.86);
   diffuseColor.rgb=pool+.03*ripples+.32*smoothstep(1.37,1.5,ripples);
  `)
 }
 water.defines={USE_UV:''}
 const pond=new T.Mesh(new T.PlaneGeometry(51,52),water)
 pond.name='Leipzig · Spiegelbecken'
 pond.rotation.x=-Math.PI/2
 pond.position.set(X,.23,-47)
 scene.add(pond)
 if(!place('Monument Reflecting Pool',X,-.2,-47)){
  put(0xc9b397,X,.02,-47,59,.34,56)
  for(const s of sides){
   put(ledge,X+s*26,.26,-47,1.3,.35,53)
   put(ledge,X,.26,-47+s*26.5,53,.35,1.3)
  }
 }
 return t=>{time.value=t}
}

function gardens(place,put,clear,tree){
 // Backdrop groves, leaving a broad wedge free in front of the relief.
 let state=1813
 const rand=()=>(state=state*16807%2147483647)/2147483647
 for(let i=0;i<420;i++){
  const x=805+rand()*224,z=-339+rand()*465
  if(x>862&&x<997&&z>-125&&z<101)continue
  if(x>825&&x<1031&&z>-57&&z<38)continue
  if(clear(x,z,37))tree(x,z,9+rand()*14)
 }
 put(0x86aa55,860,-.33,-229,92,.62,174)
 put(0x799a50,1017,-.33,-124,36,.62,415)
 put(0x9cae57,X,-.35,34,150,.61,180)
 // Flank the pool with freestanding terrace walls, aligned lime trees and
 // alternating flower beds. A crosswalk links the two paths at the steps.
 put(0xb69a7f,X,.02,-16,89,.36,9)
 for(const s of sides){
  put(0xdec7a6,X+33*s,.05,-45,9,.31,52)
  put(0x879a3e,X+46*s,-.01,-44,16,.22,50)
  for(let i=0;i<4;i++){
   const z=-25-i*12
   if(place('Leipzig Formal Parterre',X+44.5*s,0,z))continue
   put(0x366341,X+40*s,.5,z,1.6,1.1,10)
   put(0x49783b,X+49*s,.5,z,1.6,1.1,10)
   for(const j of sides)put(0x467239,X+44.5*s,.5,z+4.5*j,9,1,1.3)
   put(i%2?0xf9ca53:0xbd4546,X+44.5*s,.72,z,5,.79,7)
  }
  const terrace=place('Leipzig Garden Terrace',X+s*63,-.5,-47,-s*Math.PI/2,1,.93,1)
  if(terrace){
   for(let j=1;j<7;j++)place('Leipzig Garden Terrace',X+s*63,-.5,-47+j*12,-s*Math.PI/2,1,.93,1)
  }else for(let i=0;i<3;i++){
   const y=.5+i*1.27,x=X+s*(57+i*6)
   put(ashlar,x,y/2,-11,6,y+1,88)
   put(0x5e8e41,x,y+.67,-11,6,.45,88)
   for(let j=0;j<7;j++){
    const z=-49+j*12
    put(0x446a38,x,y+1.4,z,3.8,2.1,9.3)
    if(i===2)put(0x36563b,x,y+6,z,4.2,12,4.2,0,'tree')
   }
  }
  for(let z=40;z<=112;z+=10)tree(X+s*62,z,16+rand()*5)
  // Matching low exhibition halls to either side of the main staircase.
  const x=X+s*85
  put(0xbcab91,x,.04,-10,28,.32,58)
  if(place('Monument Exhibition Hall',x,.18,-4,Math.PI))continue
  put(granite,x,4,-1,22,8,36)
  put(shade,x,4,-19,20,6,.45)
  put(bronze,x,10,-1,25,5,39,0,'roof')
  put(ledge,x,8,-3,25,.85,42)
  put(0x5d5653,x,7.4,-3,24,.4,41)
  for(let i=-2;i<=2;i++){
   put(0x324657,x+4*i,4,-19.3,2.7,5,.36)
   for(const a of sides)put(0x324657,x+a*11,4,i*6,1,4,3.8)
  }
  for(let i=-10;i<=10;i+=4){
   put(ashlar,x+i,3.8,-22,1.2,7.5,1.2)
   put(ledge,x+i,7,-22,1.6,.56,1.6)
  }
  for(let j=0;j<4;j++)put(ashlar,x,j*.22,-26+j*.86,24,.5,1)
  put(0xd0b79b,x,.14,-30,28,.09,7)
 }
 // Small groups of visitors, leaving the central view unobstructed.
 const colors=[0xd95c48,0x563752,0x266984,0xe89b37,0x4a7473,0xece7c9]
 for(const s of sides)for(let i=0;i<8;i++){
  const x=i<5?X+s*(30.5+rand()*4):X+s*(80+rand()*11)
  const z=i<5?-25-i*9:-36+rand()*5
  const group=place('Monument Garden Visitors',x+s,.2,z+1,Math.PI)
  for(let j=0;j<2+rand()*2;j++){
   const u=x+s*j,v=z+rand()*2,h=rand()>.24?1:.73
   if(group){rand();continue}
   put(slate,u,.2+.39*h,v,.44*h,.83*h,.34*h)
   put(colors[Math.floor(rand()*6)],u,.2+1.12*h,v,.66*h,.77*h,.46*h)
   put(j%3?0xffbe87:0x9b6241,u,.2+1.76*h,v,.54*h,.57*h,.56*h,0,'tree')
  }
 }
}

function boulevard(place,put,tree){
 const banners=[]
 // Shape the footways to the racing spline. Set the last row of trees
 // further back on the outside as the road turns away from the pool.
 for(const s of sides){
  for(let d=s<0?1209:1179;d<1428;d+=6){
   const offset=widening(d)+.55
   function local(c,x,y,w,h,l,kind='box'){
    const {p,angle}=point(d,s*(x+offset))
    put(c,p.x,y,p.z,w,h,l,angle,kind)
   }
   function prop(name,x,yaw=0){
    const {p,angle}=point(d,s*(x+offset))
    return place(name,p.x,0,p.z,angle+yaw)
   }
   local(0xd9bf98,13,-.09,6,.28,6.8)
   local(0x799e4e,21,-.135,10,.31,8.2)
   local(0x837362,10.7,.07,.45,.27,6.8)
   if(d<1365||s===1){
    local(0x397040,16.9,.55,2.2,1.2,6.5)
    local(0x538739,16.9,1.21,2.1,.17,6.3)
    if(d%24===3&&!prop('Boulevard Bronze Finial',16.9)){
     local(ashlar,16.9,1,2.6,2,2.6)
     local(ledge,16.9,2,3,.32,3)
     local(bronze,16.9,2.58,1.14,1.14,1.14,'tree')
    }
   }
   if(d%12===3&&(d<1350||s===1&&d<1405)){
    const {p}=point(d,s*(22+offset))
    tree(p.x,p.z,13+Math.sin(d)*1.5)
   }
   if(d%24===15&&d<1355){
    if(!prop('Leipzig Boulevard Lantern',12.1)){
     local(bronze,12.1,4.4,.22,9,.22)
     local(bronze,12.1,.9,.57,1.8,.57)
     local(0xffe6a1,12.1,9,.69,1.2,.69)
     local(bronze,12.1,9.8,1.1,.72,1.1,'roof')
    }
    const {p,right}=point(d,(12.1+offset)*s)
    banners.push({p,right:right.multiplyScalar(s)})
   }
   if(d%12===9&&d<1370&&!prop('Boulevard Cantilever Bench',14.4,-s*Math.PI/2)){
    local(0x9a563c,14.4,.63,1.05,.23,3.4)
    local(0xb97445,14.9,1.08,.22,1.04,3.4)
    local(slate,14.4,.27,.68,.54,1.9)
   }
   if(d>1328&&!prop('Boulevard Marigold Border',11.9,Math.PI/2)){
    // Dropping to flower height keeps the bend readable in both lanes.
    local(0x568442,11.9,.18,1.9,.34,6.4)
    for(let i=0;i<6;i++){
     const {p}=point(d+i-2.5,s*(11.9+offset+.38*Math.cos(3*i)))
     put(d%12===3?0xffca39:0xe05043,p.x,.53,p.z,1.16,.65,1.22,0,'tree')
    }
   }
  }
 }
 return banners
}

// Keep the outside of the bend open towards the water. On the inside,
// a vine-covered walk rises in short flights up to the next district.
function promenade(place,put){
 for(let d=1431;d<=1527;d+=4){
  const {p,angle}=point(d,16)
  function part(c,x,y,w,h,l,kind='box'){
   put(c,p.x+x*Math.cos(angle),y,p.z-x*Math.sin(angle),w,h,l,angle,kind)
  }
  part(ashlar,.2,p.y/2-.16,8,p.y+.54,4.55)
  part(ledge,-3.6,p.y+.31,.5,.5,4.55)
  if(d<1447){
   part(0x456941,-2.4,.74,2,1.35,4)
   continue
  }
  if(place('Leipzig Lime Walk Arbor',p.x,p.y,p.z,angle))continue
  part(0x5c4235,0,p.y+5.25,8.5,.4,4.46)
  part(0x386944,0,p.y+5.73,8.86,.75,4.57)
  for(let i=-1;i<=1;i++)part(0x669344,i*3,p.y+6.05,3.8,1.37,5.6,'tree')
  if((d-1447)%8===0){
   for(const s of sides){
    part(granite,3*s,p.y+.64,1.8,1.3,1.8)
    part(ashlar,3*s,p.y+2.94,1.1,4.57,1.1)
    part(ledge,3*s,p.y+4.8,1.68,.64,1.68)
   }
   part(bronze,0,p.y+5.08,9,.5,.65)
  }else{
   part(0x36563b,7,5.1,3.3,12,3.3,'tree')
   part(0x5b823b,7,8.5,2.4,8.3,2.4,'tree')
   part(0xffe7a7,0,p.y+4.11,1.1,1.5,1.1)
   part(bronze,0,p.y+4.83,1.3,.4,1.3)
  }
 }
}

// One dynamic mesh for the silk pennants and the flock over the water.
function motion(scene,banners){
 const colors=[],faces=[]
 function polygon(color,n){
  const index=colors.length/3,c=new T.Color(color)
  for(let i=0;i<n;i++)colors.push(c.r,c.g,c.b)
  for(let i=2;i<n;i++)faces.push(index,index+i-1,index+i)
 }
 for(let i=0;i<banners.length;i++){
  for(let j=0;j<6;j++)polygon(j===4?0xffca33:i%2?0x175e88:0x167974,4)
 }
 const flock=13
 for(let i=0;i<flock;i++){
  polygon(0xfffbeb,4)
  for(const s of sides){
   polygon(s<0?0xc1dbeb:0xfff7dc,4)
   polygon(0xffffff,3)
  }
 }
 const pos=new T.BufferAttribute(new Float32Array(colors.length),3)
 pos.setUsage(T.DynamicDrawUsage)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',pos)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(faces)
 geo.boundingSphere=new T.Sphere(new T.Vector3(X,10,-196),186)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='Leipzig · Fahnen und Tauben'
 scene.add(mesh)
 return t=>{
  let k=0
  for(const {p,right} of banners){
   const phase=2.7*t+p.z*.22
   for(let j=0;j<6;j++)for(const n of [j,j+1,j+1,j]){
    const u=n/6,wave=u*Math.sin(phase-u*4)
    const outside=k%4>=2
    const width=outside?2.45+.16*wave:.075
    const wind=right.x*wave*(outside?.66:.08)
    pos.setXYZ(k++,p.x+right.x*width-right.z*wind,8.35-u*4.5+.18*wave,p.z+right.z*width+right.x*wind)
   }
  }
  for(let i=0;i<flock;i++){
   const a=t*.22-i*.066
   const x=X+54*Math.sin(a),z=-58+24*Math.cos(a)+(i%3)*3
   const y=15+6*Math.cos(2*a)+Math.sin(i*9)*3
   const u=54*Math.cos(a),v=-24*Math.sin(a),norm=1/Math.hypot(u,v)
   const wing=Math.sin(9*t+i*2.35)
   function vertex(dx,dy,dz){
    pos.setXYZ(k++,x+(u*dx-v*dz)*norm,y+dy,z+(v*dx+u*dz)*norm)
   }
   vertex(.77,0,0);vertex(-.64,0,.22);vertex(-.46,.25,0);vertex(-.64,0,-.22)
   for(const s of sides){
    const elbow=.28+.38*wing
    vertex(.41,0,0);vertex(-.3,0,0);vertex(-.31,elbow,.62*s);vertex(.28,elbow,.62*s)
    vertex(-.31,elbow,.62*s);vertex(.28,elbow,.62*s);vertex(-.54,wing,1.31*s)
   }
  }
  pos.needsUpdate=true
 }
}

export default function monument({scene,put,clear,tree,place=()=>false}){
 const model=place('Leipzig Battle Monument',X,0,Z,Math.PI)
 if(model)place('Monument Bronze Portal',X,22,Z-33.3,Math.PI)
 else masonry(scene)
 sculpture(place,put,model)
 gardens(place,put,clear,tree)
 promenade(place,put)
 const water=reflectingPool(scene,place,put)
 const fly=motion(scene,boulevard(place,put,tree))
 return t=>{water(t);fly(t)}
}
