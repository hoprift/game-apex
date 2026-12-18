import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three'

// Six metres per repeat. Dimensions below divide the repeat into whole courses
// of masonry, boards or metal panels. All colours are diffuse sRGB albedos.
const surfaces={
 coast2:['paving','#5c4970','#362945','#8b668a',6,10],
 alpine:['snow','#c4e0f3','#6c93bb','#f9fdff'],
 mesa:['sand','#c96743','#762c2f','#ffb467'],
 port:['steel','#394769','#1c233a','#91a3bd',4,6],
 dubai:['paving','#cc927b','#a0675b','#ffd2a2',5,6],
 sakura:['timber','#915859','#533440','#e3947b',3,20],
 lava:['basalt','#45303f','#251c30','#ff6427',7,8],
 hawaii:['sand','#edc68d','#bb7943','#fff4c9'],
 savanna:['earth','#bd823b','#75502f','#ffcf68'],
 moon:['dust','#727893','#383956','#c2cadd'],
 sole:['paving','#c88765','#935d52','#ffc286',10,16],
 santorini:['stone','#a99d95','#f8edda','#eee5d9',8,9],
 vegas:['paving','#443552','#261934','#ba7190',7,7],
 jungle:['stone','#687253','#334332','#c6bd7f',6,7],
 atlantis:['stone','#317982','#195065','#72ebd1',6,6],
 pirate:['timber','#aa7046','#604334','#eeba73',2,16],
 factory:['steel','#727987','#383e51','#e7c288',5,4],
 medieval:['stone','#917767','#52424a','#dfb494',12,16],
 leipzig:['paving','#898c9b','#575a6a','#c8c8cf',12,20],
 rio:['mosaic','#dfc9ab','#60505c','#fff0b5',36,36],
 cairo:['paving','#d79d61','#9f6b49','#ffdfa0',5,8]
}

