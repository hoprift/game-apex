import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {point,extraWidth,islandWidth,widening,length} from '../route.js'

const ivory=0xfff0cb,ink=0x1d3046,gold=0xffc521,aqua=0x10b9ab,red=0xf74745,blue=0x1771bc
const paints=[gold,aqua,red,ivory,blue,0xeb5088,0x68bb42],sides=[-1,1]
const skin=[0x864532,0xc57850,0xf6b28a,0x5d362a]
function local(put,x,y,z,yaw,place){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const draw=(color,u,v,w,a,b,d,kind='box',rot=0,tilt=0)=>
  put(color,x+c*u+s*w,y+v,z+c*w-s*u,a,b,d,yaw+rot,kind,tilt)
 draw.place=(name,u=0,v=0,w=0,rot=0,...scale)=>
  place?.(name,x+c*u+s*w,y+v,z+c*w-s*u,yaw+rot,...scale)
 return draw
}
function person(p,x,z,i,y=0){
 if(p.place?.('Rio Bus Passenger',x,y,z))return
 const tone=skin[i%4],shirt=paints[i%7]
 for(const s of sides){
  p(ink,x+s*.125,y+.36,z,.17,.73,.22)
  p(tone,x+s*.295,y+1.08,z,.13,.61,.17,'box',0,s*.18)
 }
 p(shirt,x,y+1.03,z,.5,.75,.32)
 p(tone,x,y+1.59,z,.44,.49,.43,'tree')
 p(i%3?ink:gold,x,y+1.77,z,.47,.21,.46,'tree')
}
function quiosque(p,i){
 if(p.place?.('Rio Juice Kiosk',0,0,0,0,1.35,1.08,1.2)){
  person(p,1,1.86,i)
  person(p,-1.4,2.2,i+1)
  return
 }
 const tint=paints[i%3]
 p(ink,0,.51,0,4.4,1.05,2.4)
 p(ivory,0,1.08,0,4.7,.15,2.65)
 for(const s of sides){
  p(tint,s*2.08,1.82,0,.23,1.55,2.38)
  p(ivory,s*2.08,1.84,.92,.35,1.6,.24)
 }
 p(tint,0,1.8,-1.15,4.2,1.7,.16)
 for(let j=0;j<9;j++){
  const color=j%2?tint:ivory,x=(j-4)*.6
  p(color,x,2.74,.35,.6,.23,3.8)
  p(color,x,2.45,2.18,.6,.38,.16)
 }
 for(let j=0;j<4;j++){
  p(0xb36231,j*.73-1.42,1.24,1,.71,.18,.56)
  for(let k=0;k<3;k++)p([gold,0x88be27,red,0xff8422][j],j*.73-1.64+k*.22,1.39,1,.29,.29,.32,'tree')
 }
 person(p,1,1.86,i)
 person(p,-1.4,2.2,i+1)
}
function cafe(p,i){
 for(const s of sides){
  const u=s*1.94
  if(!p.place?.('Rio Beach Table',u)){
   p(ink,u,1.24,0,.09,2.48,.09)
   p(ivory,u,.78,0,1.56,.12,1.56,'cylinder')
   p(s>0?aqua:red,u,2.52,0,3.6,.93,3.6,'cone')
   p(ivory,u,2.04,0,3.56,.15,3.56,'cylinder')
   for(const a of sides)p(ivory,u+.32,.94,a*.29,.16,.23,.16,'cylinder')
  }
  for(const a of sides){
   if(p.place?.('Rio Beach Chair',u,0,a*1.23,a>0?Math.PI:0))continue
   p(ink,u,.22,a*1.15,.42,.49,.42)
   p(gold,u,.51,a*1.15,.65,.14,.65)
   p(gold,u,.82,a*1.43,.65,.55,.09)
  }
 }
 person(p,.06,.75,i+3)
}
function taxi(p,i){
 const body=[gold,ivory,0x2790ab,red][i%4]
 p(ink,0,.49,0,1.87,.33,4.06)
 p(body,0,.86,0,1.94,.61,4.25)
 p(0x244864,0,1.34,-.16,1.72,.69,2.48)
 p(body,0,1.71,-.16,1.8,.14,2.53)
 for(const s of sides){
  p(i%4?body:blue,s*.97,.91,0,.04,.16,4.22)
  p(body,s*.86,1.33,-.18,.08,.72,.14)
  p(ivory,s*.65,.89,2.13,.46,.22,.05)
  p(red,s*.65,.89,-2.13,.46,.22,.05)
  for(const k of sides){
   p(ink,s*.91,.42,k*1.37,.35,.9,.9,'cylinder',0,Math.PI/2)
   p(ivory,s*1.10,.42,k*1.37,.05,.46,.46,'cylinder',0,Math.PI/2)
  }
 }
 if(!(i%4))p(ivory,0,1.94,0,.77,.32,.38)
}
function banner(p,w,delta,i,laundry=false){
 const n=Math.max(3,Math.floor(w/(laundry?1.64:1.9)))
 const at=t=>delta*t-Math.min(w*.085,2.9)*4*t*(1-t)
 for(let j=0;j<n;j++){
  const a=at(j/n),b=at((j+1)/n),x=w*(j+.5)/n,y=(a+b)/2
  p(ink,x,y,0,Math.hypot(w/n,b-a)+.03,.065,.065,'box',0,Math.atan2(b-a,w/n))
  const tint=paints[(j+i)%7]
  if(laundry){
   p(tint,x,y-.54,0,.99,1.09,.055)
   if(j%2)p(tint,x,y-.17,0,1.51,.34,.065)
  }else if(j%4===0){
   p(0x029253,x,y-.47,0,1.6,.96,.08)
   p(gold,x,y-.47,0,.66,.66,.11,'box',0,Math.PI/4)
   p(blue,x,y-.47,0,.44,.44,.15,'tree')
  }else p(tint,x,y-.61,0,1.55,1.27,.14,'cone',0,Math.PI)
 }
}
function flags(p){
 for(const s of sides)p(ink,8*s,3,0,.12,6,.12)
 banner((c,x,y,...rest)=>p(c,x-8,y+6,...rest),16,0,0)
}

