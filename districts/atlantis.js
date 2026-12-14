import * as T from 'three'
import {length,point,roadPoint,layout,course} from '../route.js'

const aqua=0x5dfff5,bronze=0xd49d54,stone=0x94daca,dark=0x163850,pearl=0xffedcb
const sides=[-1,1],circle=Math.PI*2
export default function atlantis({scene,put,heightAt,clear}){
 const rng=(()=>{let seed=413;return ()=>((seed=seed*16807%2147483647)/2147483647)})()
 function at(d,x,h,c,w,b,l,shape,tilt){
  const {p,angle}=point(d,x)
  put(c,p.x,p.y+h,p.z,w,b,l,angle,shape,tilt)
 }
 // The glass, the liner's hull and its decks follow the actual road grade.
 function skin(start,end,profile,color,opacity=1){
  const pos=[],idx=[],n=profile.length,steps=Math.ceil((end-start)/3)
  for(let i=0;i<=steps;i++){
   const d=start+(end-start)*i/steps,{p,right}=point(d)
   profile.forEach(([x,y],j)=>{
    pos.push(p.x+x*right.x,p.y+y,p.z+x*right.z)
    const k=i*n+j
    if(i&&j)idx.push(k-n-1,k-n,k,k,k-1,k-n-1)
   })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  scene.add(mesh);return mesh
 }

 // At the outer reef, columns and shell domes grow in distinct groups.
 function palace(x,y,z,r,h){
  const floor=y+h
  for(const [color,top,width,depth] of [[0x39747c,floor,r*1.65,h+9],[bronze,floor,r*2,.8],[stone,floor+1,r*1.95,1],[stone,floor+9,r*2,1.3],[bronze,floor+10,r*2.15,1]]){
   put(color,x,top-depth/2,z,width,depth,width,0,'cylinder')
  }
  for(let k=0;k<10;k++){
   const a=k*circle/10
   put(pearl,x+.81*r*Math.sin(a),floor+4,z+.81*r*Math.cos(a),1.2,8,1.2,0,'cylinder')
  }
  put(0x169696,x,floor+10,z,1.89*r,1.5*r,1.89*r,0,'tree')
  put(bronze,x,floor+10+.7*r,z,3,8,3,0,'cone')
  put(aqua,x,floor+14+.7*r,z,1.6,2.4,1.6,0,'tree')
 }
 const kraken=roadPoint(layout.fork+136,-4.75).p
 kraken.y=Math.max(kraken.y,point(layout.fork+136).p.y+layout.height)+25
 const swimmers=[390,469,555,1190,1410,2130,2560,length-135].map(d=>point(d))
 for(const s of sides)for(let d=0;d<length;d+=8+6*rng()){
  const urban=d<270||d>length-480||d>1115&&d<1480
  const {p,angle}=point(d,s*(16+rng()*12)),{x,z}=p,y=heightAt(x,z)
  if(!(d>1490&&d<1850)&&clear(x,z,3)){
   const h=Math.max(2,p.y-y+2)+rng()*4
   put(0x305b74,x,y+h*.15,z,6,h*1.7,6,0,'tree')
   const coral=[0xff7970,0xfdb043,0xba7aec,0x33e6b1][Math.floor(rng()*4)]
   for(let j=-2;j<=2;j++){
    const a=j*.42,b=2+3*rng()
    const dx=Math.sin(a)*b*.48
    put(coral,x+Math.cos(angle)*dx,y+h+.35*b*Math.cos(a),z-Math.sin(angle)*dx,.58,b,.6,angle,'cylinder',-a)
   }
  }
  if(rng()<.57)continue
  const far=point(d,s*(38+108*rng())).p,r=7+rng()*11
  if(!clear(far.x,far.z,r*1.12)||Math.hypot(far.x-kraken.x,far.z-kraken.z)<r+46||
     swimmers.some(({p})=>Math.hypot(p.x-far.x,p.z-far.z)<r+36))continue
  const bottom=heightAt(far.x,far.z)
  if(urban)palace(far.x,bottom,far.z,r,8+rng()*39)
  else put(rng()>.5?0x25516b:0x32677e,far.x,bottom,far.z,2*r,16+rng()*66,2*r,0,'tree')
 }
 // Sunken avenue. The central chips in the capitals mark the direction home.
 for(let d=length-296;d<length+205;d+=23)for(const s of sides){
  const {p}=point(d,16*s)
  if(!clear(p.x,p.z,1.8))continue
  const broken=rng()<.3,h=broken?3+rng()*5:12
  at(d,16*s,h/2-3,stone,2,h+6,2,'cylinder')
  at(d,16*s,h,bronze,3.8,.89,3.8)
  if(!broken)at(d,16*s,h+1.5,aqua,1.7,2.4,1.7,'tree')
 }

 const arch=Array.from({length:15},(_,i)=>[12*Math.cos(Math.PI*i/14),12*Math.sin(Math.PI*i/14)])
 skin(300,620,arch,0x4abde8,.145)
 for(let i=0;i<=14;i+=2){
  const [x,y]=arch[i]
  skin(300,620,[[x,y],[x*.984,y*.984-.09]],0x93f6ff)
 }
 for(let d=300;d<=620;d+=16){
  for(let i=0;i<14;i++){
   const a=(i+.5)*Math.PI/14
   at(d,12*Math.cos(a),12*Math.sin(a),d===300||d===620?bronze:0x31758e,.53,2.84,.63,'box',a)
  }
  for(const s of sides)at(d,11*s,1.8,aqua,.45,1.48,1)
 }
 // A crack in the inspection gallery spills into the racing channel.
 const water=skin(457,586,[[-9,.11],[9,.11]],0x22edfc,.49)
 const {cut}=layout
 const pool=skin(cut+3,cut+157,[[-7.93,.115],[-1.7,.115]],0x3cdffd,.59)
 for(let d=cut;d<=cut+160;d+=16){
  at(d,-11,2,stone,2.6,9,2.6,'cylinder')
  at(d,-11,6.6,bronze,3.5,.9,3.5)
  at(d,-10,3.7,aqua,.35,1.5,1.2)
 }
 for(const d of [495,497,500,504])at(d,-10.65,2.1,0x79f6fc,.17,5.6,.19,'box',-.28)
 // A split-open ocean liner. The hull has missing plates and a passage
 // between the load-bearing ribs, not a closed tunnel with a name on it.
 const {start,end}=course.sector
 for(const s of sides){
  skin(start,end,[[s*12,-8],[s*14,1.8],[s*15,3.4]],0x973b36)
  skin(start,end,[[s*15,3.4],[s*15.3,4]],pearl)
  for(const [a,b] of [[0,50],[73,135],[165,224],[240,300]]){
   skin(start+a,start+b,[[s*15.3,4],[s*16,13]],0x22405b)
   skin(start+a,start+b,[[s*16,12],[s*16,13]],bronze)
  }
  for(let i=0;i<300;i+=10){
   const d=start+i
   at(d,s*12.6,5.1,i%30?dark:0x985444,1.35,15,1.4,'box',-.1*s)
   at(d,s*13.4,11.9,bronze,.9,4.7,.95,'box',-.58*s)
   if(i%30===0)at(d,s*11.35,4,0xffc257,.65,1.8,.74)
   if(i%50===0)for(let j=0;j<3;j++)at(d+j*2,s*11,1,0x985444,1.75,2,1.7,'cylinder')
   if(i<45||i>74&&i<132||i>164&&i<222||i>242){
    for(let k=0;k<2;k++){
     at(d+k*4,15.17*s,7.6,bronze,2.35,.86,2.35,'cylinder',Math.PI/2)
     at(d+k*4,15.17*s,7.6,aqua,1.76,.94,1.76,'cylinder',Math.PI/2)
    }
   }
  }
  for(let i=40;i<260;i+=5){
   at(start+i,11.6*s,16,pearl,1,6,6)
   at(start+i,12.16*s,16.9,dark,.24,1.95,3.6)
   if(i%20===0)at(start+i,14*s,15,0xf37e35,2.65,2.2,8.5,'tree')
  }
 }
 for(const [a,b] of [[0,122],[169,300]])skin(start+a,start+b,[[-16,13],[16,13]],0x535360)
 skin(start+40,start+260,[[-12,19],[12,19]],pearl)
 for(let d=start;d<=end;d+=10){
  at(d,0,12.55,0x814838,31,.99,1.46)
  at(d,0,11.95,0xffe6a3,5,.3,.78)
 }
 for(const i of [85,188,234]){
  at(start+i,0,26,0xcd4834,10,15,10,'cylinder',-.2)
  at(start+i,1.7,34,dark,10.4,3.4,10.4,'cylinder',-.2)
 }

 // Articulated sea life. All bodies, fins, eyes, bubbles and tentacles
 // share a single instance buffer which is rewritten from absolute time.
 const body=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),new T.MeshBasicMaterial(),480)
 body.frustumCulled=false;scene.add(body)
 const pose=new T.Object3D(),color=new T.Color()
 let count=0,first=true
 function part(tint,x,y,z,w,h,l,yaw=0,roll=0,pitch=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,l)
  pose.rotation.set(pitch,yaw,roll,'YXZ');pose.updateMatrix()
  body.setMatrixAt(count,pose.matrix)
  if(first)body.setColorAt(count,color.set(tint))
  count++
 }
 const vents=[497,501,532,cut+21,cut+88,cut+130].map(d=>point(d,d<620?-9.2:-7.9).p)
 return time=>{
  count=0
  water.position.y=.23+.22*Math.sin(time*.36)
  pool.position.y=.14+.12*Math.sin(time*.64)
  for(const v of vents)for(let k=0;k<11;k++){
   const t=(k*1.18+time*2)%12,r=.09+t*.023
   part(0x9feefb,v.x+Math.sin(k+t),v.y+t,v.z+Math.cos(t*2+k),r,r,r)
  }
  swimmers.forEach(({p,angle},i)=>{
   const t=time*.43+i*2,yaw=angle+Math.atan2(-Math.cos(t),Math.sin(t))
   const x=p.x+22*Math.sin(t+angle),y=p.y+23+2*Math.sin(2*t),z=p.z+22*Math.cos(t+angle)
   const fish=(c,a,b,d,w,h,l,roll=0,pitch=0)=>part(c,x+a*Math.cos(yaw)+d*Math.sin(yaw),y+b,z-a*Math.sin(yaw)+d*Math.cos(yaw),w,h,l,yaw,roll,pitch)
   if(i%2===0){
    fish(0x447190,0,0,0,3.9,3.8,16)
    fish(0xc4e4e6,0,-.8,-1,3.6,2.6,13)
    fish(0x33536c,0,2,0,.4,4,2.3,0,.56)
    const swing=Math.sin(t*5)
    fish(0x426580,swing,0,7,1.87,1.63,6)
    for(const s of sides){
     fish(0x112136,s*1.42,.15,-4.6,.42,.49,.5)
     fish(0x3d6682,s*2.5,-.4,-1,5,.48,2,-s*.27)
     fish(0x345775,swing*1.7,s*1.35,9.5,.75,4.2,1.6,0,s*.49)
    }
   }else{
    fish(0x1e4667,0,0,0,6,1.9,8)
    fish(0x97e2dd,0,-.53,0,5.5,1,7)
    fish(0x22576a,0,0,7,.35,.34,12)
    for(const s of sides){
     const a=Math.sin(t*4)*.66
     fish(0x22537c,s*(2+3*Math.cos(a)),3*Math.sin(a),0,8,1.2,4.8,s*a)
     fish(0x153851,s*1.25,0,-3.3,.74,.8,3.7)
    }
   }
  })
  const {x,y,z}=kraken,h=y+2.6*Math.sin(time*.65)
  part(0x93386a,x,h+3,z,27,34,27)
  part(0xbf4577,x,h-5,z,28,21,28)
  for(let j=0;j<8;j++){
   const a=j*circle/8
   if(j%2===0){
    part(0xffcb58,x+12.7*Math.sin(a),h-4,z+12.7*Math.cos(a),6,6,4,a)
    part(0x351634,x+14.1*Math.sin(a),h-4,z+14.1*Math.cos(a),1.6,4,2,a)
   }
   for(let k=0;k<21;k++){
    const b=a+.023*k*Math.cos(time*.7+j+k*.13),r=9+k*1.52,size=7-.23*k
    const u=x+r*Math.sin(b),v=z+r*Math.cos(b),w=h-7+Math.sin(k*.28+j+time)*k*.47
    part(0xbd497a,u,w,v,size,size,size*1.37,b)
    if(k%2===0)part(0xffac99,u,w-.45*size,v,size*.51,.98,size*.58,b)
   }
  }
  body.count=count;body.instanceMatrix.needsUpdate=true
  if(first)body.instanceColor.needsUpdate=true
  first=false
 }
}
