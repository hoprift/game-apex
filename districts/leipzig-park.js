import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {blocks,point,islandWidth,widening,wrap} from '../route.js'

const {PI,sin,cos,hypot,atan2}=Math
const tau=2*PI,sides=[-1,1]
const birch=0xfff0ce,brass=0xffbb39,wood=0x9a533a,ink=0x212e41,teal=0x126164,mint=0x4ab499
const coral=0xf54b42,blue=0x2372a6,plum=0xa83c66,chartreuse=0xa9d641
const bunting=[coral,brass,blue,mint,plum,birch]
const meadow=[0x86b93f,0x679f3a,0x399556,0x1f7152,0x4d8436,0xa6c944]
const wheelX=940,wheelZ=387

// A connected belt of water. Each row describes the west and east banks
// at a given z, with both bridges passing straight over the narrows.
const banks=[
 [35,552,601],[62,547,610],[107,546,612],[163,533,640],
 [188,502,673],[207,492,711],[231,456,720],[262,442,706],
 [284,428,677],[307,411,631],[315,406,545],[325,399,477],
 [341,384,442],[356,379,432],[391,374,430],[428,372,416],
 [459,382,424],[487,394,438],[535,389,459],[577,396,462],
 [615,388,449],[646,371,432],[680,355,414],[700,347,405]
]
function shore(z){
 const i=banks.findIndex(row=>row[0]>=z)
 if(i<1)return [0,0]
 const [z0,a,b]=banks[i-1],[z1,c,d]=banks[i],f=(z-z0)/(z1-z0)
 return [a+(c-a)*f,b+(d-b)*f]
}
function wet(x,z,pad=0){
 const [a,b]=shore(z)
 return x>a-pad&&x<b+pad||((x-653)/(101+pad))**2+((z-538)/(46+pad))**2<1
}

// Join any two points with a beam. Local X runs along the beam, so the
// same primitive works for raked braces, railings and festival garlands.
function along(put,color,a,b,h,w=h){
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 put(color,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,hypot(dx,dy,dz)+.035,h,w,atan2(-dz,dx),'box',atan2(dy,hypot(dx,dz)))
}
function pos(d,x,y){
 const p=point(d,x).p
 p.y=y
 return p
}