const models={quiosque,taxi,cafe,flags}
export function detailProp(name,index=0){
 if(name==='brasil'){
  const group=new T.Group()
  group.userData.update=cloth(group,[new T.Matrix4()])
  return group
 }
 const group=new T.Group()
 const forms={box:new T.BoxGeometry(),cone:new T.ConeGeometry(.5,1,8),
  cylinder:new T.CylinderGeometry(.5,.5,1,10),tree:new T.IcosahedronGeometry(.5)}
 const draw=(color,x,y,z,w,h,d,yaw,kind,tilt)=>{
  const part=new T.Mesh(forms[kind],new T.MeshLambertMaterial({color}))
  part.scale.set(w,h,d);part.rotation.set(0,yaw,tilt,'YXZ')
  part.position.set(x,y,z);group.add(part)
 }
 models[name](local(draw,0,0,0,0),index)
 return group
}

// One double-sided fabric mesh shared by all the large flags. The two
// top corners stay pinned to the cable as the free hem moves in the wind.
function cloth(scene,matrices){
 if(!matrices.length)return ()=>{}
 const w=400,h=280,rgba=new Uint8Array(w*h*4)
 const stars=[[-.103,.06],[-.073,.03],[-.068,-.066],[-.04,-.037],[-.019,-.076],[0,-.053],
  [.014,-.027],[.032,-.089],[.05,-.068],[.059,-.042],[.083,-.026],[.099,-.003],[.066,.068]]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w-.5,y=(j+.5)/w-.35
  let c=Math.abs(x)/.415+Math.abs(y)/.265<1?0xffde11:0x009d47
  if(x*x+y*y<.125**2){
   c=0x143879
   if(Math.abs(y-.034+.28*x+1.47*x*x)<.014||stars.some(([a,b])=>(x-a)**2+(y-b)**2<.004**2))c=0xffffff
  }
  const k=4*(j*w+i)
  rgba[k]=c>>16;rgba[k+1]=c>>8;rgba[k+2]=c;rgba[k+3]=255
 }
 const map=new T.DataTexture(rgba,w,h)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 const geometry=new T.PlaneGeometry(1,.7,14,3).translate(0,-.35,0)
 const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true}),matrices.length)
 const {position}=geometry.attributes
 const light=new T.BufferAttribute(new Float32Array(position.count*3),3)
 geometry.setAttribute('color',light)
 mesh.name='rio/bandeiras'
 matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
 scene.add(mesh)
 function wind(t){
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),v=-position.getY(i),phase=11*x+v*1.6-t*2.7
   const shade=.91+.12*Math.cos(phase)
   position.setZ(i,v*(.073*Math.sin(phase)+.093*Math.sin(3*x+t*2)))
   light.setXYZ(i,shade,shade,shade)
  }
  position.needsUpdate=light.needsUpdate=true
 }
 wind(0)
 return wind
}

