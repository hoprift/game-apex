import * as formaMotion from './forma-motion/sole.js'
import {soleScenery,soleActor} from './sole-forma.js'
import * as T from 'three'
import {staticBatch} from './scenery-lod.js'
import {box} from './car.js'
import {islands,islandWidth} from './sole-map.js'
import {streetLife} from './sole-streets.js'
import {point,length,layout,halfWidth,narrowing,roadPoint} from './route.js'

const cream=0xffe6af,brick=0xc25132,teal=0x186362,wood=0x753f30,ink=0x21394a,gold=0xffb52b

export function buildSole(scene,heightAt){
 // City blocks and agricultural plots use world coordinates. Reserve the full
 // swept footprint of both roads before subdividing plots into buildings.
 const {place,finish}=soleScenery(scene)
 const lanes=[]
 for(let d=0;d<length;d+=4){
  lanes.push(point(d).p)
  const width=islandWidth(d)
  if(width)for(const s of [-1,1])lanes.push(point(d,s*width).p)
 }
 for(let t=0;t<layout.span;t+=4)lanes.push(roadPoint(layout.fork+t,-5).p)
 const clear=(x,z,r)=>!lanes.some(p=>(p.x-x)**2+(p.z-z)**2<(r+11)**2)
 const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(.5),spire=new T.ConeGeometry(.5,1,8)
 const pane=new T.PlaneGeometry()
 const batches=new Map(),obj=new T.Object3D()
 function put(color,x,y,z,w,h,l,angle=0,tilt=0,geo=cube){
  obj.position.set(x,y,z);obj.scale.set(w,h,l)
  obj.rotation.set(0,angle,tilt,'YXZ');obj.updateMatrix()
  const tile=geo===pane||geo===cube?96:160
  const key=[geo.id,Math.floor(x/tile),Math.floor(z/tile)].join('/')
  if(!batches.has(key))batches.set(key,{geo,items:[]})
  batches.get(key).items.push([obj.matrix.clone(),new T.Color(color)])
 }
 // Flat facade details face the street. Back faces are culled by the GPU.
 function windowPane(color,x,y,z,w,h,side,alongX){
  put(color,x,y,z,w,h,1,alongX?side*Math.PI/2:side<0?Math.PI:0,0,pane)
 }
 function cypress(x,y,z,h){
  if(place('Sole Farm Cypress',x,y-.35,z,0,1,h/10,1))return
  put(wood,x,y+1,z,.46,4,.46)
  put(0x145849,x,y+h*.57,z,2.7,h,2.7,0,0,leaf)
  put(0x328354,x,y+h*.83,z,2,h*.67,2,0,0,spire)
 }
 function villa(x,y,z,i){
  const floors=2+i%4,h=4*floors,paint=[0xf59a64,0xffd184,0xf48262,0xffe3af,0xeab57b][i%5]
  // The authored front faces +Z. Keep both start-grid facades facing inward.
  if(place('Sole Terracotta Villa',x,y,z,x<0?Math.PI/2:-Math.PI/2,1,(h+3.5)/11.64,1,
   new T.Color(paint).lerp(new T.Color(0xffffff),.58))){
   if(y>0)put(paint,x,y-2,z,16,4,16)
   return
  }
  put(paint,x,y+h/2-2,z,16,h+4,16)
  put(cream,x,y+h,z,17,.6,17)
  for(const s of [-1,1])put(brick,x+4.25*s,y+h+1.4,z,9,.55,17.4,0,-s*.28)
  put(wood,x+5,y+h+2,z-4,1.3,3,1.3)
  for(let f=0;f<floors;f++){
   const a=y+2+4*f
   for(const s of [-1,1]){
    for(const k of [-5,0,5]){
     windowPane(teal,x+8.12*s,a,z+k,3,2.6,s,true)
     windowPane(ink,x+8.24*s,a,z+k,1.5,2.3,s,true)
     windowPane(ink,x+k,a,z+8.12*s,1.85,2.5,s,false)
    }
    if(f===0){
     for(let j=-5;j<=5;j++)put(j%2?cream:i%2?teal:brick,x+s*9.2,y+3.45,z+j,3,.18,1,0,-s*.26)
    }else{
     put(cream,x+8.6*s,a-1.4,z,1.6,.24,13)
     put(wood,x+9.3*s,a-.64,z,.12,.17,13)
     for(const k of [-6,-3,0,3,6])put(wood,x+9.3*s,a-1,z+k,.14,.8,.14)
    }
   }
  }
 }
 // Paved old town with cross streets, a market square and a bell tower.
 put(0xd2a27b,35,-.65,0,440,1,860)
 for(let z=-375;z<=375;z+=75)put(0xa18573,35,-.1,z,440,.04,13)
 for(let x=-144;x<=236;x+=76)put(0xa18573,x,-.1,0,14,.05,860)
 let index=0
 const buildings=[]
 for(let x=-123;x<=225;x+=19)for(let z=-390;z<=390;z+=19){
  if(Math.abs(x-8-Math.round((x-8)/76)*76)<13||Math.abs(z-Math.round(z/75)*75)<14)continue
  if(x>-42&&x<50&&z>-213&&z<4||!clear(x,z,13))continue
  buildings.push([x,z])
  if(++index%6===0)cypress(x,0,z,12)
  else villa(x,0,z,index)
 }
 for(const x of [-23,24])for(const z of [-14,-33,-52,-71])villa(x,0,z,++index)
 // Complete the frontage along the west cross street before the flower market.
 for(const [i,x] of [-47,-68,-89,-110,-131].entries()){
  if(!clear(x,239,13))continue
  villa(x,0,239,9+i)
  buildings.push([x,239])
  cypress(x+8,0,230,8+i%3)
 }
 // Stagger the outer blocks so sight lines down the grid end at a facade.
 // Distant houses share the town palette but omit individual balcony rails.
 function outskirts(x,z,i,row){
  if(!clear(x,z,16))return
  const h=11+row*4+(i*7+row*5)%13
  const paint=[0xffd692,0xd97550,0xffe6ba,0xf5a971,0xee8860][(i+row*3)%5]
  if(!place('Sole Outskirts Apartments',x,0,z,0,1,(h+4)/20.33,1,new T.Color(paint).lerp(new T.Color(0xffffff),.55))){
   put(paint,x,h/2-1,z,19,h+2,18)
   put(cream,x,h,z,19.5,.5,18.5)
   for(const s of [-1,1]){
    put(brick,x+5*s,h+1.6,z,10.6,.65,19,0,-s*.29)
    for(let y=2;y<h-1;y+=4)for(const k of [-6,-2,2,6]){
     windowPane(teal,x+9.6*s,y,z+k,1.96,2.38,s,true)
     windowPane(ink,x+k,y,z+s*9.1,1.96,2.38,s,false)
    }
   }
   put(wood,x-5,h+2,z+5,1.5,4,1.5)
  }
  if(i%3===0)cypress(x+10,0,z+10,10+i%6)
 }
 for(let row=0;row<3;row++){
  for(let i=0;i<37;i++){
   const z=-396+i*22+(row%2)*11
   if(row===0&&Math.abs(z-75*Math.round(z/75))<15)continue
   outskirts(-165-row*25,z,i,row)
  }
  for(const s of [-1,1])for(let i=0;i<21;i++){
   const x=-210+i*22+(row%2)*11
   outskirts(x,s*(418+row*24),i,row)
  }
 }
 function tower(x,y,z){
  if(place('Sole Summit Campanile',x,y,z))return
  put(0xf4ad61,x,y+17,z,11,38,11)
  for(const h of [6,26,36,43])put(cream,x,y+h,z,12.5,1,12.5)
  for(const s of [-1,1])for(const a of [-1,1])put(cream,x+4.6*s,y+39,z+4.6*a,1.6,8,1.6)
  put(gold,x,y+39,z,5,5,5,0,0,leaf)
  put(teal,x,y+50,z,17,14,17,0,0,spire)
  put(gold,x,y+57,z,2,2,2,0,0,leaf)
  for(const s of [-1,1]){
   put(cream,x,y+31,z+s*5.6,8,8,.6,0,0,leaf)
   put(ink,x,y+32,z+s*6,.33,2.8,.2)
   put(ink,x+1,y+31,z+s*6,2.3,.33,.2,0,.32)
  }
 }
 tower(-26,0,-183)
 const city=streetLife(scene,put,leaf,spire,buildings,place)
 for(const t of [-24,0,24]){
  const {x,z}=point(islands[1].center+t).p
  villa(x,0,z,++index)
 }
 for(const z of [-40,-63,-86]){
  if(place('Sole Tricolore Pennants',0,6.7,z))continue
  put(wood,0,8,z,34,.08,.08)
  for(let i=-9;i<=9;i++)put([teal,cream,brick][(i+9)%3],i*1.52,7.42,z,1.23,1.25,.12,0,Math.PI,spire)
 }
 // Ten bays share one continuous pair of outer walls.
 const truss=place('Mercato Roof Truss',4,0,-104,0,1,1,1.01)
 if(truss)for(let i=1;i<10;i++)place('Mercato Roof Truss',4,0,-104-10*i,0,1,1,1.01)
 for(const s of [-1,1]){
  put(0xefaa60,4+s*22,5,-149,6,12,100)
  if(!truss){
   put(teal,4+s*11,13,-149,23,.65,101,0,-s*.24)
   put(cream,4+s*11,12.4,-149,22,.24,100,0,-s*.24)
  }
  for(let i=0;i<=10;i++){
   const z=-99-i*10,x=4+17*s
   if(!truss){
    put(brick,x,5,z,.9,11,.9)
    put(cream,x-s*2,8.5,z,.65,6,.7,0,s*.78)
    put(wood,4+s*9,10.6,z,18,.48,.62)
   }
   if(i===10)continue
   if(!place('Mercato Produce Counter',x-1.5*s,0,z-5,-s*Math.PI/2)){
    put(wood,x-s,1,z-5,3,2,7)
    for(let j=0;j<7;j++){
     put(j%2?cream:i%2?brick:teal,x-1.5*s,4,z-2-j,5,.25,1,0,s*.22)
     put([gold,0xe1442e,0x80b642][(i+j)%3],x-s,2.3,z-2-j,2,1.3,1.2,0,0,leaf)
    }
   }
   // The complete roof bay already includes both lanterns.
   if(!truss&&!place('Mercato Hanging Lantern',4+s*6,8.42,z)){
    put(gold,4+s*6,9.3,z,1.5,1.8,1.5,0,0,leaf)
    put(ink,4+s*6,10,z,.12,1.2,.12)
   }
  }
 }
 if(!place('Mercato Entrance Lettering',4,8.35,-98)){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#15474b';ctx.fillRect(0,0,1024,128)
  ctx.fillStyle='#ffeab3';ctx.textAlign='center';ctx.font='bold 86px Georgia'
  ctx.fillText('M E R C A T O',512,94)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(24,3),new T.MeshBasicMaterial({map}))
  sign.position.set(4,10,-98);scene.add(sign)
 }

 // Rows of vines, hillside farmhouses and a sanctuary on the summit.
 const farms=[[325,-339],[412,-340],[488,126],[367,205],[680,100],[952,114]]
 for(let x=282;x<810;x+=9)for(let z=-465;z<410;z+=6){
  if(z>-340&&z<80||!clear(x,z,4))continue
  if(farms.some(([a,b])=>Math.abs(x-a)<15&&Math.abs(z-b)<14))continue
  const y=heightAt(x,z)
  if(Math.abs(y-heightAt(x,z+5))>2)continue
  if(place('Sole Vineyard Row',x,y-.36,z,Math.PI/2,.93,1.15,1))continue
  put(wood,x,y+.55,z,.22,2.6,.22)
  put(z%12?0x728831:0x9ca534,x,y+1,z,2.8,2.7,7,0,0,leaf)
 }
 for(const [x,z] of farms){
  const y=heightAt(x,z)
  villa(x,y,z,++index)
  for(let i=-2;i<=2;i++)cypress(x-12,heightAt(x-12,z+i*6),z+i*6,11)
 }
 tower(945,heightAt(945,89),89)
 // A second settlement climbs the saddle between the switchbacks.
 for(let x=466;x<=726;x+=26)for(let z=-145;z<=-40;z+=26){
  if(!clear(x,z,16)||Math.sin(x+z*2)<-.25)continue
  const y=heightAt(x,z)
  put(0xb47952,x,y-5,z,21,10,21)
  villa(x,y,z,++index)
  cypress(x+10,y,z+8,12)
 }
 // An aerial tram connects the valley to the mountain station.
 const a=new T.Vector3(236,53,21),b=new T.Vector3(949,159,55)
 const wire=b.clone().sub(a)
 put(ink,(a.x+b.x)/2,106,38,wire.length(),.27,.28,-Math.atan2(wire.z,wire.x),Math.asin(wire.y/wire.length()))
 for(const t of [0,.45,.8,1]){
  const p=a.clone().lerp(b,t),y=heightAt(p.x,p.z)
  if(place('Sole Cable Tower',p.x,y-3,p.z,Math.PI/2,1,(p.y-y+3)/32,1))continue
  // Keep the entire swept cabin clear through the central span.
  for(const s of [-1,1])put(ink,p.x,(p.y+y)/2,p.z+s*5.4,1.6,p.y-y+6,1.55)
  put(gold,p.x,p.y,p.z,3,1,13)
 }
 const cabin=new T.Group();scene.add(cabin)
 if(!soleActor(cabin,'Sole Aerial Tram',0,-8.5,0,0,1,8.5/9.13,1)){
  box(cabin,ink,0,-2,0,.35,4,.35)
  box(cabin,brick,0,-6,0,7,5,4)
  box(cabin,0x224967,0,-5.5,0,7.1,2.5,4.1)
  box(cabin,cream,0,-3.6,0,7.4,.4,4.4)
  for(const x of [-3,0,3])box(cabin,cream,x,-5.5,0,.2,3,4.2)
 }

 // Road furniture and the lower arcade follow the surveyed carriageway.
 const firstBay=Math.ceil((layout.fork+54)/12)*12
 const arcade=point(firstBay,5)
 const hasArcade=place('Sole Lower Arcade',arcade.p.x,arcade.p.y,arcade.p.z,arcade.angle)
 for(let d=0;d<length;d+=4){
  const t=d-layout.fork
  if(t>54&&t<294){
   const {p,angle}=point(d,5)
   if(hasArcade){
    if(d%12===0&&d!==firstBay)place('Sole Lower Arcade',p.x,p.y,p.z,angle)
   }else{
    put(0xd08956,p.x,p.y+9,p.z,12,.9,5.3,angle)
    if(d%12===0)for(const x of [-.65,10.8]){
     const {p}=point(d,x)
     put(cream,p.x,p.y+4,p.z,1.1,10,1.2,angle)
     put(cream,p.x,p.y+7.7,p.z,3,.85,1.5,angle)
    }
   }
  }
  for(const s of [-1,1]){
   if(s<0&&t>=0&&t<=layout.span)continue
   const {p,angle,pitch}=point(d,s*(halfWidth+.65-narrowing(d)+islandWidth(d)))
   if(p.x>265){
    if(!place('Sole Hillside Parapet',p.x,p.y-1.83,p.z,angle+Math.PI/2,1,1,1,null,pitch)){
     put(0xaa7757,p.x,p.y-.6,p.z,.96,2.3,4.85,angle)
     put(d%12?cream:brick,p.x,p.y+.58,p.z,1,.28,4.2,angle)
    }
   }else if(d%12===0&&!place('Sole Piazza Bollard',p.x,0,p.z,angle))put(teal,p.x,.5,p.z,.4,1,.4)
   if(d%24===0&&d>240&&!(s<0&&Math.abs(d-820)<78)&&!(s>0&&Math.abs(d-430)<78)){
    const {p}=point(d,14*s)
    if(p.x>265||Math.abs(p.z)>400)cypress(p.x,p.y-1,p.z,6+d%7)
   }
  }
 }
 const mat=new T.MeshLambertMaterial({flatShading:true})
 for(const {geo,items} of batches.values()){
  scene.add(staticBatch(geo,mat,items))
 }
 const detail=finish()
 let time=0
 return (dt,d,camera)=>{return formaMotion.cableCar(dt,d,camera,detail,city,cabin,a,b,{get time(){return time},set time(v){time=v}})}
}
