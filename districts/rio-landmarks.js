import * as T from 'three'

// Join faceted profiles with baked vertex colours. Every silhouette is one draw.
function sculpture(name){
 const vertices=[],colors=[]
 function face(tint,a,b,c,d){
  const rgb=new T.Color(tint)
  for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
   vertices.push(...p);colors.push(rgb.r,rgb.g,rgb.b)
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=name
  return mesh
 }
 return {face,finish}
}

export function cristo(){
 const {face,finish}=sculpture('Cristo Redentor')
 const stone=0xe7ede0,robe=0xd6e2d9,shade=0xb2c9c4,shadow=0x83a6a6
 function loft(color,rings,arm=0,pleat=0){
  let last
  for(const [axis,w,h,offset=0] of rings){
   const ring=[]
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,r=1+(j%2?pleat:0)
    const u=w*r*Math.sin(a),v=h*r*Math.cos(a)
    ring.push(arm?[axis*arm,offset+u,v]:[u,axis,offset+v])
   }
   if(last)for(let j=0;j<24;j++){
    const k=(j+1)%24
    face(color,last[j],last[k],ring[k],ring[j])
   }
   last=ring
  }
 }
 loft(0x466062,[[-1,8,7],[.6,8,7],[.6,5.9,5],[5,4.9,4],[5.3,5.4,4.6],[5.8,5.4,4.6],[5.8,0,0]])
 loft(robe,[[5.7,5.1,3.8],[8,4.7,3.5],[21,3.1,2.4],[25,3.3,2.3],[27.2,3.8,2],[28.6,3,1.9],[29.8,1.4,1.5],[30.4,0,0]],0,.085)
 for(const s of [-1,1]){
  loft(stone,[[1.5,2.8,1.85,26],[4,3.2,1.92,25.5],[7,2.25,1.48,26.2],[11,1.52,1.22,26.85],[14.5,1.17,1.15,27.28],[14.6,0,0,27.28]],s,.04)
  loft(robe,[[14,.65,.76,27.5],[15.4,.45,.52,27.5],[16,.71,.39,27.42],[17.4,.36,.25,27.43],[17.65,0,0,27.6]],s)
  face(shade,[s*2.7,28,1.43],[s*1.6,25,2.42],[s*2.6,6,3.5],[s*4.4,6,2.12])
  face(stone,[s*2.7,28,1.43],[s*1.6,25,2.42],[0,24,2.74],[0,25,2.57])
 }
 loft(shade,[[28,1.95,1.52,-.4],[32.6,1.94,1.52,-.24],[34.3,1.63,1.51,.1],[35,1,1],[35.2,0,0]])
 loft(stone,[[29.7,0,0,1.5],[30.6,1.05,1,1],[32.8,1.46,1.46,.65],[34.25,1.3,1.2,.36],[34.9,0,0]])
 loft(shade,[[29.6,0,0,1.9],[30.4,.78,.55,1.55],[31.15,.98,.46,1.51],[30.84,0,0,2.17]])
 for(const s of [-1,1]){
  face(shadow,[s*.18,32.33,2.16],[s*1.18,32.57,1.59],[s*.38,32.04,2.1])
  face(stone,[0,32.76,2.15],[s*.33,31.72,2.02],[0,31.56,2.46])
  face(robe,[s*1.85,29,.9],[s*1.27,33.7,1.44],[s*1.91,32.8,.2])
 }
 return finish()
}

// Open annular canopy leaves the turf visible from the mountain return.
export function stadium(){
 const {face,finish}=sculpture('Estádio do Rio')
 const white=0xfff8dd,steel=0x7897a4,navy=0x194462,mint=0x51c4aa
 for(let i=0;i<80;i++){
  const a=i*Math.PI/40,b=(i+1)*Math.PI/40
  const p=(angle,r,y)=>[Math.sin(angle)*r,y,Math.cos(angle)*(r-14)]
  function band(tint,r,y,R,Y){
   face(tint,p(a,r,y),p(b,r,y),p(b,R,Y),p(a,R,Y))
  }
  band(i%2?navy:0x255476,84,-1,88,22)
  for(const y of [6,14,22])band(white,89,y,89,y+1.6)
  band(0x43a891,89,16,89,19)
  band(0xffc900,89,19,89,20)
  band(steel,88,22,93,26)
  band(i%2?white:0xe1eae4,97,26,63,29)
  band(white,97,26,97,25)
  band(steel,63,29,63,27.5)
  band(0x448483,68,.1,68,1.3)
  for(let n=0;n<12;n++){
   const r=68+n*1.72,y=1.3+n*1.78
   band(i%5===0?white:[0x1580a3,mint,0xffd12c,0x3784ac][Math.floor(n/3)],r,y,r+1.74,y+1.8)
  }
  face(white,p(a,89,-1),p(a+.015,89,-1),p(a+.015,94,26.4),p(a,94,26.4))
  face(steel,p(a,94,26.4),p(a+.008,94,26.4),p(a+.008,63,29.3),p(a,63,29.3))
 }
 const rect=(color,x,z,w,l,y)=>face(color,[x-w/2,y,z-l/2],[x+w/2,y,z-l/2],[x+w/2,y,z+l/2],[x-w/2,y,z+l/2])
 rect(0x2d9974,0,0,113,80,.11)
 for(let i=0;i<10;i++)rect(i%2?0x59be55:0x49ae49,i*9.8-44.1,0,9.8,60,.14)
 for(const s of [-1,1]){
  rect(white,49*s,0,.4,60,.2);rect(white,0,30*s,98,.4,.2)
  rect(white,34*s,0,.4,36,.2)
  for(const t of [-1,1]){
   rect(white,41.5*s,18*t,15,.4,.2)
   face(white,[49*s,.2,t*4],[49*s,2.7,t*4],[49*s,2.7,t*3.7],[49*s,.2,t*3.7])
  }
  face(white,[49*s,2.7,4],[49*s,2.7,-4],[49*s,2.4,-4],[49*s,2.4,4])
 }
 rect(white,0,0,.4,60,.2)
 for(let i=0;i<32;i++){
  const p=(j,r)=>[r*Math.sin(j*Math.PI/16),.2,r*Math.cos(j*Math.PI/16)]
  face(white,p(i,9),p(i+1,9),p(i+1,8.6),p(i,8.6))
 }
 return finish()
}