function bandeiras({scene,addresses,put,clear,place}){
 const towers=addresses.filter(a=>!a.house)
 const matrices=[]
 const spans=[]
 function string(x,z,X,Z,y,size,count){
  const span=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x)
  const cable=local(put,x,y,z,angle)
  const height=t=>-Math.min(3.9,.09*span)*4*t*(1-t)
  const stops=[0,1]
  for(let j=0;j<count;j++){
   const mid=(j+.5)/count,u=mid-size/(2*span),v=mid+size/(2*span)
   stops.push(u,v)
   const matrix=new T.Matrix4().makeRotationY(angle)
   matrix.scale(new T.Vector3(size,size,size))
   matrix.elements[1]=height(v)-height(u)
   matrix.setPosition(x+(X-x)*mid,y+(height(u)+height(v))/2,z+(Z-z)*mid)
   matrices.push(matrix)
  }
  stops.sort((a,b)=>a-b)
  for(let k=1;k<stops.length;k++){
   const a=stops[k-1],b=stops[k],dx=span*(b-a),dy=height(b)-height(a)
   cable(ink,span*(a+b)/2,(height(a)+height(b))/2,0,Math.hypot(dx,dy)+.04,.105,.105,'box',0,Math.atan2(dy,dx))
  }
 }
 for(const [i,a] of towers.entries()){
  if(clear(a.x,a.z,78))continue
  // Cantilevered brackets on the row facing the ocean. Alternate their
  // reach so the cloth turns towards drivers coming up the promenade.
  if(a.x===36&&a.z>=-186&&a.z<165){
   const b=towers.find(k=>k.x===36&&k.z>a.z)
   if(!b)continue
   const y=21.8,reach=z=>Math.round(z/27)%2?14:20
   for(const k of a.z===-186?[a,b]:[b]){
    const r=reach(k.z)
    if(place?.('Rio Festival Cantilever',36-r/2,y-2.28,k.z,Math.PI,r/14))continue
    put(ink,36-r/2,y,k.z,r+.25,.22,.21)
    put(gold,36-r,y,k.z,.4,.43,.43)
   }
   string(36-reach(a.z),a.z,36-reach(b.z),b.z,y,6.4,Math.max(1,Math.round((b.z-a.z)/24)))
  }
  for(const across of [true,false]){
   const b=towers.find(k=>across?k.z===a.z&&k.x>a.x:k.x===a.x&&k.z>a.z)
   if(!b)continue
   const span=Math.hypot(a.x-b.x,a.z-b.z)
   if(span<54||span>162||a.x===36&&!across)continue
   const cx=(a.x+b.x)/2,cz=(a.z+b.z)/2
   if(spans.some(([x,z])=>Math.hypot(x-cx,z-cz)<42))continue
   spans.push([cx,cz])
   const y=23.8+i%3*.65
   // A through-beam also bridges the gap in the twin tower profile.
   for(const k of [a,b])put(ink,k.x,y,k.z,18,.21,1)
   const u=across?10:0,v=across?0:10
   for(const [k,s] of [[a,1],[b,-1]])put(ink,k.x+s*u/2,y,k.z+s*v/2,across?10:.19,.19,across?.19:10)
   string(a.x+u,a.z+v,b.x-u,b.z-v,y,6.2,Math.max(2,Math.round((span-20)/19)))
  }
 }
 return cloth(scene,matrices)
}

