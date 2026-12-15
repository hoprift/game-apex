import * as T from 'three'
import {point,extraWidth} from '../route.js'
import {channel} from '../rio-river.js'

function canopy(put,x,y,z,h,yaw,detail){
 const part=(c,u,v,w,a,b,d,r,kind='tree',tilt=0)=>
  put(c,x+u*h,y+v*h,z+w*h,a*h,b*h,d*h,r,kind,tilt)
 // Cylinders join successive points in a vertical plane through the trunk.
 function stem(c,a,u,v,U,V,width){
  const mid=(u+U)/2
  part(c,mid*Math.cos(a),(v+V)/2,-mid*Math.sin(a),width,Math.hypot(U-u,V-v)+width*.4,width,a,'cylinder',Math.atan2(u-U,V-v))
 }
 stem(0x57342a,yaw,0,-.12,0,.49,.079)
 stem(0x714833,yaw,0,.46,.046,.83,.056)
 for(let i=0;i<5;i++){
  const a=yaw+i*2.4,cos=Math.cos(a),sin=-Math.sin(a)
  const r=.26+.064*Math.sin(i*12.1+yaw),v=.71+.085*(i%3)
  stem(0x5c3c29,a,.01,.51+.03*(i%2),r,v,.039)
  if(detail)stem(0x68422b,a,.13,-.04,0,.25,.048)
  part(i%2?0x0b593a:0x136b42,r*cos,v,r*sin,.51,.28,.46,a)
  part(i%2?0x318e40:0x52a738,r*cos,v+.084,r*sin,.44,.19,.41,a+.5)
  if(!detail)continue
  // Sagging woody loops with small leaf pairs and trailing ends.
  const drop=.21+.135*(.5+.5*Math.sin(a*7))
  const vine=i%2?0x627624:0x385b23
  let u=r*.71,b=v
  for(let k=1;k<=8;k++){
   const t=k/8,U=r*.71+.19*t,V=v-drop*4*t*(1-t)
   stem(vine,a,u,b,U,V,.009)
   if(k%2===1)part(k===3?0xa4c638:0x558f27,U*cos,V-.024,U*sin,.047,.085,.033,a,'tree',k%4===1?.59:-.51)
   u=U;b=V
  }
  stem(0x405e21,a,r+.105,v-.03,r+.119,v-drop-.13,.006)
 }
 part(0x267d38,0,.93,0,.62,.29,.55,yaw)
 part(0x69ac36,.03,1.016,0,.51,.19,.44,yaw+.4)
}

export function lianaTree(){
 const group=new T.Group()
 const shapes={tree:new T.IcosahedronGeometry(.5),cylinder:new T.CylinderGeometry(.5,.5,1,10)}
 const put=(color,x,y,z,w,h,d,a,kind,tilt)=>{
  const mesh=new T.Mesh(shapes[kind],new T.MeshLambertMaterial({color,flatShading:true}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(0,a,tilt,'YXZ')
  group.add(mesh)
 }
 canopy(put,0,0,0,34,.5,true)
 return group
}

export function rainforest({put,heightAt,clear,place}){
 let seed=298
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(const [a,b] of [[1090,1470],[2780,3900]])for(const side of [-1,1]){
  for(let d=a+rand()*12;d<b;d+=14+rand()*14){
   const offset=side*(21+rand()*5)+(side>0?extraWidth(d):0)
   const {p:{x,z},angle}=point(d,offset)
   if(channel(x,z,9)||!clear(x,z,6)||side<0&&d>3290&&d<3450)continue
   const h=26+rand()*14
   const y=heightAt(x,z),yaw=angle+(side<0?0:Math.PI),k=h/15
   if(!place?.('Tijuca Liana Tree',x,y-.1*h,z,yaw,k,k,k))canopy(put,x,y,z,h,yaw,true)
  }
 }
 for(let x=565;x<1170;x+=26)for(let z=-510;z<550;z+=27){
  const u=x+rand()*19,v=z+rand()*20
  if(v<0&&u<820||Math.hypot(u-790,v+230)<95||channel(u,v,16)||rand()<.48||!clear(u,v,23))continue
  const y=heightAt(u,v)
  if(y<35||Math.abs(heightAt(u+5,v)-y)>6)continue
  const h=27+rand()*21,yaw=rand()*6,k=h/15
  if(!place?.('Tijuca Liana Tree',u,y-.1*h,v,yaw,k,k,k))canopy(put,u,y,v,h,yaw,false)
 }
}

