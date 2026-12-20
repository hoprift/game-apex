import {themesById} from './expansion-colors.js'
import {trainD} from './specials.js'
import {reserved} from './districts/index.js'
import {hillside} from './sole-map.js'
import {rioGround,rioTint,rioGrove} from './rio-terrain.js'
import {riverBed} from './rio-river.js'
import {coastGround,coastTint} from './coast-terrain.js'
import {safariHeight,safariTint,waterLevel} from './safari-terrain.js'
import {cairoHeight,cairoTint,cairoPaving,waterLevel as nileLevel} from './cairo-terrain.js'
import * as T from 'three'
import {staticBatch} from './scenery-lod.js'
import {widening,islandWidth,crossingBank,deckOffset,gap,interior,inSector,waterfront,stations,course,length,point,biome,extraWidth} from './route.js'

const {smoothstep,lerp}=T.MathUtils
const step=5,nx=321,nz=281,x0=-320,z0=-700
const at=(x,z)=>Math.round((z-z0)/step)*nx+Math.round((x-x0)/step)
const X=i=>x0+(i%nx)*step,Z=i=>z0+Math.floor(i/nx)*step

// Rasterize road clearance into the landscape.
export function terrainField(){
 const size=nx*nz,dist=new Float32Array(size).fill(1e6)
 const datum=new Float32Array(size),sea=new Float32Array(size)
 const zone=new Uint8Array(size).fill(course.zone)
 const deck=new Float32Array(size).fill(Infinity)
 for(let d=0;d<length;d+=4){
  const {p,right,up}=point(d)
  const y=p.y-Math.abs(right.y)*14,abyss=gap(d),offset=deckOffset(d),city=course.zone===5&&crossingBank(d)
  const extra=extraWidth(d),b=biome(d),shore=waterfront(d)
  const clearance=interior(d)?35:21+islandWidth(d)+widening(d)
  const pier=course.zone===8&&inSector(d)
  const center=at(p.x,p.z)
  for(let dz=-46;dz<=46;dz++)for(let dx=-46;dx<=46;dx++){
   const i=center+dz*nx+dx
   const x=X(i)-p.x,z=Z(i)-p.z
   const inside=x*right.x+z*right.z>0
   const r=Math.sqrt(x*x+z*z)-(inside?extra:0)
   // Project the nearest section onto its road plane. Taking the minimum
   // over the entire 21 m radius cuts a trench on the long Rio climbs.
   if(course.id==='rio'||course.id==='savanna'||course.id==='cairo'){
    if(r>=dist[i])continue
    dist[i]=r
    datum[i]=p.y-(x*up.x+z*up.z)/up.y
    const setback=course.id==='cairo'&&X(i)>520 ? .43 : .7
    deck[i]=r<clearance?datum[i]-setback:Infinity
    continue
   }
   if(pier&&r<60)deck[i]=Math.min(deck[i],-6)
   if(offset&&r<20+Math.abs(offset)&&inside===(offset>0))deck[i]=Math.min(deck[i],y-.6)
   if(city&&r<73)deck[i]=Math.min(deck[i],-4)
   if(abyss&&r<26)deck[i]=Math.min(deck[i],y-26)
   if(r<clearance)deck[i]=Math.min(deck[i],y-.6)
   if(r>=dist[i])continue
   dist[i]=r;datum[i]=y;zone[i]=b
   sea[i]=b===12||b===16?!inside:pier||inside&&shore?1:0
  }
 }
 // Cut the sandstone back along the freight track, including its approaches.
 if(course.zone===2){
  const {p,right}=point(trainD)
  for(let i=0;i<size;i++){
   const x=X(i)-p.x,z=Z(i)-p.z
   if(Math.abs(x*right.x+z*right.z)<91&&Math.abs(x*right.z-z*right.x)<9)
    deck[i]=Math.min(deck[i],p.y-.65)
  }
 }
 const heights=new Float32Array(size)
 for(let i=0;i<size;i++){
  const x=X(i),z=Z(i),r=dist[i],b=zone[i]
  if(course.id==='leipzig'){heights[i]=-.6;continue}
  if(course.id==='cairo'){
   heights[i]=cairoHeight(x,z,r,datum[i])
   sea[i]=heights[i]<nileLevel
   continue
  }
  if(course.id==='savanna'){
   heights[i]=safariHeight(x,z,r,datum[i])
   sea[i]=heights[i]<waterLevel
   continue
  }
  if(course.id==='rio'){
   heights[i]=lerp(datum[i]-.85,rioGround(x,z,r),smoothstep(r,13,x<0?19:31))
   sea[i]=heights[i]<-3
   continue
  }
  const ridges=Math.sin(x*.025+Math.sin(z*.023))*Math.cos(z*.034)+.42*Math.sin(x*.075+z*.051)+.17*Math.cos(z*.128-x*.1)
  const broad=Math.sin(x*.014-z*.009)+Math.cos(z*.013+x*.008)
  const rise=smoothstep(r,19,116)
  let relief=12+15*ridges+10*broad
  if(b===1)relief=35+33*ridges+17*broad
  if(b===2)relief=8+Math.floor((ridges+broad*.53)*4)*4
  if(b===8)relief=35+25*ridges+14*broad
  if(b===10){
   // Offset crater rows and vary the radius of each raised rim.
   const row=Math.round(z/125),u=x+row*57,col=Math.round(u/125)
   const radius=40+12*Math.sin(13*row+7*col)
   const t=Math.hypot(u-col*125,z-row*125)/radius
   const bowl=-15*(1-smoothstep(t,.25,.95)),rim=9*Math.exp(-42*(t-1)**2)
   relief=6+10*ridges+6*broad
   relief+=(bowl+rim)
  }
  if(b===7)relief=26+30*ridges+14*broad
  if(b===13||b===17)relief=1+ridges
  if(b===15)relief=6*ridges+3*broad
  if(b===4||b===5)relief=.4+2*ridges
  if(sea[i])relief=-13+(b===4||b===5||b>=7?0:10*ridges+6*broad)
  if(b===3){
   heights[i]=hillside(x)-.85+rise*(x<265?0:relief)
   continue
  }
  const base=datum[i]-.33
  if(sea[i]&&(b===12||b===16)){heights[i]=lerp(base,-12,smoothstep(r,22,44+Math.max(0,base)*.65));continue}
  heights[i]=sea[i]?lerp(base,-4,smoothstep(r,10,19))+rise*relief:
   base+rise*relief+smoothstep(r,16,40)*ridges*2
 }
 // Soften the borders between neighbouring valleys, keeping the road clear.
 for(let pass=0;pass<4;pass++){
  const prev=heights.slice()
  for(let i=nx;i<size-nx;i++){
   heights[i]=Math.min(deck[i],prev[i]*.4+.15*(prev[i-1]+prev[i+1]+prev[i-nx]+prev[i+nx]))
  }
 }
 if(course.id==='rio')for(let i=0;i<size;i++)heights[i]=riverBed(X(i),Z(i),heights[i],dist[i])
 if(course.id==='mesa'){
  // Two stepped canyon rims. Leave the rasterized road, bridge and railway cuts intact.
  for(let i=0;i<size;i++){
   const x=X(i),z=Z(i),r=dist[i]
   if(r<27||r>200)continue
   const west=(1-smoothstep(z,-341,-260))*(1-smoothstep(x,102,182))
   const east=smoothstep(x,210,316)*(1-smoothstep(x,505,598))*
    smoothstep(z,-331,-264)*(1-smoothstep(z,-85,-19))
   const strength=Math.max(west,east)*(1-smoothstep(r,123,200))
   if(!strength)continue
   const ledge=r+6*Math.sin(x*.071+z*.04)+4*Math.cos(z*.135)
   const rim=22*smoothstep(ledge,32,41)+36*smoothstep(ledge,56,66)+
    (29+13*Math.sin(x*.05-z*.023))*smoothstep(ledge,79,91)
   heights[i]=Math.min(deck[i],heights[i]+strength*rim*smoothstep(r,27,40))
  }
 }
 if(course.id==='coast2'){
  const ground=coastGround()
  for(let i=0;i<size;i++)heights[i]=Math.min(deck[i],ground(X(i),Z(i),dist[i],datum[i],heights[i]))
 }
 function heightAt(x,z){
  const u=(x-x0)/step,v=(z-z0)/step
  const i=Math.floor(u)+Math.floor(v)*nx,a=u%1,b=v%1
  // Match the diagonal used to triangulate each cell.
  return (1-Math.max(a,b))*heights[i]+Math.min(a,b)*heights[i+nx+1]+Math.abs(a-b)*heights[i+(a>b?1:nx)]
 }
 return {dist,heights,zone,sea,heightAt}
}