// Keep the smaller bunting in side streets, away from the large flags.
function lines({addresses,put,clear,place}){
 for(const [i,a] of addresses.entries()){
  const small=a.house
  if(small&&i%3||clear(a.x,a.z,small?45:62))continue
  const across=i%2===0
  const delta=b=>across?b.x-a.x:b.z-a.z
  const transverse=b=>across?b.z-a.z:b.x-a.x
  const b=addresses.find(b=>b.house===small&&Math.abs(transverse(b))<2&&delta(b)>0)
  if(!b)continue
  const span=Math.hypot(b.x-a.x,b.z-a.z)
  if(small?(span<18||span>28):span<45||span>112)continue
  if(!clear((a.x+b.x)/2,(a.z+b.z)/2,small?3:12))continue
  const yaw=Math.atan2(a.z-b.z,b.x-a.x)
  const h=19+i%3*2
  const top=k=>k.y+(small?k.h+1.94:h)
  const inset=small?3.5:6.5,w=span-2*inset
  const frame=local(put,a.x,top(a),a.z,yaw)
  const dy=top(b)-top(a)
  // Short, nearly level lines include both posts. Long or sloping lines
  // still need the procedural sag to hit both endpoints.
  if(small&&Math.abs(dy)<.35&&place?.(i%4?'Favela Laundry':'Rio Festival Line',
   (a.x+b.x)/2,top(a)+dy/2-2.15,(a.z+b.z)/2,yaw,w/4.78,.8,1))continue
  for(const [u,v] of [[inset,0],[span-inset,dy]]){
   if(small)frame(ink,u,v-1.07,0,.1,2.2,.1)
   else frame(ink,u===inset?3:span-3,v,0,7,.16,.16)
  }
  banner((c,x,...args)=>frame(c,x+inset,...args),w,dy,i,small&&i%4!==0)
 }
}

