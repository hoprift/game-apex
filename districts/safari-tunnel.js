import * as T from 'three'
import {course,length,point} from '../route.js'

// Follow the actual bend with a vaulted bore and a continuous sandstone cap.
// Both ends share their cross-section with the lining so no daylight leaks in.
export function safariTunnel({scene,put,place=()=>false}){
 const start=length-course.tube[0],end=length-course.tube[1]
 const pos=[],rgb=[],tint=new T.Color()
 function quad(a,b,c,d,color,light=1){
  tint.setHex(color).multiplyScalar(light)
  for(const p of [a,b,c,a,c,d]){
   pos.push(p.x,p.y,p.z)
   rgb.push(tint.r,tint.g,tint.b)
  }
 }
 const inner=[[-14,-3],[-14,5.8],[-11.8,8.4],[-7,10.3],[0,11.1],[7,10.3],[11.8,8.4],[14,5.8],[14,-3]]
 const outer=[[-40,-16],[-36,11],[-33,23],[-22,29],[0,30],[22,29],[33,23],[36,11],[40,-16]]
 const rock=[0x89503c,0x965b41,0xab6d4c,0xc1895d]
 const count=Math.ceil((end-start)/4)
 let last
 for(let i=0;i<=count;i++){
  const d=start+(end-start)*i/count,{p,q,angle}=point(d)
  const local=(x,y)=>new T.Vector3(x,y,0).applyQuaternion(q).add(p)
  const cut=inner.map(([x,y])=>local(x,y))
  const ridge=outer.map(([x,y],j)=>{
   const rise=6*Math.sin(i*Math.PI/count)+1.2*Math.sin(i*.89+j)
   return local(x+1.6*Math.cos(i*.48+j),y+rise)
  })
  if(last)for(let k=0;k<8;k++){
   quad(last.cut[k],cut[k],cut[k+1],last.cut[k+1],rock[(i+k)%4],.31+.14*Math.cos(i*.7))
   quad(last.ridge[k],ridge[k],ridge[k+1],last.ridge[k+1],k===3||k===4?0x989143:rock[k%4],.95+.08*Math.sin(i))
  }
  if(i===0||i===count){
   let prev=cut
   for(let layer=1;layer<=5;layer++){
    const ring=cut.map((v,k)=>v.clone().lerp(ridge[k],layer/5))
    for(let k=0;k<8;k++)quad(prev[k],ring[k],ring[k+1],prev[k+1],rock[layer%4],.98+.07*Math.sin(k))
    prev=ring
   }
  }
  for(const side of [-1,1]){
   const localBox=(x,y,w,h,depth,color,tilt=0)=>{
    const a=local(x*side,y)
    put(color,a.x,a.y,a.z,w,h,depth,angle,'box',tilt*side)
   }
   localBox(13.45,1.1,.42,.3,4.7,0xf5ab39)
   if(i%3===0||i===count){
    const foot=local(12.18*side,-.16)
    if(place('Safari Tunnel Brace',foot.x,foot.y,foot.z,angle+(side>0?Math.PI:0)))continue
    localBox(13.46,2.77,.94,6.45,.95,0x513028)
    localBox(12.1,7.15,.85,4.5,1.12,0x74452e,.69)
    localBox(13.05,3.54,.82,1.46,1.06,0xffdb73)
    localBox(13.05,2.06,.82,.39,1.06,0x21e8be)
   }
  }
  last={cut,ridge}
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const tunnel=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 tunnel.name='savanna/pass'
 scene.add(tunnel)
}