// The walks and embankments are thin ribbons instead of hundreds of
// overlapping slabs. The pale waterline follows both banks and the lake.
function landscape(scene,place,put,random,updates){
 const vertices=[],rgb=[],faces=[],walks=[]
 function ribbon(rows,color){
  const first=vertices.length/3
  for(const [i,row] of rows.entries()){
   const c=new T.Color(color)
   for(const p of row){vertices.push(...p);rgb.push(c.r,c.g,c.b)}
   const k=first+i*2
   if(i)faces.push(k-2,k-1,k,k,k-1,k+1)
  }
 }
 for(const [edge,y,color] of [[7,-.39,0x608c44],[4,-.33,0xe5c484],[1.5,-.29,0x85d7b4],[0,-.23,0x339fa9]]){
  ribbon(banks.map(([z,a,b])=>[[a-edge,y,z],[b+edge,y,z]]),color)
  const rows=[]
  for(let i=0;i<=44;i++){
   const a=tau*i/44
   rows.push([[653,y,538],[653+(101+edge)*cos(a),y,538+(46+edge*.65)*sin(a)]])
  }
  ribbon(rows,color)
 }
 function walk(ps,width=4,loop=false){
  const curve=new T.CatmullRomCurve3(ps.map(([x,z])=>new T.Vector3(x,0,z)),loop)
  const n=Math.ceil(curve.getLength()/6),rows=[]
  for(let i=0;i<=n;i++){
   const {x,z}=curve.getPointAt(i/n),v=curve.getTangentAt(i/n)
   walks.push([x,z])
   rows.push(sides.map(s=>[x+s*v.z*width/2,-.18,z-s*v.x*width/2]))
  }
  ribbon(rows,loop?0xc88054:0xe5bf81)
  return curve
 }
 walk(banks.map(([z,a])=>[a-14,z]))
 walk(banks.map(([z,,b])=>[b+14,z]))
 walk([[193,329],[233,295],[321,313],[363,373],[359,450],[292,519],[193,510]])
 walk([[171,137],[246,183],[315,220],[382,242],[443,250]])
 walk([[308,315],[345,266],[315,220],[339,140],[438,130],[514,163]])
 walk([[394,60],[478,68],[531,90]])
 walk([[646,163],[704,162],[777,201],[826,261],[844,319],[800,371],[703,384],[662,358],[638,319]])
 walk([[745,47],[747,130],[777,201],[788,293],[752,367],[703,384],[592,376],[460,344]])
 walk([[458,491],[537,497],[555,551],[599,586],[711,582],[782,535],[865,452],[928,405]])
 walk([[760,202],[762,238],[790,264],[844,319],[913,334],[962,352]])
 const cyclePath=walk([[867,213],[888,239],[909,276],[914,315],[905,337],[909,344],
  [947,309],[950,253],[933,217],[870,194]],5,true)
 // Moorings outside the racing shells' circuit. Put each striped sail
 // into the same coloured mesh as the shoreline and shimmer below it.
 for(const [x,z,yaw,paint] of [[550,181,-.39,coral],[577,194,.22,blue],[611,183,.13,brass],[641,193,-.44,coral]]){
  if(place('Clara Lake Sailboat',x,-.3,z,yaw))continue
  const c=cos(yaw),s=sin(yaw)
  put(ink,x,.3,z,14,1.22,3.8,yaw)
  put(paint,x,.95,z,14.4,.48,4,yaw)
  put(birch,x,1.28,z,13.9,.26,3.9,yaw)
  put(wood,x,8.52,z,.29,15.1,.29,yaw)
  put(brass,x,16.3,z,.72,.72,.72,0,'tree')
  for(const side of sides){
   function stripe(t){
    const u=side*(.4+t*6),v=side*.45
    const y=2.1+(1-t)*(side===1?10:13.6)
    return [[x+c*v,y,z-s*v],[x+c*u,y,z-s*u]]
   }
   for(let j=0;j<5;j++)ribbon([stripe(j/5),stripe((j+1)/5)],j%2?paint:birch)
   for(let j=0;j<3;j++)put(0x398798,x,-.16,z+side*(2.5+j),12-j*2,.05,.52,yaw)
  }
 }
 for(let i=0;i<18;i++){
  const x=509+9*i
  for(const z of [205,304]){
   const [a,b]=shore(z)
   if(x>a+4&&x<b-4&&!place('Clara Regatta Buoy',x,-.79,z))put(i%2?coral:birch,x,.22,z,1.85,1.58,1.85,0,'tree')
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(faces)
 const tide={value:0}
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 material.onBeforeCompile=shader=>{
  shader.uniforms.parkTime=tide
  shader.vertexShader='varying vec3 parkPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n parkPos=position;')
  shader.fragmentShader='varying vec3 parkPos; uniform float parkTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(abs(parkPos.y+.23)<.01){
    float z=parkPos.z+parkTime*2.7;
    float wave=sin(z*1.6+sin(parkPos.x*.38))+sin(z*.55-parkPos.x*.16+parkTime*1.6);
    float strength=smoothstep(35.,80.,parkPos.z);
    diffuseColor.rgb*=1.+.09*wave*strength;
    diffuseColor.rgb+=vec3(.19,.28,.26)*smoothstep(1.88,2.,wave)*strength;
   }
  `)
 }
 updates.push(t=>tide.value=t)
 const ground=new T.Mesh(geometry,material)
 ground.name='Leipzig · Parkwege und Flutbett'
 scene.add(ground)
 for(let i=0;i<200;i++){
  const z=42+random()*542,[a,b]=shore(z)
  const x=a+3+random()*(b-a-6)
  put(i%3?0x62c5c6:0xb7e6d6,x,-.195,z,1.3+random()*6,.02,.22+random()*.4)
 }
 for(let i=0;i<52;i++){
  const a=i*2.4,r=Math.sqrt(random())*.89
  put(0x87d9d4,653+r*100*cos(a),-.2,538+44*r*sin(a),1.2+random()*4,.02,.43)
 }
 return {walks,cyclePath}
}

export default function park({scene,put,sign,clear,place=()=>false}){
 let seed=187019
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const choose=list=>list[Math.floor(rand()*list.length)]
 const beam=(color,a,b,h,w)=>along(put,color,a,b,h,w)
 const updates=[]
 const {walks:paths,cyclePath}=landscape(scene,place,put,rand,updates)
 const music=blocks().find(block=>block.name==='Musikpavillon')
 const center=music.center
 const matrix=new T.Object3D(),tint=new T.Color()
 const actors=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),1024)
 actors.name='Leipzig · Kirmes und Rudersport'
 actors.frustumCulled=false
 scene.add(actors)
 let count=0
 function moving(color,x,y,z,w,h,l,yaw=0,roll=0){
  matrix.position.set(x,y,z);matrix.scale.set(w,h,l)
  matrix.rotation.set(0,yaw,roll,'YXZ');matrix.updateMatrix()
  actors.setMatrixAt(count,matrix.matrix)
  actors.setColorAt(count++,tint.set(color))
 }
 function visitor(x,z,y=-.13,wave=false,shirt=choose(bunting)){
  const face=choose([0xefaf7d,0xc77949,0x9e573d,0xfcc899]),r=.82+rand()*.28
  const extra=y<0?.48:0
  if(!wave&&place('Clara Fair Visitor',x,y,z,sin(z)*PI,r,r,r)){rand();return}
  put(ink,x,y+.48*r-extra*.5,z,.43,.98*r+extra,.37)
  put(shirt,x,y+1.24*r,z,.73,.85*r,.51)
  put(face,x,y+1.91*r,z,.62,.65*r,.63,0,'tree')
  put(choose([0x633326,0x412734,shirt]),x,y+2.12*r,z,.61,.23,.55)
  if(wave){
   const phase=rand()*tau
   updates.push(t=>moving(shirt,x+.49,y+1.65*r,z,.26,.88,.25,0,-.7+.55*Math.sin(t*5+phase)))
  }
 }
 function tree(x,z,h,ornamental=false){
  const a=rand()*tau,c=choose(meadow),dx=h*.19*cos(a),dz=h*.19*sin(a)
  const scale=h/10
  if(place(ornamental?'Clara Ornamental Tree':'Leipzig Street Lime',x,-.5,z,a,scale,ornamental?scale:h/12,scale)){
   rand()
   if(ornamental)rand()
   return
  }
  put(0x744437,x,h*.26-.4,z,h*.076,h*.61,h*.076,a)
  put(c,x,h*.66,z,h*.81,h*.81,h*.75,a,'tree')
  put(choose(meadow),x+dx,h*.86,z+dz,h*.68,h*.55,h*.63,-a,'tree')
  if(ornamental){
   put(0x528231,x,-.455,z,h*.95,.08,h*.76,a,'cylinder')
   put(0x236e41,x-dx,h*.55,z-dz,h*.66,h*.56,h*.61,-a,'tree')
   put(choose([0x93bd32,0xc6d540,0x76b941]),x-dz,h*.79,z+dx,h*.51,h*.48,h*.53,a,'tree')
   beam(wood,{x,y:h*.21,z},{x:x+dx,y:h*.58,z:z+dz},h*.049)
  }
 }
 function flowerBed(d,x,l){
  const {p,angle}=point(d,x)
  if(place('Clara Flower Ribbon',p.x,-.4,p.z,angle+PI/2,l/7.1)){
   rand()
   for(let i=1;i<l;i+=1.3)rand()
   return
  }
  put(0x386944,p.x,.15,p.z,1.95,1.12,l,angle)
  const bloom=choose([coral,brass,plum,0xff7989])
  for(let i=1;i<l;i+=1.3){
   const q=point(d+i-l/2,x+rand()-.5).p
   put(i%3<1?birch:bloom,q.x,.89,q.z,1.35,.86,1.26,i,'tree')
  }
 }
 function bench(d,x){
  const {p,angle,right}=point(d,x)
  if(place('Leipzig Park Bench',p.x,0,p.z,angle+(x<0?PI:0)))return
  for(const s of sides){
   const u=point(d+s*1.35,x).p
   put(teal,u.x,.18,u.z,.96,1,.18,angle)
  }
  put(wood,p.x,.67,p.z,1.2,.23,4,angle)
  p.addScaledVector(right,Math.sign(x)*.57)
  put(wood,p.x,1.2,p.z,.18,.79,4,angle)
 }
 function lantern(d,x){
  const {p}=point(d,x)
  if(place('Clara Park Lantern',p.x,-.25,p.z,0,1.8,2,1.8))return
  put(teal,p.x,2.52,p.z,.26,6,.26)
  put(teal,p.x,.44,p.z,.58,1.4,.58)
  put(birch,p.x,6,p.z,1,1.5,1)
  put(teal,p.x,7,p.z,1.45,.82,1.45,0,'roof')
  put(brass,p.x,7.44,p.z,.42,.42,.42,0,'tree')
 }

 // A pair of stone lodges and a gilded arch at the western entrance.
 const gate=2300,{angle,p:entry}=point(gate)
 const arch=place('Clara Gilded Entrance',entry.x,5.6,entry.z,angle)
 for(const s of sides){
  const u=pos(gate,17*s,0)
  if(!place('Clara Gate Lodge',u.x,-.3,u.z,angle)){
   put(0xc79169,u.x,4.2,u.z,6.8,9.5,6.8,angle)
   for(const y of [.5,6,9])put(birch,u.x,y,u.z,7.6,.65,7.6,angle)
   put(teal,u.x,11.8,u.z,8,5.2,8,angle,'roof')
   put(brass,u.x,14.6,u.z,1.35,1.35,1.35,0,'tree')
   for(const x of [-1.4,1.4]){
    const window=pos(gate-3.45,17*s+x,0)
    put(ink,window.x,3.8,window.z,1.44,3.45,.14,angle)
   }
  }
  if(!arch)for(let i=0;i<5;i++){
   const x=13-i*1.6
   beam(teal,pos(gate,s*x,11-x*x*.03),pos(gate,s*(x-1.6),11-(x-1.6)**2*.03),.66,.84)
  }
 }
 if(!arch){
  put(teal,entry.x,11,entry.z,29,3.55,1.25,angle)
  for(const y of [9.28,12.72])put(brass,entry.x,y,entry.z,30,.19,1.5,angle)
 }
 sign('CLARA-ZETKIN-PARK',entry.x+(arch?.85:.67)*sin(angle),11,entry.z+(arch?.85:.67)*cos(angle),23,3,angle,'#126164')
 if(!arch)for(let i=-5;i<=5;i++){
  const q=pos(gate,i*2,0),h=1.4+.42*(5-Math.abs(i))
  put(teal,q.x,12.75+h/2,q.z,.23,h,.3,angle)
  put(brass,q.x,12.75+h,q.z,.72,.72,.72,0,'tree')
 }

 // The first span is a high tied arch. The lower return bridge has a
 // timber parapet that leaves the boathouse and the water in view.
 function bridge(center,span,rise,paint){
  const steps=span/4
  const edge=(f,s,h)=>{
   const d=center+span*f,{p}=point(d,s*10.65)
   p.y+=h
   return p
  }
  for(const s of sides){
   for(let i=0;i<=steps;i++){
    const f=i*2/steps-1,g=f+2/steps,h=1.65+rise*(1-f*f)
    const p=edge(f,s,.5)
    put(paint,p.x,p.y,p.z,.47,1.65,.47)
    if(i<steps){
     for(const y of [0,.62,1.25])beam(y===.62?brass:paint,edge(f,s,y),edge(g,s,y),y===.62?.17:.31)
     beam(paint,edge(f,s,h),edge(g,s,1.65+rise*(1-g*g)),rise>4?1.18:.63)
    }
    beam(i%2?mint:birch,edge(f,s,1.25),edge(f,s,h),.24)
    if(i%2===0)put(brass,p.x,p.y+h-.46,p.z,1.44,1.44,1.44,0,'tree')
    if(s===1&&rise>4&&Math.abs(f)<.61&&i%2===0){
     beam(teal,edge(f,-1,h),edge(f,1,h),.84)
     beam(brass,edge(f,-1,h-.53),edge(f,1,h-.53),.14)
    }
   }
   for(const f of sides){
    const {p:u,angle}=point(center+span*f,s*11.05)
    if(place('Clara Bridge Finial',u.x,u.y-.5,u.z,angle))continue
    put(0xc88655,u.x,u.y+1,u.z,1.78,3.1,2.1,angle)
    put(birch,u.x,u.y+2.7,u.z,2.1,.46,2.45,angle)
    put(brass,u.x,u.y+3.75,u.z,1.8,1.8,1.8,0,'tree')
   }
  }
 }
 bridge(2476,64,16,teal)
 bridge(3450,52,1.8,wood)

 // The rowing course opens onto a broad basin in the bend. All boats
 // have a closed orbit, with the longer racing shells in the open water.
 const fleet=new T.Group()
 function boat(cx,cz,rx,rz,phase,shell,color){
  const speed=shell?.087:.083
  const hull=shell?formaActor('leipzig',fleet,'Elster Racing Four',0,0,0,0,1,1.55,1.75)
   :formaActor('leipzig',fleet,'Clara Lake Double')
  updates.push(t=>{
   const a=t*speed+phase,x=cx+rx*sin(a),z=cz+rz*cos(a)
   const yaw=atan2(rx*cos(a),-rz*sin(a)),c=cos(yaw),s=sin(yaw)
   const y=.23+.053*sin(3*t+phase),l=shell?12:5.7,w=shell?1.65:2.26
   if(hull){
    hull.position.set(x,y-.47,z)
    hull.rotation.y=yaw+(shell?0:-PI/2)
   }
   if(!hull){
    moving(color,x,y,z,w,.73,l,yaw)
    moving(birch,x,y+.34,z,w*.76,.18,l*.94,yaw)
   }
   for(const side of sides){
    if(!hull)moving(color,x+s*l*.51*side,y+.04,z+c*l*.51*side,w*.68,.55,1.3,yaw)
    moving(0xc5ede1,x-s*(l*.51+1.6)+c*w*.72*side,-.16,z-c*(l*.51+1.6)-s*w*.72*side,.22,.07,4.8,yaw-side*.23)
   }
   const seats=shell?4:2
   for(let j=0;j<seats;j++){
    const k=(j-(seats-1)*.5)*2.5,u=x+k*s,v=z+k*c
    const stroke=sin(t*3+phase)
    moving(shell?blue:coral,u,y+1,v,.83,1.2,.72,yaw)
    moving(0xffbf89,u,y+1.91,v,.56,.58,.55,yaw)
    const r=j%2?1:-1
    moving(wood,u+c*r,y+.8,v-s*r,5.4,.15,.21,yaw+.47*stroke*r,r*(-.23+.18*cos(t*3+phase)))
   }
  })
 }
 for(let i=0;i<5;i++)boat(584,253,99,39,i*tau/5,true,i%2?coral:brass)
 for(let i=0;i<4;i++)boat(653,544,76,21,i*tau/4,false,bunting[i])
 for(let i=0;i<3;i++)boat(577,113,16,51,i*tau/3,false,i?brass:mint)
 for(let i=0;i<2;i++)boat(405,400,9,38,i*PI,false,i?coral:blue)

 // Timber boathouse, shaded terrace, floating landing and racks of canoes.
 function boathouse(x,z){
  if(!place('Clara Timber Boathouse',x,-.25,z)){
   put(wood,x,4.4,z,32,10,19)
   put(0xb33e2c,x,13,z,37,8,23,0,'roof')
   put(birch,x,9.25,z,37,.63,23)
   put(wood,x,1,z,38,2.3,25)
   for(const s of sides){
    put(teal,x+s*11,5.2,z,7,5.5,19.5)
    for(let i=-4;i<=4;i++)put(birch,x+i*4,5.6,z+s*10.8,.51,7.4,.51)
    for(let i=-2;i<=2;i++)put(ink,x+i*3,5.55,z+s*9.5,2.55,5,.24)
   }
  }
  if(!place('Clara Boathouse Nameboard',x,7.5,z+12.85)){
   sign('BOOTSHAUS',x,9.3,z+11.85,24,3.65,0,'#953a2b')
  }
  put(wood,x-23,.29,z-4,9,1,39)
  for(let i=-2;i<=2;i++){
   if(!place('Clara Floating Landing',x-34,-.23,z+i*7)){
    put(wood,x-34,.29,z+i*7,16,1,2)
    put(teal,x-42,.66,z+i*7,.46,2,.46)
   }
   if(i<2&&!place('Clara Rental Canoe',x-34,-.26,z+i*7+3.4)){
    put(bunting[i+2],x-34,.09,z+i*7+3.4,13,.75,2)
    put(birch,x-34,.5,z+i*7+3.4,11,.18,1.4)
   }
  }
  for(let i=0;i<12;i++)visitor(x-25+rand()*5,z-13+rand()*25,.84)
 }
 boathouse(468,346)

 // Riverside fair. Gold and coral repeat in the tents, the wheel, and
 // the strings of flags to make the approaching curve readable at speed.
 function pennants(a,b,number,sag){
  let last=a
  for(let j=1;j<=number;j++){
   const f=j/number,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
   const y=a.y+(b.y-a.y)*f-sag*4*f*(1-f),next={x,y,z}
   beam(ink,last,next,.075)
   const yaw=atan2(a.z-b.z,b.x-a.x)
   put(bunting[j%6],x,y-.68,z,1.52,1.74,.22,yaw,'cone',PI)
   last=next
  }
 }
 for(const d of [2690,2710,2730,2950,2970]){
  const {p,angle}=point(d)
  if(place('Clara Fair Pennants',p.x,-.4,p.z,angle))continue
  for(const s of sides){
   const u=pos(d,s*13.8,0)
   put(teal,u.x,5.75,u.z,.35,12.5,.35)
   put(brass,u.x,12.2,u.z,.87,.87,.87,0,'tree')
  }
  pennants(pos(d,-13.8,11.8),pos(d,13.8,11.8),13,1.54)
 }
 function fairTent(x,z,yaw,col){
  if(place('Riverside Fair Tent',x,-.4,z,yaw,1.94,2.5,1.85,new T.Color(col).lerp(new T.Color(0xffffff),.64)))return
  put(birch,x,1.62,z,7,4.35,6,yaw)
  put(col,x,6.6,z,9.5,6.4,8.5,yaw,'roof')
  put(brass,x,10,z,.88,.88,.88,0,'tree')
  for(const s of sides){
   const u=x+3*sin(yaw)*s,v=z+3*cos(yaw)*s
   put(ink,u,2.2,v,5.68,2.45,.12,yaw)
   put(wood,u,1.13,v,6.6,.24,1.35,yaw)
   for(let j=-3;j<=3;j++){
    put(j%2?col:birch,u+j*cos(yaw),3.37,v-j*sin(yaw),1,.8,1.3,yaw)
   }
  }
 }
 put(0xdcb77c,wheelX,-.24,wheelZ,88,.31,73,0,'cylinder')
 for(let i=0;i<8;i++){
  const a=.1+(PI-.2)*i/7,x=wheelX+38*cos(a),z=wheelZ-28*sin(a)
  fairTent(x,z,a-PI/2,i%2?coral:blue)
  for(let j=0;j<4;j++)visitor(x-2+rand()*5,z-5-rand()*3)
 }
 for(let d=2685;d<=3005;d+=14){
  const side=d>2755&&d<2950?1:-1
  const {p,angle}=point(d,side*23)
  if(clear(p.x,p.z,6)&&!wet(p.x,p.z,7))fairTent(p.x,p.z,angle+PI/2,choose(bunting))
 }
 // A little cycle race beside the fair. Riders keep their place on the
 // path by arc length. Feet follow the crank and knees bend at each turn.
 const rideLength=cyclePath.getLength()
 for(const [lead,shirt] of [[0,coral],[18,blue],[31,brass],[132,mint],[156,plum]]){
  updates.push(t=>{
   const distance=lead+t*9.6,u=T.MathUtils.euclideanModulo(distance/rideLength,1)
   const pos=cyclePath.getPointAt(u),v=cyclePath.getTangentAt(u),yaw=atan2(-v.z,v.x)
   function part(color,x,y,z,w,h,l,roll=0){
    moving(color,pos.x+v.x*x-v.z*z,y-.18,pos.z+v.z*x+v.x*z,w,h,l,yaw,roll)
   }
   function rod(color,x,y,a,b,z,w){
    part(color,(x+a)/2,(y+b)/2,z,hypot(x-a,y-b),w,w,atan2(b-y,a-x))
   }
   for(const s of sides){
    for(let i=0;i<10;i++){
     const a=i*tau/10
     part(ink,s*.88+.53*cos(a),.58+.53*sin(a),0,.37,.11,.14,a+PI/2)
    }
    rod(shirt,s*.88,.58,s*.47,1.36,0,.13)
    rod(shirt,s*.88,.58,0,.59,0,.12)
    const px=s*.28*sin(distance*.94),py=.59+s*.28*cos(distance*.94)
    const dx=px+.32,dy=py-1.42,bend=Math.sqrt(Math.max(0,.61**2/(dx*dx+dy*dy)-.25))
    const kx=-.32+dx/2-dy*bend,ky=1.42+dy/2+dx*bend
    rod(ink,-.32,1.42,kx,ky,s*.19,.22)
    rod(ink,kx,ky,px,py,s*.19,.16)
    part(birch,px+.06,py,s*.19,.39,.14,.22)
   }
   part(ink,0,1.29,0,1.16,.13,.15)
   part(shirt,.01,1.79,0,.96,.62,.56,.67)
   part(0xf2bc80,.49,2.25,0,.51,.51,.52)
   part(shirt,.49,2.56,0,.74,.24,.63)
   rod(shirt,.18,2,.61,1.46,0,.27)
   part(ink,.61,1.42,0,.17,.17,1.05)
  })
 }
 for(let d=2774;d<2900;d+=22)flowerBed(d,-14.5,12)
 for(const s of sides){
  for(const z of [wheelZ-5,wheelZ+5]){
   beam(teal,{x:wheelX+s*18,y:0,z},{x:wheelX,y:35,z},2.1)
   put(birch,wheelX+s*18,1,z,6,3,7)
   put(coral,wheelX+s*18,2.4,z,6.2,.65,7.2)
  }
  put(brass,wheelX,35,wheelZ+s*5.7,11,1.4,11,PI/2,'cylinder',PI/2)
  put(coral,wheelX,35,wheelZ+s*6.6,8,1.4,8,PI/2,'cylinder',PI/2)
  put(birch,wheelX,35,wheelZ+s*7.6,5,1.4,5,PI/2,'cylinder',PI/2)
 }
 put(teal,wheelX,1,wheelZ,16,2.4,24)
 updates.push(t=>{
  for(let i=0;i<20;i++){
   const a=t*.185+i*PI/10,b=a+PI/20
   const x=wheelX+28*cos(a),y=35+28*sin(a)
   moving(birch,wheelX+14*cos(a),35+14*sin(a),wheelZ,28,.54,.56,0,a)
   for(const s of sides){
    const z=wheelZ+2.6*s
    moving(i%2?brass:coral,wheelX+27.66*cos(b),35+27.66*sin(b),z,8.85,.85,.85,0,b+PI/2)
    moving(birch,wheelX+23*cos(b),35+23*sin(b),z,7.39,.31,.31,0,b+PI/2)
    moving(i%2?blue:mint,wheelX+25.37*cos(b),35+25.37*sin(b),z,9.35,.41,.42,0,b+PI/2+(i%2?.54:-.54))
    moving(birch,x,y,z,1.1,1.1,1.1)
   }
   moving(teal,x,y,wheelZ,.58,.58,6)
   moving(bunting[i%6],x,y-3,wheelZ,4,1.7,4)
   moving(ink,x,y-1.6,wheelZ,3.8,1.5,3.8)
   moving(birch,x,y-.63,wheelZ,4.2,.55,4.2)
  }
 })

 // The three balloons share a single striped fabric mesh, each with a
 // wicker basket, suspension cords and a slower vertical drift.
 const balloons=Array.from({length:3},()=>formaActor('leipzig',fleet,'Clara Festival Balloon'))
 let envelopes
 if(balloons[0])updates.push(t=>balloons.forEach((balloon,i)=>{
  balloon.position.set(305+i*241+33*sin(i+t*.09),43.5+i*11+11*sin(i+t*.3),240+106*cos(i*3+t*.08))
 }))
 else{
  const profile=[[2,5],[3,8],[7,13],[9,18],[8,23],[5,26],[0,27]]
  const cloth=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16).toNonIndexed()
  const stripes=[]
  for(let j=0;j<cloth.attributes.position.count;j++){
   const c=new T.Color(Math.floor(j/36)%2?birch:coral)
   stripes.push(c.r,c.g,c.b)
  }
  cloth.setAttribute('color',new T.Float32BufferAttribute(stripes,3))
  envelopes=new T.InstancedMesh(cloth,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),3)
  envelopes.name='Leipzig · Ballonfahrt'
  envelopes.frustumCulled=false
  scene.add(envelopes)
  const balloon=new T.Matrix4()
  updates.push(t=>{
   for(let i=0;i<3;i++){
    const x=305+i*241+33*sin(i+t*.09),z=240+106*cos(i*3+t*.08)
    const y=45+i*11+11*sin(i+t*.3)
    moving(wood,x,y,z,4,3,4)
    for(const s of sides)moving(ink,x+2*s,y+3,z,.18,5,.18,0,-s*.13)
    envelopes.setMatrixAt(i,balloon.makeTranslation(x,y,z))
   }
   envelopes.instanceMatrix.needsUpdate=true
  })
 }

 // Ten bays of filigree between slender cast-iron posts, rising to a
 // copper cupola. The open side of the bandstand faces the fork entry.
 const {p:stage}=point(center)
 if(!place('Clara Music Pavilion',stage.x,.2,stage.z,PI/2)){
  function drum(c,y,w,h,kind='cylinder'){
   put(c,stage.x,y,stage.z,w,h,w,0,kind)
  }
  function stageEdge(a,y,r=9.6){
   return {x:stage.x+r*sin(a),y,z:stage.z+r*cos(a)}
  }
  for(let i=0;i<4;i++)drum(i%2?0xd4a36e:birch,.48+i*.34,23-i*.9,.4)
  drum(wood,1.8,20.2,.26)
  for(let i=0;i<10;i++){
   const a=i*tau/10,b=(i+1)*tau/10,{x,z}=stageEdge(a,0)
   put(teal,x,6.45,z,.58,9.3,.58)
   for(const y of [2.4,8.35,10.05])put(brass,x,y,z,.95,.56,.95)
   put(birch,x,2.4,z,1.11,1.15,1.11)
   const p=stageEdge(a,8.4),q=stageEdge(b,8.4),mid=stageEdge((a+b)/2,10.2,9.12)
   beam(mint,p,mid,.39);beam(mint,q,mid,.39)
   beam(brass,stageEdge(a,9.87),stageEdge(b,9.87),.24)
   put(brass,mid.x,9.5,mid.z,.87,.87,.87,0,'tree')
   put(birch,mid.x,9,mid.z,.72,.72,.72,0,'tree')
   if(i<1||i>4){
    beam(teal,stageEdge(a,3.54),stageEdge(b,3.54),.22)
    for(let j=1;j<=6;j++){
     const u=stageEdge(a+(b-a)*j/7,2.63,9.22)
     put(birch,u.x,u.y,u.z,.15,1.64,.15)
    }
   }
  }
  drum(teal,10.65,24,.94)
  drum(brass,11.1,24.5,.36)
  drum(mint,14.4,24,6.4,'cone')
  drum(teal,15.92,8,2.9)
  drum(brass,17.35,8.2,.42)
  drum(teal,19.5,9,4.2,'cone')
  drum(brass,21.82,1.66,1.66,'tree')
  for(let j=0;j<20;j++){
   const a=j*tau/20
   beam(teal,stageEdge(a,11.35,11.85),stageEdge(a,15.58,3.9),.24)
  }
 }
 // Organ pipes, brass players and two raised speaker stacks.
 if(!place('Bandstand Pipe Organ',stage.x-4,2,stage.z,PI/2,3.8,2.2,1)){
  for(let i=-9;i<=9;i++){
   const h=4.2+1.6*cos(i*.64)
   put(brass,stage.x-4,2+h/2,stage.z+i*.72,.57,h,.57,0,'cylinder')
   put(ink,stage.x-3.68,3.3,stage.z+i*.72,.16,.54,.33)
  }
 }
 for(const s of sides){
  if(place('Bandstand Speaker',stage.x+4,2,stage.z+s*6.4,PI/2,2.3,2.5,2.3))continue
  put(ink,stage.x+4,3.62,stage.z+s*6.4,1.74,3.36,1.72)
  for(const y of [2.98,4.4])put(0x536070,stage.x+4.9,y,stage.z+s*6.4,1.24,.23,1.24,0,'cylinder',PI/2)
 }
 for(let i=-2;i<=2;i++){
  const x=stage.x+3.4-Math.abs(i)*.45,z=stage.z+i*2.35
  visitor(x,z,1.93,false,coral)
  const trumpet=formaActor('leipzig',fleet,'Park Brass Trumpet',0,0,0,0,3.55,3.55,3.55)
  updates.push(t=>{
   const note=.14+.26*sin(t*4.5+i*.67)
   if(trumpet){
    trumpet.rotation.z=note
    trumpet.position.set(x+cos(note)+.36*sin(note),3.58+sin(note)-.36*cos(note),z)
    return
   }
   moving(brass,x+.85,3.58+note*.85,z,1.74,.22,.25,0,note)
   moving(brass,x+1.79,3.58+note*1.79,z,.48,.73,.77,0,note)
   moving(0xa3672c,x+2.06,3.58+note*2.06,z,.09,.56,.58,0,note)
  })
 }
 for(const offset of [-1,1]){
  for(let i=0;i<5;i++){
   const d=center+offset*(20+11*i),r=islandWidth(d)
   for(const s of sides)flowerBed(d,s*(r-2),9)
   const {p}=point(d)
   put(0x368453,p.x,1.05,p.z,5.1,2.5,5.1,0,'tree')
   put(i%2?brass:coral,p.x,2,p.z,4.25,1.12,3.8,0,'tree')
  }
 }
 // Lakeside terrace, public garden on the other side. Boughs of limes
 // sweep toward the driving line without putting trunks on the road.
 for(let d=center-96;d<=center+96;d+=12){
  const r=islandWidth(d),{p}=point(d,r+20)
  tree(p.x,p.z,15+rand()*2,true)
  const inn=point(d,r+12.1).p
  put(choose(meadow),inn.x,12,inn.z,9,6.6,9,d,'tree')
  if((d-center)%24===0){
   lantern(d,r+14)
   if(Math.abs(d-center)<83)bench(d,-r-13.2)
  }
 }
 for(let i=0;i<3;i++){
  const x=598+51*i
  if(!place('Clara Lakeside Pier',x,-.6,504)){
   put(wood,x,.06,504,6,.63,28)
   for(const s of sides)for(let k=0;k<4;k++){
    put(wood,x+s*2.75,.4,493+k*8,.52,2,.52)
    put(birch,x+s*2.75,1.51,493+k*8,.58,.35,.58)
   }
  }
  for(let j=0;j<5;j++)visitor(x+rand()*4-2,504+rand()*11,.39)
 }

 // Spectators gather at the fair, then thin out along the lakeshore.
 for(const [a,b,side] of [[2312,2352,1],[2598,2653,-1],[2735,2780,1],[2790,2950,1],[2890,2960,-1],[2990,3035,1],[3105,3140,-1],[3160,3250,1],[3270,3340,-1]]){
  for(let d=a;d<b;d+=1.8+rand()*2.2){
   const {p}=point(d,side*(11.7+islandWidth(d)+widening(d)+rand()*.82))
   if(!wet(p.x,p.z,1))visitor(p.x,p.z,-.14,rand()<.44)
  }
 }
 for(const [a,b] of [[2266,2294],[2312,2349],[2607,2680],[3010,3087],[3317,3348]]){
  for(let d=a;d<=b;d+=16)for(const s of sides){
   const {p}=point(d,21*s)
   if(wet(p.x,p.z,6))continue
   flowerBed(d,s*(13.4+widening(d)),11)
   if((d-a)%32===0)lantern(d,s*17)
   else tree(p.x,p.z,10+rand()*5,true)
  }
 }
 // The first row of the formal garden is kept low by both river crossings.
 for(const [a,b] of [[2340,2410],[2520,2656],[3020,3100],[3290,3398],[3482,3552]]){
  for(let d=a;d<b;d+=12)for(const s of sides){
   const {p}=point(d,s*(19+islandWidth(d)+rand()*5))
   if(wet(p.x,p.z,7)||hypot(p.x-468,p.z-346)<29)continue
   if(place('Clara Rose Topiary',p.x,-.65,p.z,d,1,.85,1)){rand();continue}
   put(0x368650,p.x,.92,p.z,6,3.8,6,d,'tree')
   put(choose([coral,brass,birch,plum]),p.x,2.4,p.z,5.45,1.66,5.45,d,'tree')
  }
 }
 for(let i=0;i<48;i++){
  const z=80+rand()*467,[a,b]=shore(z)
  if(z<140||z>323&&z<412)continue
  const x=i%2?a-3:b+3
  if(!clear(x,z,3))continue
  if(place('Clara Bank Sedges',x,-.5,z,i)){for(let j=0;j<16;j++)rand();continue}
  for(let j=0;j<4;j++)put(choose([0x619a3c,0x467c32,0xadba3d]),x+rand()*2-1,.5,z+rand()*3-1.5,.9,1.4+rand()*2.7,.86,j,'cone')
 }
 // Shaded walks and groups of larger trees with clearings between them.
 // Leave the long diagonal from the turn to the Ferris wheel open.
 function reserved(x,z){
  return x<191&&z>250||x>850&&z<135||x>840&&z>165&&z<395||
   hypot(x-wheelX,z-wheelZ)<49||hypot(x-468,z-346)<30||wet(x,z,7)||
   paths.some(([u,v])=>(x-u)**2+(z-v)**2<32)
 }
 for(let i=0;i<1750;i++){
  const x=141+rand()*890,z=43+rand()*540
  if(reserved(x,z)||sin(x*.039)+cos(z*.034)<-.61||!clear(x,z,16))continue
  tree(x,z,9+rand()*15,i%6===0)
 }
 for(let i=0;i<204;i++){
  const x=193+rand()*828,z=576+rand()*15
  if(!reserved(x,z))tree(x,z,15+rand()*13)
 }
 // Clear openings between dense trees allow glimpses of the skyline.
 for(let i=0;i<83;i++){
  const x=1000+rand()*31,z=168+rand()*416
  tree(x,z,16+rand()*9)
 }
 if(fleet.children.length)scene.add(fleet)
 return (t,d=2800)=>{
  const distance=wrap(d)
  const active=distance>1100&&distance<4060
  actors.visible=fleet.visible=active
  if(envelopes)envelopes.visible=active
  if(!active)return
  count=0
  for(const update of updates)update(t)
  actors.count=count
  actors.instanceMatrix.needsUpdate=true
  actors.instanceColor.needsUpdate=true
 }
}