export function landscape(scene,placeModel){
 const field=terrainField(),{heights,dist,zone,sea}=field
 const palette=[0x65b94c,0xe3f3ff,0xd18a52,0x459443,0x494964,0xf5c487,0x67935c,0x422d3a,0x3eaf52,0xe7ac4e,0x989baa]
 const colors=new Float32Array(heights.length*3)
 const color=new T.Color()
 let seed=12713
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<heights.length;i++){
  const y=heights[i],b=zone[i]
  const slope=Math.abs(y-heights[i+1]||0)+Math.abs(y-heights[i+nx]||0)
  let tint=course.id==='rio'?rioTint(X(i),Z(i),y,slope):palette[b]??themesById[course.id].ground
  if(b===8&&(sea[i]||dist[i]<19))tint=0xffdf99
  if(b===8&&slope>6)tint=0x336353
  if(b===10&&slope>3)tint=0x65677a
  if(b===9)tint=safariTint(X(i),Z(i),y,slope)
  if(course.id==='cairo')tint=cairoTint(X(i),Z(i),y,slope)
  if(dist[i]>25){
   if(b===1&&slope>5&&y<66)tint=0x7890a1
   if(b===3&&slope>5)tint=0x7c8971
   if(b===2&&slope>3)tint=[0x963922,0xb64c2e,0xd66a35,0xf19351,0xb7472f][Math.floor(Math.abs(y)/7)%5]
   if(b===3&&y>35)tint=0x337760
  }
  if(course.id==='coast2')tint=coastTint(X(i),Z(i),y,dist[i],slope)
  color.setHex(tint).multiplyScalar(.79+.16*random()+.12*Math.sin(X(i)*.07+Z(i)*.038))
  color.toArray(colors,3*i)
 }
 const ground=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 ground.userData.surface='land'
 if(course.id==='cairo')scene.userData.seaLevel=nileLevel
 if(course.id==='savanna')scene.userData.seaLevel=waterLevel
 if(course.id==='cairo')cairoPaving(ground)
 for(let z=0;z<nz-1;z+=40)for(let x=0;x<nx-1;x+=40){
  const pos=[],rgb=[],idx=[]
  for(let j=0;j<=40;j++)for(let k=0;k<=40;k++){
   const i=(z+j)*nx+x+k,v=j*41+k
   pos.push(X(i),heights[i],Z(i))
   rgb.push(colors[3*i],colors[3*i+1],colors[3*i+2])
   if(k&&j)idx.push(v-42,v-1,v,v-42,v,v-41)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  scene.add(new T.Mesh(geo,ground))
 }
 // Continue the perimeter beyond the aerial camera footprint. The two
 // island maps instead meet an open sea outside the coastal shelf.
 if([9,13,14,15,17,18].includes(course.zone)||course.id==='rio'||course.id==='cairo'){
  const verts=[],rgb=[],idx=[]
  const edge=(start,count,stride,dx,dz)=>{
   for(let j=0;j<count;j++){
    const i=start+j*stride,k=verts.length/3
    for(let r=0;r<=6;r++){
     const rio=course.id==='rio'
     const radial=rio||course.id==='savanna'||course.id==='cairo'
     const x=X(i)+r*(radial?(X(i)-480)*.1:dx),z=Z(i)+r*(radial?Z(i)*.1:dz)
     const y=r===0?heights[i]:course.id==='cairo'?cairoHeight(x,z,500,0):rio?rioGround(x,z,500):course.id==='savanna'?safariHeight(x,z,500,0):course.zone===15?-24+14*Math.sin(x*.021+z*.014):
      6+Math.min(r,3)*(16+9*Math.sin(x*.026+z*.024)+6*Math.cos(z*.051-x*.022))
     verts.push(x,y,z);rgb.push(colors[3*i],colors[3*i+1],colors[3*i+2])
     if(j&&r){const v=k+r;idx.push(v-8,v-1,v,v-8,v,v-7)}
    }
   }
  }
  edge(0,nx,1,0,-70);edge(nx*(nz-1),nx,1,0,70)
  edge(0,nz,nx,-70,0);edge(nx-1,nz,nx,70,0)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const distant=ground.clone();distant.side=T.DoubleSide
  scene.add(new T.Mesh(geo,distant))
 }
 // Per-sector instances share geometry and material but retain individual colours.
 const crossings=(course.rails||[]).map(d=>point(stations(d)))
 function onRail(x,z){
  return crossings.some(({p,right})=>{
   const dx=x-p.x,dz=z-p.z
   return Math.abs(dx*right.z-dz*right.x)<16&&Math.abs(dx*right.x+dz*right.z)<183
  })
 }
 const batches=new Map(),unit=new T.BoxGeometry(),pine=new T.ConeGeometry(.5,1,6)
 const foliage=new T.IcosahedronGeometry(.5)
 const pillar=new T.CylinderGeometry(.37,.5,1,7)
 const trunk=new T.CylinderGeometry(.28,.5,1,5,1,true)
 const material=new T.MeshLambertMaterial({flatShading:true})
 const transform=new T.Object3D()
 function add(geo,tint,x,y,z,w,h,d,angle=0){
  const key=geo.id+':'+Math.floor(x/175)+':'+Math.floor(z/175)
  if(!batches.has(key))batches.set(key,{geo,items:[]})
  transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.y=angle
  transform.updateMatrix()
  batches.get(key).items.push([transform.matrix.clone(),tint])
 }
 for(let i=0;i<heights.length;i++){
  const r=dist[i],y=heights[i],x=X(i),z=Z(i),b=zone[i]
  if(course.id==='rio'){
   rioGrove(add,foliage,random,x,z,y,r,Math.abs(y-heights[i+1])+Math.abs(y-heights[i+nx]))
   continue
  }
  if(b>=12||reserved(x,z))continue
  if(b===10){
   if(r>14&&r<210&&random()<.12){
    const h=.5+random()**3*Math.min(9,r*.15)
    add(foliage,random()<.5?0x616475:0x858794,x,y,z,h*1.6,h,h*1.3,h)
   }
   continue
  }
  if(b===3&&(x<280||r<52))continue
  if(r<30||r>220||onRail(x,z)||y< -1.65||sea[i]&&(r<60||course.id==='coast2'))continue
  // Avoid planting on cliffs where the uphill side would swallow the crown.
  const steep=Math.max(...[-1,1,-nx,nx].map(k=>Math.abs(heights[i+k]-y)))>4.2
  if(b===8||b===9){
   if(b===8){
    if(random()>.17||steep)continue
    const h=4+random()*11
    const leaves=random()<.5?0x127951:0x249843
    if(placeModel?.('Breakers Hillside Broadleaf',x,y-h*.21,z,-h,h*.106,h*.125,h*.106))continue
    add(trunk,0x56352a,x,y+h*.21,z,h*.11,h*.86,h*.11)
    add(foliage,leaves,x,y+h*.56,z,h*1.05,h*.85,h*.91,-h)
    add(foliage,0x69bd38,x+h*.18,y+h*.81,z,h*.77,h*.55,h*.71,h)
   }else if(random()<.024){
    const h=4+random()*7
    add(trunk,0x67351f,x,y+h*.42,z,.68,h*1.25,.78)
    add(foliage,0x51682b,x,y+h,z,h*1.94,h*.38,h*1.82,h)
    add(foliage,0x839335,x+h*.24,y+h*1.12,z,h*1.31,h*.29,h*1.25,h)
   }else if(random()<.19&&!placeModel?.('Savanna Ochre Scrub',x,y-.45,z,x))add(foliage,0xc98d2f,x,y+.14,z,2.1,1.25,1.5,x)
   continue
  }
  if(b===5){
   if(x%25||z%25||random()<.34||r<59)continue
   const h=14+random()**2*81
   const tint=random()<.5?0x487993:0x89b2bb
   add(unit,tint,x,y+h/2-3,z,16,h+6,15)
   for(let j=3;j<h;j+=4)add(unit,0xffe6bc,x,y+j,z,16.3,.41,15.2)
   add(unit,0xffd497,x,y+h+1,z,10,3,10)
   continue
  }
  if(b===7){
   if(random()<.044){
    const h=8+random()*26
    if(placeModel?.('Caldera Ember Monolith',x,y-h*.18,z,0,.84,h/20.86,1))continue
    add(pillar,0x30293b,x,y+h*.32,z,9,h,11)
    add(pillar,0xff5926,x,y+h*.78,z,9.5,.7,11.6)
   }
   continue
  }
  if(b===4){
   if(x%25||z%25||random()<.33)continue
   const h=10+random()**2*65
   if(placeModel?.('Midnight Harbour Highrise',x,y-6,z,0,1,(h+8)/60.76,1)){
    for(let j=6;j<h;j+=5)random()
    continue
   }
   add(unit,0x252641,x,y+h/2-3,z,18,h+6,17)
   for(let j=6;j<h;j+=5){
    const glow=random()<.55?0x78b7fd:0xffb35d
    add(unit,glow,x,y+j,z,18.05,.72,17.05)
   }
   add(unit,0x242638,x,y+h+1,z,9,3,7)
   continue
  }
  if(b===2){
   if(random()>.027||r<43)continue
   const w=10+random()*19,h=5+random()**2*37
   if(placeModel?.('Red Mesa Table Butte',x,y-7.5,z,.3,w/25.61,(h+3)/18.88,w/26))continue
   for(let j=0;j<3;j++)add(pillar,[0x9b4835,0xc45d38,0xe48d50][j],x,y-6+h*(j+.5)/3,z,w*(1-.15*j),h/3+3,w*(1-.18*j),.3)
   continue
  }
  const grove=Math.cos(x*.054)+Math.sin(z*.052+x*.027)
  if(random()>(grove>.05?.24:.027)||steep)continue
  const h=5+random()*8
  add(trunk,0x59352e,x,y+h*.22,z,h*.09,h*.82,h*.09,h)
  if(b===1){
   add(pine,0x15536a,x,y+h*.53,z,h*.59,h*.69,h*.59,h)
   add(pine,0x548ba2,x,y+h*.69,z,h*.49,h*.57,h*.49,h+.4)
   add(pine,0xe5f6ff,x,y+h*.82,z,h*.42,h*.51,h*.42,h)
  }else{
   const pink=b===6&&random()<.78
   const tint=pink?0xeb80a7:random()<.5?0x107854:0x287b4f
   add(foliage,tint,x,y+h*.61,z,h*.87,h*.68,h*.78,h)
   add(foliage,pink?0xffbfd2:0x65b73c,x+h*.14*Math.cos(h),y+h*.82,z+h*.14*Math.sin(h),h*.68,h*.55,h*.64,-h)
  }
 }
 for(const {geo,items} of batches.values()){
  scene.add(staticBatch(geo,material,items))
 }
 return field.heightAt
}
