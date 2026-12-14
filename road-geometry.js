import * as T from 'three'
import {point} from './route.js'

export function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g);g.position.set(x,y,z)
 return g
}
export function place(g,d,x=0,y=0){
 const {p,q,up}=point(d,x)
 g.position.copy(p).addScaledVector(up,y);g.quaternion.copy(q)
 return g
}
export function roadSkin(parent,start,end,left,right,y,color){
 const verts=[],faces=[],n=Math.ceil(end-start)
 for(let i=0;i<=n;i++){
  const d=start+(end-start)*i/n,{p,right:axis,up}=point(d)
  for(const x of [left,right])verts.push(...p.clone().addScaledVector(axis,typeof x==='function'?x(d):x).addScaledVector(up,y).toArray())
  const j=i*2
  if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(faces)
 const road=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
 parent.add(road);return road
}