function tree(p,i){
 if(p.place('Rio Promenade Blossom Tree',0,0,0,i))return
 p(0x885735,0,2.15,0,.43,4.42,.43,'cylinder')
 p(0x196c3f,0,4.67,0,4.7,4.86,4.5,'tree')
 p(i%3?0x7dc344:0xf06987,1.08,5.55,.37,3.8,3.85,3.68,'tree')
 p(i%3?0x39a746:0xb2397a,-1.08,4.3,.15,3.12,3.8,3.13,'tree')
}
function garden(p,i){
 if(p.place('Rio Flower Bed'))return
 p(ivory,0,.35,0,5.8,.7,1.34)
 for(let j=0;j<5;j++){
  p(0x25843d,j*1.04-2.08,.98,0,1.9,1.24,1.38,'tree')
  p([red,0xf980ca,gold][i%3],j*1.04-2.08,1.4,.32,.82,.59,.63,'tree')
 }
}
function bench(p,i){
 for(const s of sides){
  if(p.place('Rio Shrub Pot',s*2.7))continue
  p(ivory,s*2.7,.45,0,1.3,.9,1.3,'cylinder')
  p(0x169154,s*2.7,1.23,0,1.75,1.51,1.75,'tree')
 }
 if(p.place('Rio Promenade Bench'))return person(p,.79,1.56,i)
 for(const s of sides){
  p(ink,1.3*s,.33,0,.19,.66,.69)
  p(ink,1.3*s,.82,-.32,.19,.75,.19)
 }
 for(let j=0;j<3;j++){
  p(0xb65f32,0,.6,j*.24-.19,3.8,.12,.19)
  p(0xd07847,0,.78+j*.21,-.35,3.8,.17,.13)
 }
 person(p,.79,1.56,i)
}
function parking(p,i){
 const bay=p.place('Rio Taxi Bay')
 if(!bay){
  p(0x59606b,0,.02,0,6.45,.065,3.15)
  for(const s of sides)p(ivory,3.12*s,.06,0,.12,.025,3.14)
 }
 const floor=bay?.17:.06
 if(p.place('Rio Taxi',0,floor,0,Math.PI/2))return
 taxi((c,x,y,z,w,h,d,kind,rot=0,tilt)=>p(c,z,y+floor,-x,w,h,d,kind,rot+Math.PI/2,tilt),i)
}
function stop(p,i){
 if(p.place('Rio Bus Stop')){
  person(p,-1.7,.53,i,.19)
  person(p,1.1,.64,i+3,.19)
  return
 }
 p(0x458694,0,1.45,-1,5.6,2.76,.12)
 p(aqua,0,2.89,0,5.95,.28,2.68)
 for(const s of sides)p(ink,2.71*s,1.47,-.74,.19,2.94,.19)
 p(gold,-1.6,1.56,-.88,1.43,2.16,.16)
 p(red,-1.6,1.77,-.72,1.15,1.15,.22,'tree')
 p(ivory,.79,.53,-.42,3.51,.18,.73)
 for(const u of [-.65,2.21])p(ink,u,.22,-.42,.16,.55,.72)
 person(p,-1.7,.53,i)
 person(p,1.1,.64,i+3)
}
function lamp(p,i){
 if(p.place('Rio Banner Lamp',.62,0,.76))return
 p(ink,0,3.57,0,.18,7.23,.18)
 p(ink,0,7.12,.73,.19,.19,1.63)
 p(ivory,0,6.98,1.27,.53,.23,1.15)
 p(paints[i%3],.68,5.2,0,1.34,2.71,.12)
 p(ivory,.68,5.67,0,.85,.85,.15,'box',0,.785)
 p(blue,.68,5.67,0,.55,.55,.21,'tree')
}
function streets({put,clear,scene,place}){
 // Only the two continuous streets have live traffic. Cars turn around
 // before the closures, out of the racing corridors.
 const routes=[[117,-225,455,0],[84,-267,243,Math.PI/2],[225,-358,164,0],
  [17,-24,119,Math.PI/2],[214,-24,126,Math.PI/2],[27,192,109,Math.PI/2]]
 for(const [n,[x,z,len,yaw]] of routes.entries()){
  const p=local(put,x,-.36,z,yaw,place)
  for(let k=4;k<len;k+=8){
   if(!clear(x+k*Math.sin(yaw),z+k*Math.cos(yaw),7))continue
   const cross=yaw?Math.min(Math.abs(x+k-117),Math.abs(x+k-225))<13:Math.min(...[-267,-24,192].map(a=>Math.abs(z+k-a)))<13
   const blockRoad=!cross&&p.place('Rio Side Street Block',0,-1.6,k)
   if(!blockRoad){
    p(0x5c6371,0,-.8,k,12.4,1.6,8.05)
    p(ivory,0,.03,k,.17,.04,3.7)
   }
   if(cross)continue
   for(const s of sides){
    if(!blockRoad)p(0xdecdb3,9*s,-.62,k,5.6,1.5,8.02)
    if(!clear(x+k*Math.sin(yaw)+9*s*Math.cos(yaw),z+k*Math.cos(yaw)-9*s*Math.sin(yaw),4))continue
    const block=local(put,x+k*Math.sin(yaw)+9*s*Math.cos(yaw),-.23,z+k*Math.cos(yaw)-9*s*Math.sin(yaw),yaw-s*Math.PI/2,place)
    if(k%32===4)tree(block,k+n)
    else if(k%24===4)lamp(block,n)
    else if((k+n)%3===1)person(block,0,0,k+n)
   }
  }
 }
 const cars=[],bodies=new Map()
 const taxiModel=formaActor('rio',new T.Group(),'Rio Taxi')
 for(const [i,[x,z,len,yaw]] of routes.slice(0,2).entries()){
  for(let k=0;k<4;k++){
   const style=k%3
   let body=taxiModel?.clone()
   if(!body&&!bodies.has(style)){
    const pieces=detailProp('taxi',style).children.map(m=>{
     m.updateMatrix()
     const g=m.geometry.toNonIndexed().applyMatrix4(m.matrix)
     const rgb=new Float32Array(g.attributes.position.count*3)
     for(let n=0;n<rgb.length;n+=3)m.material.color.toArray(rgb,n)
     g.setAttribute('color',new T.BufferAttribute(rgb,3));return g
    })
    bodies.set(style,new T.Mesh(mergeGeometries(pieces),new T.MeshLambertMaterial({vertexColors:true})))
   }
   body??=bodies.get(style).clone()
   scene.add(body)
   body.name='rio/taxi'
   const l=len-22,r=3.45,arc=Math.PI*r
   cars.push(t=>{
    const d=(t*(7+i)+k*(l+arc)/2)%(2*(l+arc)),s=d<l+arc?1:-1
    const pos=d%(l+arc),a=Math.max(0,(pos-l)/r)
    const u=s*r*Math.cos(a),v=11+(s>0?1:0)*l+s*(Math.min(pos,l)-l+r*Math.sin(a))
    body.position.set(x+u*Math.cos(yaw)+v*Math.sin(yaw),-.35,z+v*Math.cos(yaw)-u*Math.sin(yaw))
    body.rotation.y=yaw+(s>0?0:Math.PI)-a
   })
  }
 }
 return t=>cars.forEach(move=>move(t))
}

