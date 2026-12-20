import * as T from 'three'
import {point} from './route.js'

// Each quad joins consecutive cross sections. Keep the original triangles
// and global UVs, duplicating only the shared row at a tile boundary.
export function roadTiles(parent){
 const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const tiles=new Map()
 function add(width,positions,faces,attributes,surface){
  const finish=typeof surface==='function'?surface:null
  const mapped=!!finish||surface?.isTexture
  const tint=surface!=null&&!mapped?new T.Color(surface):null
  const material=mapped?new T.MeshBasicMaterial({map:finish?null:surface,side:T.DoubleSide}):solid
  finish?.(material)
  for(let start=0;start<faces.length;){
   const row=Math.floor(faces[start]/width)
   const tile=Math.floor(row/192)
   const limit=(tile+1)*192*width
   let end=start+6
   while(end<faces.length&&faces[end]<limit)end+=6
   const key=material.id+'/'+tile
   if(!tiles.has(key))tiles.set(key,{material,finish,mapped,vertices:[],data:[],indices:[]})
   const {vertices,data,indices}=tiles.get(key)
   const first=row*width,last=(Math.floor(faces[end-1]/width)+1)*width
   const offset=vertices.length/3-first
   for(let i=first;i<last;i++){
    vertices.push(positions[3*i],positions[3*i+1],positions[3*i+2])
    if(mapped)data.push(attributes[2*i],attributes[2*i+1])
    else if(tint)data.push(tint.r,tint.g,tint.b)
    else data.push(attributes[3*i],attributes[3*i+1],attributes[3*i+2])
   }
   for(let i=start;i<end;i++)indices.push(faces[i]+offset)
   start=end
  }
 }
 function finish(){
  for(const {material,finish,mapped,vertices,data,indices} of tiles.values()){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute(mapped?'uv':'color',new T.Float32BufferAttribute(data,mapped?2:3))
   geo.setIndex(indices)
   geo.computeBoundingSphere()
   const tile=new T.Mesh(geo,material)
   if(mapped){
    tile.userData.roadFinish=finish
    geo.computeVertexNormals()
    tile.userData.asphalt=true
    tile.receiveShadow=true
   }
   parent.add(tile)
  }
  tiles.clear()
 }
 return {add,finish}
}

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
export function roadSkin(parent,start,end,left,right,y,color,finish){
 const verts=[],faces=[],uv=[],n=Math.ceil(end-start)
 for(let i=0;i<=n;i++){
  const d=start+(end-start)*i/n,{p,right:axis,up}=point(d)
  for(const x of [left,right]){
   const lateral=typeof x==='function'?x(d):x
   verts.push(...p.clone().addScaledVector(axis,lateral).addScaledVector(up,y).toArray())
   if(finish)uv.push(.5+lateral/24,d)
  }
  const j=i*2
  if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(faces)
 const mat=new T.MeshBasicMaterial({color:finish?0xffffff:color,side:T.DoubleSide})
 if(finish){
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  finish(mat)
 }
 const road=new T.Mesh(geo,mat)
 parent.add(road);return road
}