const size=768
export function groundTexture(id){
 const [kind,base,dark,light,nx,ny]=surfaces[id]
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')
 let seed=127
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function poly(color,alpha,...points){
  c.globalAlpha=alpha
  c.fillStyle=color
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.fill()
 }
 // Repaint any motif crossing a boundary in the neighbouring cell.
 function wrap(x,y,w,h,paint){
  for(const dx of x<0?[0,size]:x+w>size?[0,-size]:[0]){
   for(const dy of y<0?[0,size]:y+h>size?[0,-size]:[0]){
    c.save()
    c.translate(x+dx,y+dy)
    paint()
    c.restore()
   }
  }
 }
 c.fillStyle=base
 c.fillRect(0,0,size,size)
 if(!nx){
  // Offset facets have identical boundary points along opposite edges.
  const n=10,s=size/n
  const offsets=Array.from({length:n*n},()=>[random()-.5,random()-.5])
  function point(i,j){
   const [u,v]=offsets[(j%n)*n+i%n]
   return [(i+u*.72)*s,(j+v*.72)*s]
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
   const f=random()*.23,g=random()*.21
   wrap((i-.5)*s,(j-.5)*s,s*2,s*2,()=>{
    c.translate((.5-i)*s,(.5-j)*s)
    poly(dark,f,...a,...b,...d)
    poly(light,g,...b,...e,...d)
   })
  }
  const dust=kind==='dust'
  for(let i=0;i<(dust?44:115);i++){
   const w=dust?12+random()**3*78:24+random()*117
   const h=dust?w*.69:w*(.025+random()*.05)
   wrap(random()*size,random()*size,w,h,()=>{
    poly(dark,.23,0,h*.53,w*.21,0,w*.71,0,w,h*.4,w*.78,h,w*.17,h)
    poly(light,.49,0,h*.53,w*.17,h*.83,w*.73,h*.8,w,h*.4,w*.78,h,w*.17,h)
   })
  }
 }else if(['stone','basalt'].includes(kind)){
  // Shared, staggered corners make continuous joints on irregular stone.
  const w=size/nx,h=size/ny
  const corners=Array.from({length:nx*ny},()=>[random()-.5,random()-.5])
  function corner(i,j){
   const [u,v]=corners[(j%ny)*nx+i%nx]
   return [(i+u*.55)*w,(j+v*.43)*h]
  }
  c.fillStyle=dark;c.fillRect(0,0,size,size)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const points=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)]
   const cut=kind==='basalt'?.21:.07+random()*.08
   const outline=points.flatMap(([x,y],k)=>[3,1].flatMap(step=>{
    const [a,b]=points[(k+step)%4]
    return [x+cut*(a-x),y+cut*(b-y)]
   }))
   const tint=random(),inset=id==='santorini'?.93:.96
   wrap((i-.5)*w,(j-.5)*h,w*2,h*2,()=>{
    c.translate(w,h);c.scale(inset,inset);c.translate(-(i+.5)*w,-(j+.5)*h)
    poly(base,1,...outline)
    poly(tint<.5?dark:light,Math.abs(tint-.5)*.34,...outline)
    c.translate(0,h*.035)
    poly(base,.42,...outline)
    poly(kind==='basalt'?light:'#ffffff',kind==='basalt'?.62:.18,
     ...outline.slice(0,8),outline[6]-w*.04,outline[7]+h*.035,outline[2],outline[3]+h*.065)
   })
  }
 }else{
  const w=size/nx,h=size/ny
  const metal=kind==='steel',wood=kind==='timber',mosaic=kind==='mosaic'
  const joint=mosaic?.54:wood?1.8:metal?2.1:1.28
  c.fillStyle=mosaic?'#927f74':dark;c.fillRect(0,0,size,size)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const offset=metal||mosaic||id==='vegas'||id==='dubai'?0:(j%2)*.5
   const x=(i-offset)*w,y=j*h
   const fill=mosaic&&Math.sin((j+3*Math.sin(i*Math.PI/9))*Math.PI/9)>0?dark:base
   const shade=random(),cut=metal?6:mosaic?1:2
   wrap(x,y,w,h,()=>{
    c.globalAlpha=1
    c.fillStyle=fill
    c.beginPath();c.roundRect(joint,joint,w-2*joint,h-2*joint,cut);c.fill()
    c.fillStyle=shade<.5?'#16122c':light
    c.globalAlpha=Math.abs(shade-.5)*(wood?.37:.25);c.fill()
    c.globalAlpha=mosaic?.21:.44;c.fillStyle=light
    c.fillRect(joint+cut,joint,w-2*(joint+cut),mosaic?1:2)
    c.fillRect(joint,joint+cut,1,h-2*(joint+cut))
    if(metal){
     c.globalAlpha=.72;c.fillStyle=dark
     for(const a of [9,w-9])for(const b of [9,h-9])c.fillRect(a-2,b-2,4,4)
     if(id==='factory'){
      c.globalAlpha=.19
      for(let v=20;v<h-12;v+=13)for(let u=14;u<w-12;u+=17){
       const dy=(v-20)%26?4:-4
       poly(dark,.23,u,v,u+8,v+dy,u+8,v+dy+2,u,v+2)
      }
     }
    }
    if(wood)for(let k=0;k<8;k++){
     const a=7+k*13,b=4+((k*13+shade*11)%(h-8))
     poly(dark,.33,a,b,a+w*.25,b-1,a+w*.49,b,a+w*.22,b+1.4)
    }
    if(id==='vegas'){
     poly(light,.17,3,h/2,w/2,3,w-3,h/2,w/2,h-3)
     poly(fill,.88,6,h/2,w/2,6,w-6,h/2,w/2,h-6)
    }
   })
  }
 }
 // Small colour breaks keep the larger surfaces readable at grazing angles.
 for(let i=0;i<3000;i++){
  c.fillStyle=i%2?light:dark
  c.globalAlpha=.07+random()*.19
  c.fillRect(random()*size,random()*size,1+random()*4,1+random()*1.7)
 }
 const map=new CanvasTexture(canvas)
 map.name='Lobby ground '+id
 map.colorSpace=SRGBColorSpace
 map.wrapS=map.wrapT=RepeatWrapping
 map.anisotropy=8
 return map
}