export default function details(ctx){
 const {put,addresses,clear,heightAt}=ctx
 lines(ctx)
 const wind=bandeiras(ctx)
 const traffic=streets(ctx)
 const props=[cafe,tree,parking,garden,stop,tree,lamp,bench,tree,quiosque,lamp,parking,garden,tree,bench]
 for(let d=0;d<length;d+=8){
  if(d>=3940&&d<=4270||Math.abs(d-1640)<132||Math.abs(d-2570)<125)continue
  const urban=d<660||d>2100&&d<2740||d>4270
  const favela=d>660&&d<980||d>1750&&d<2100
  if(!urban&&!favela)continue
  for(const s of sides){
   const edge=12+widening(d)+islandWidth(d)+(s>0?extraWidth(d):0)
   const {p:{x,z},angle}=point(d,s*(edge+4.7))
   if(x<0&&z>-243&&z<252||!clear(x,z,3.75))continue
   if(Math.abs(x-548)<16&&Math.abs(z+424)<11)continue
   const y=heightAt(x,z)+.89
   const frame=local(put,x,y,z,angle-s*Math.PI/2,ctx.place)
   frame(0xdbcba9,0,-1.18,0,8.15,2.36,8)
   frame(ivory,0,-.22,3.83,8.19,.47,.35)
   if(addresses.some(a=>Math.abs(a.x-x)<(a.house?8.5:15.5)&&Math.abs(a.z-z)<(a.house?8.5:15.5)))continue
   const i=d/8+(s>0?5:0)
   const prop=favela?[lamp,garden,tree,quiosque][i%4]:props[i%props.length]
   prop(frame,i)
   if(i%3===0)person(frame,-2.31,2.94,i)
  }
 }
 traffic(0)
 return t=>{traffic(t);wind(t)}
}

