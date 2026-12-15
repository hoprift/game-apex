import * as T from 'three'
import {length,point} from '../route.js'
import {formaActor} from '../sole-forma.js'

export default function santorini({scene,put,heightAt,clear,place=()=>false}){
 const half=Math.PI/2
 const white=0xfff9e9,blue=0x0957ba,navy=0x0f355f,pink=0xe53a7a,stone=0xb9a68e,wood=0x93542d
 const lime=[white,0xfffcfa,0xffdeb7,0xf7f8ff,0xe8f7ff,0xffeca3,white]
 const tau=Math.PI*2,occupied=[],rotors=[],saffron=0xffac20,leaf=0x638433
 function frame({x,y,z},a){
  const c=Math.cos(a),s=Math.sin(a)
  const f=(color,u,v,w,b,h,l,k='box',tilt=0)=>
   put(color,x+c*u+s*w,y+v,z-s*u+c*w,b,h,l,a,k,tilt)
  f.model=(name,u=0,v=0,w=0,yaw=0,...scale)=>
   place(name,x+c*u+s*w,y+v,z-s*u+c*w,a+yaw,...scale)
  return f
 }
 // Elevate the whole terrace from the highest corner and bury the footing in the slope.
 function plot(p,a,r=8){
  if(!clear(p.x,p.z,r)||occupied.some(([x,z,b])=>(x-p.x)**2+(z-p.z)**2<(b+r)**2))return
  const heights=[heightAt(p.x,p.z)]
  for(let i=0;i<8;i++)heights.push(heightAt(p.x+r*Math.cos(i*tau/8),p.z+r*Math.sin(i*tau/8)))
  const high=Math.max(...heights),low=Math.min(...heights)
  if(heights[0]<-2.6||high-low>17||high< -1.7)return
  occupied.push([p.x,p.z,r])
  const center=new T.Vector3(p.x,high+.25,p.z),f=frame(center,a)
  f(stone,0,(low-high)/2-1.6,0,r*1.41,high-low+3.2,r*1.41)
  f(white,0,0,0,r*1.43,.34,r*1.43)
  return {f,center}
 }
 const domeGeo=new T.SphereGeometry(1,14,7,0,tau,0,Math.PI/2)
 const domeMat=new T.MeshLambertMaterial({color:blue,flatShading:true})
 function chapel(f,p){
  if(f.model('Aegean Chapel',0,.15,0,0,3.2,3.35,3.2))return
  f(white,0,4.5,0,12,9,13)
  f(blue,0,9,0,12.3,.3,13.3)
  f(white,0,10,0,10,2,10,'cylinder')
  const dome=new T.Mesh(domeGeo,domeMat)
  dome.position.copy(p);dome.position.y+=11;dome.scale.set(5.5,5,5.5);scene.add(dome)
  f(white,0,17,0,.4,3.8,.4);f(white,0,17.4,0,2.1,.42,.4)
  f(blue,0,2.3,6.6,3,4.6,.25)
  for(const s of [-1,1])for(const w of [-3,0,3]){
   f(navy,s*6.05,5,w,.2,3,1.3)
   f(blue,s*6.1,3.4,w,.3,.28,1.85)
  }
 }
 function mill(f,p,a){
  f(white,0,6,0,8.5,12,8.5,'cylinder')
  f(wood,0,14,0,9.3,4.3,9.3,'cone')
  if(!f.model('Oia Blue Door',0,0,4.15,0,1.1,1.5,1))f(blue,0,1.7,4.18,1.7,3.5,.32)
  const hub=new T.Group()
  hub.rotation.y=a;hub.position.copy(p);hub.translateZ(5);hub.position.y+=10
  scene.add(hub)
  // Package coordinates start at the floor. Spin the parent around the axle.
  if(formaActor('santorini',hub,'Oia Eight Sail Rotor',0,-7.62,.22)){
   rotors.push(hub)
   return
  }
  const rotor=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),17)
  const t=new T.Object3D()
  for(let i=0;i<17;i++){
   const j=i%8*tau/8,sail=i>=8
   t.rotation.z=j;t.position.set(0,0,sail?.2:0)
   t.translateY(sail?5.3:3.75)
   t.scale.set(sail?1.86:.21,sail?4.3:7.6,.2)
   if(i===16){t.position.set(0,0,.38);t.scale.set(1,1,.6)}
   t.updateMatrix();rotor.setMatrixAt(i,t.matrix);rotor.setColorAt(i,new T.Color(i===16?blue:sail?white:wood))
  }
  hub.add(rotor);rotors.push(rotor)
 }
 function house(f,i,detail=true){
  const h=4.4+i%3*3,paint=lime[i%7],trim=[blue,0x098297,0x4871bc,navy][i%4]
  if(i%3&&f.model('Cyclades Roof House',0,.15,-.4,0,2.25,(h+2.8)/3.98,2.25,new T.Color(paint)))return
  f(paint,0,h/2,-.4,9,h,9)
  f(white,0,h,-.4,9.5,.46,9.5)
  if(!f.model('Oia Blue Door',-1.7,.15,4.1,0,1.17,1.36,1))f(trim,-1.7,1.7,4.15,1.85,3.3,.2)
  const shutter=detail&&f.model('Cyclades Shutter',1.9,1.32,4.1,0,2,1.6,1)
  if(!shutter)f(navy,1.9,2.3,4.15,1.65,1.9,.2)
  for(const s of [-1,1])f(trim,s*4.52,h-2.1,-.4,.18,2,2)
  if(i%3)f(white,.8,h+1.4,-1.5,4.8,2.8,4.8)
  if(!detail)return
  if(i%3)f(trim,.8,h+1.36,.98,1.4,1.6,.22)
  if(!shutter)for(const s of [-1,1])f(trim,1.9+s*1.23,2.3,4.16,.68,2,.22)
  if(i%2){
   if(f.model('Oia Bougainvillea',1.4,.15,4.75,0,1.8,1.65,1.6))return
   f(wood,3.5,1.8,4.6,.4,3.6,.4)
   for(let j=0;j<4;j++)f(j%3?pink:0x618838,3.7-j*1.3,3.6+Math.sin(j)*.42,4.5,2.8,2,1.7,'tree')
  }else{
   for(let j=0;j<8;j++)f(j%2?white:trim,j-.8,3.9,4.76,.48,.21,1.8)
  }
 }
 // The road drops ten metres through this square. Each market bay sits on
 // its own step, leaving the western balcony open to the cable cars.
 const site=(d,x=0)=>{
  const {p,angle}=point(d,x)
  return frame(p,angle)
 }
 function vendor(f,x,trim){
  if(f.model('Oia Produce Stand',x,0,0,-Math.sign(x)*half))return
  f(wood,x,.52,0,2.4,1.05,5)
  for(const s of [-1,1])f(wood,x,2,s*2.35,.17,3.8,.17)
  for(let i=0;i<7;i++){
   f(i%2?white:trim,x,3.65,i*.82-2.46,3.85,.29,.84)
   f([saffron,pink,leaf][i%3],x,1.28,i*.64-1.92,1.6,.75,.91,'tree')
  }
 }
 function cafe(f,x,z,c){
  if(!f.model('Plaka Parasol Table',x,0,z)){
   f(wood,x,1.55,z,.15,3.1,.15)
   f(white,x,1,z,1.8,.16,1.8,'cylinder')
   f(c,x,3.25,z,4.4,1.25,4.4,'cone')
  }
  for(const s of [-1,1]){
   if(!f.model('Plaka Blue Cafe Chair',x,0,z+s*1.52,s>0?Math.PI:0)){
    f(blue,x,.38,z+s*1.52,.88,.72,.83)
    f(blue,x,.99,z+s*1.9,.88,.82,.16)
   }
   if(f.model('Plaka Cafe Patron',x,0,z+s*1.52,s>0?Math.PI:0))continue
   f(0xf6b489,x,1.8,z+s*1.52,.52,.57,.53,'tree')
   f(s>0?pink:leaf,x,1.14,z+s*1.52,.63,.94,.55)
  }
 }
 const campanile=site(1320)
 campanile(stone,0,-1.7,0,13,6.2,13)
 campanile(white,0,7,0,9,13,9)
 for(let i=0;i<3;i++){
  campanile(blue,0,5+i*4,0,9.5,.4,9.5)
  for(const s of [-1,1])campanile(navy,s*4.52,3+i*4,0,.24,2.35,1.4)
 }
 for(const x of [-3.6,3.6])for(const z of [-3.6,3.6])campanile(white,x,16.3,z,1.3,6.6,1.3)
 campanile(white,0,20,0,10,1,10)
 campanile(blue,0,20.36,0,10.6,.32,10.6)
 const tower=point(1320),cupola=new T.Mesh(domeGeo,domeMat)
 cupola.scale.set(4.4,4.5,4.4);cupola.position.copy(tower.p);cupola.position.y+=20.5;scene.add(cupola)
 const yoke=new T.Group(),bell=new T.Group()
 yoke.position.copy(tower.p);yoke.position.y+=19.5;yoke.rotation.y=tower.angle;yoke.add(bell);scene.add(yoke)
 if(!formaActor('santorini',bell,'Aegean Bell',0,-4.25,0,0,4,4.17,4)){
  const brass=new T.MeshLambertMaterial({color:0xffb028})
  for(const [top,bottom,h,y] of [[.82,1.75,3,-1.6],[1.92,2,.4,-3.1],[.34,.4,1,-3.75]]){
   const piece=new T.Mesh(new T.CylinderGeometry(top,bottom,h,12),brass)
   piece.position.y=y;bell.add(piece)
  }
 }
 for(let i=-4;i<=4;i++){
  const f=site(1320+i*7)
  if(f.model('Santorini Saffron Canopy',16.5,0,0,0,3.11,2.48,2.97)){
   for(const x of [9.8,23.2])f(white,x,-1.24,0,1.22,2.5,1.44)
  }else{
   for(const x of [9.8,23.2]){
    f(white,x,2,0,.85,9,.9)
    f(blue,x,5.87,0,1.3,.55,1.4)
   }
   f(white,16.5,6.8,0,15.1,.75,1.4)
   for(let j=0;j<4;j++)f((i+j)%2?0xffd268:white,16.5,7.3,j*1.78-2.67,15.05,.33,1.9)
  }
  f(stone,27,-2.83,0,8.5,6,7.65)
  f(lime[i+4]??white,31,3,0,7,13+Math.abs(i),7.6)
  if(!f.model('Oia Blue Door',27.5,.2,0,-half,1.7,1.7,1))f(blue,27.46,2.2,0,.17,4,2.7)
  vendor(f,24.8,i%2?pink:blue)
  if(Math.abs(i)>1){
   f(stone,-6.2,-.33,0,4.1,1.26,5.8)
   vendor(f,-6.2,i%2?leaf:blue)
  }
  if(i%2===0&&!f.model('Oia Blossom Post',-23,-.25,0,half)){
   f(white,-23,0,0,.62,3.75,1)
   f(pink,-23,1.95,0,1.28,1.1,2.8,'tree')
  }
 }
 // The return road separates the fishing tavern from the hillside bakery.
 const wind=point(3460)
 mill(site(3460),wind.p,wind.angle)
 for(let i=-5;i<=5;i++){
  const d=3460+i*7,f=site(d)
  f(stone,-32,-6,0,16,12,7.8)
  f(white,-32,0,0,16,.22,7.8)
  if(!f.model('Oia Hillside Bakery',32,0,0,-half,1,(6+Math.abs(i)*.75)/7.52,1)){
   f(i%3?white:0xffddb4,32,1,0,12,10+Math.abs(i)*1.5,7.25)
   f(blue,25.9,1.8,0,.33,3.62,1.9)
   for(const s of [-1,1])f(navy,25.9,5.14,2.1*s,.32,1.55,1.4)
  }
  if(i%2){
   cafe(f,-28,0,i%3?blue:pink)
   cafe(f,-32,1,i%3?saffron:blue)
   if(Math.abs(i)<5)cafe(f,-9,0,i%3?pink:saffron)
  }else{
   if(!f.model('Aegean Fishing Tavern',-33,.1,0,half)){
    f(white,-35,1.3,0,8,7.5,7.1)
    f(blue,-30.9,2,0,.28,4,2)
    f(wood,-30,4.23,0,10,.21,6.1)
    for(const s of [-1,1])f(wood,-25.5,2,s*2.7,.24,4.5,.24)
   }
   vendor(f,10.4,i%3?pink:blue)
  }
 }
 // Cables cross the bay to the ferry quay. The cabins reverse inside
 // the two open pavilions, with their lines above the masts and the ferry.
 const top=point(1120,-23).p,bottom=point(1880,-23).p
 const theta=Math.atan2(bottom.x-top.x,bottom.z-top.z)
 const routes=[]
 for(const p of [top,bottom]){
  const f=frame(p,theta)
  occupied.push([p.x,p.z,10])
  f(stone,0,-6,0,15,12,13)
  if(f.model('Caldera Cable Pavilion'))continue
  f(white,0,3.25,0,15,6.5,13)
  f(blue,0,6.5,0,16,.4,14)
  for(const s of [-1,1]){
   for(const z of [-5,5])f(white,s*6.8,9,z,.72,8,.72)
   f(navy,s*7.52,4.5,0,.16,2,11)
  }
  f(blue,0,13.5,0,16,.6,15)
 }
 for(const d of [1120,1880]){
  const f=site(d,d===1120?-24.5:-23)
  f(stone,8,-2,0,9,4,7)
  if(f.model('Caldera Quay Shelter',8,-.52))continue
  f(white,8,.08,0,9,.16,7)
  for(const s of [-1,1]){
   f(wood,11.8,1.92,s*3,.32,4,.32)
   f(blue,8,3.98,s*1.72,8,.35,3.45)
   f(blue,9.3,.57,s*3.1,5.5,.92,.35)
  }
 }
 for(const s of [-1,1]){
  const offset=new T.Vector3(s*3,12,0).applyAxisAngle(new T.Vector3(0,1,0),theta)
  const a=top.clone().add(offset),b=bottom.clone().add(offset),delta=b.clone().sub(a)
  const cable=new T.Mesh(new T.CylinderGeometry(.098,.098,delta.length(),6),new T.MeshLambertMaterial({color:navy}))
  cable.position.lerpVectors(a,b,.5)
  cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());scene.add(cable)
  const cabin=new T.Group();scene.add(cabin);cabin.rotation.y=theta
  if(!formaActor('santorini',cabin,'Caldera Cable Car',0,-4.6,0,0,1.9,1.78,2.1)){
   for(const [y,w,h,l,color] of [[-.67,.18,1.42,.2,navy],[-1.42,3.7,.34,4.8,white],[-2.65,3.45,2.3,4.42,navy],[-4,3.67,1.2,4.53,s>0?blue:saffron]]){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshLambertMaterial({color}))
    mesh.position.y=y;cabin.add(mesh)
   }
  }
  routes.push({cabin,a,b,s})
 }
 // Grape harvest. A vine-covered passage joins the press, casks and storehouse.
 for(let i=0;i<13;i++){
  const d=2760+i*8,f=site(d)
  if(f.model('Assyrtiko Vine Passage',0,0,0,0,1,1,.86)){
   for(const s of [-1,1])f(wood,s*11.9,-1.49,0,.78,3,.67)
  }else{
   for(const s of [-1,1]){
    f(wood,s*11.9,2,0,.56,10,.66)
    f(wood,s*11.9,7,0,.55,.72,9.3)
    for(let j=0;j<3;j++)f(j===1?0x315e34:leaf,s*(10-j*2.5),7.5,0,5,2.1,6,'tree')
    if(i%2)f(0x672b68,s*8,6,0,.8,1.72,.88,'tree')
   }
   f(wood,0,7,0,23,.54,.6)
  }
  f(stone,19,-2.7,0,15,5.8,8.5)
  if(i%3===0){
   if(f.model('Assyrtiko Storehouse',21,.2,0,-half))continue
   f(white,21,3.7,0,12,9,8)
   f(wood,14.95,2.8,0,.23,5.6,4)
   f(0xbc512e,21,9,0,16,4,12,'roof')
  }else for(let j=0;j<3;j++){
   if(f.model('Assyrtiko Wine Cask',14+j*3,.2,0,-half))continue
   f(wood,14+j*3,1.63,0,2.75,3,2.75,'cylinder')
   for(const y of [.6,2.55])f(navy,14+j*3,y,0,2.86,.24,2.86,'cylinder')
  }
 }
 // The inner hillside is a chain of villages separated by olive groves.
 for(const d of [175,790,837,893,1160,1450,2180,2580,length-160]){
  const {p,angle}=point(d,27)
  const a=angle-Math.PI/2,lot=plot(p,a,11)
  if(!lot)continue
  if(d===790||d===837||d===893||d===2180)mill(lot.f,lot.center,a)
  else chapel(lot.f,lot.center)
 }
 // Lower passage through the bell arcade, upper passage open to the caldera.
 for(let d=892;d<=976;d+=14){
  const {p,angle}=point(d)
  const f=frame(p,angle)
  if(f.model('Oia Bell Arcade',4.75)){
   for(const s of [-1,1])f(white,4.75+5.88*s,-1.27,0,1.34,2.56,1.89)
   continue
  }
  for(const s of [-1,1]){
   const x=4.75+5.88*s
   f(white,x,2.1,0,1.35,9.3,1.9)
   f(blue,x,5.6,0,1.58,.42,2.2)
   f(white,x-1.42*s,7.63,0,4.9,1.86,1.9,'box',-.78*s)
  }
  f(white,4.75,9.8,0,13.16,2.55,1.9)
  f(blue,4.75,11.1,0,13.46,.27,2)
  f(navy,4.75,10,1,1.35,1.5,.12)
  f(0xffcd48,4.75,9.9,1.15,.84,.83,.84,'cone')
 }
 for(let d=2404;d<=2530;d+=38){
  const {p,angle}=point(d)
  const f=frame(p,angle)
  if(f.model('Oia Floral Gateway')){
   for(const s of [-1,1])f(white,10.65*s,-1.47,0,2.3,2.96,3.9)
   continue
  }
  for(const s of [-1,1]){
   f(white,10.65*s,2.55,0,2.15,11,3.8)
   f(white,8.35*s,7.75,0,6,2.05,3.8,'box',-.72*s)
   for(let j=0;j<5;j++)f(j%2?pink:0x567943,(10-j)*s,9.8,1.95,2,1.7,1.2,'tree')
  }
  f(white,0,10,0,23.45,3,3.8)
  f(blue,0,11.5,0,23.7,.32,4)
 }
 // Steps and blue doors face the car as the alley climbs.
 for(const d of [220,692,1055,1250,2418,2456,2494,2532]){
  const {p,angle}=point(d,21),a=angle-Math.PI/2,lot=plot(p,a,8.6)
  if(!lot)continue
  const {f}=lot
  f(white,1,2.15,-3,9,4.3,6)
  if(!f.model('Oia Blue Door',1,.15,0,0,1.27,1.35,1))f(blue,1,1.65,.12,2,3.3,.24)
  if(f.model('Oia Alley Stairs',-3.6,.15))continue
  f(white,-3.6,3,-3.4,4.7,6,5)
  f(blue,-3.6,4.25,-.78,1.4,1.6,.24)
  for(let i=0;i<14;i++){
   const h=.31*(i+1)
   f(0xffebce,-3.6,h*.5,5.56-i*.414,3.2,h,.44)
  }
 }
 for(let d=14;d<length;d+=16){
  if(d>1260&&d<1380||d>3390&&d<3530||d>2750&&d<2870||d>1110&&d<1205)continue
  const near=d<340||d>length-240||d>675&&d<1250||d>1530&&d<1930||d>2320&&d<2690
  for(const s of [-1,1]){
   if(s<0&&(d>450&&d<1060||d>1370&&d<2300||d>2380&&d<2560))continue
   const {p,angle}=point(d,s*(20+2*Math.cos(d)))
   if(near){
    const l=plot(p,angle-s*Math.PI/2,7.5)
    if(l)house(l.f,Math.floor(d*1.72))
   }else if(clear(p.x,p.z,3)){
    const y=heightAt(p.x,p.z)
    if(y< -1.6)continue
    const cypress=d%5<2
    if(cypress?place('Caldera Cypress',p.x,y-.45,p.z,d,2,1.9,2):
     place('Santorini Olive',p.x,y-.45,p.z,d,2.35,1.75,1.9))continue
    put(wood,p.x,y+.6,p.z,.6,3.5,.6)
    put(cypress?0x305846:0x789354,p.x,y+(cypress?4:2.6),p.z,cypress?3:6,cypress?9:4,4,0,'tree')
   }
  }
 }
 for(const [d,n,m] of [[22,6,4],[855,8,7],[1130,5,4],[1320,6,3],[1680,5,4],[2450,7,5],[2820,4,2],[3460,7,4],[length-145,5,4]]){
  const {p,angle,right}=point(d,52)
  for(let i=-n;i<=n;i++)for(let j=0;j<m;j++){
   const h=i*17+6*Math.cos(j*2.7),v=j*16
   const pos={x:p.x+right.x*v+right.z*h,z:p.z+right.z*v-right.x*h}
   const lot=plot(pos,angle-Math.PI/2,7.5)
   if(lot)house(lot.f,(i+n)*19+j*7,false)
  }
 }
 // Dry-stone vineyards occupy the inland plateau between the villages.
 for(let x=28;x<875;x+=14)for(let z=-330;z<361;z+=17){
  const y=heightAt(x,z)
  if(y<0||!clear(x,z,24)||occupied.some(([u,v,r])=>(x-u)**2+(z-v)**2<(r+6)**2))continue
  if(Math.abs(y-heightAt(x+5,z))>2||Math.abs(y-heightAt(x-5,z))>2)continue
  if(Math.sin(x*.022)+Math.cos(z*.036)>.35){
   if(place('Volcanic Vineyard Wall',x,y-1.25,z,0,4.4,2.35,3.3))continue
   put(0x87744f,x,y-.82,z,13.8,2.4,1.3)
   put(0x818144,x,y+.8,z,13.2,1.8,2.2)
  }else{
   if(place('Santorini Olive',x,y-.65,z,x+z,2.75,2.15,2.65))continue
   put(wood,x,y+.7,z,.95,4.4,.95)
   put(0x71824c,x,y+3,z,7,5,6,0,'tree')
  }
 }
 // A finger pier occupies the head of the caldera. The ferry leaves along the inlet.
 const quay=frame({x:354,y:0,z:0},0)
 if(!quay.model('Aegean Ferry Quay',0,-3.34)){
  quay(stone,0,-7,0,66,13,24)
  quay(white,0,-.55,0,66,.3,24)
  for(const s of [-1,1]){
   for(let i=0;i<6;i++)quay(navy,i*9-19,-1.7,s*12,1.8,3,1.2,'cylinder')
   quay(blue,-8,2,s*8,23,.5,6)
   for(const x of [-18,-8,2])quay(white,x,.8,s*8,.6,3,.6)
  }
 }
 for(let i=0;i<5;i++){
  const x=454+i*24
  const f=frame({x,y:-3,z:26},0)
  const span=[63,70,76,80,81][i]
  const sections=Math.round(span/11.8),step=span/sections
  const pier=j=>f.model('Oia Narrow Timber Pier',0,-10.6,(j+.5)*step-10,0,1,1,step/11.8)
  if(pier(0)){
   for(let j=1;j<sections;j++)pier(j)
  }else{
   f(wood,0,1.3,span/2-10,2.4,.4,span)
   for(let k=0;k<6;k++)f(wood,0,-4.7,k*(span-4)/5-8,.68,12,.68)
  }
  if(f.model('Oia Harbour Sloop',7,-1.3,0,half))continue
  f(i%2?blue:white,7,.2,0,6,3,19,'tree')
  f(wood,7,8,0,.32,16,.32)
  f(white,7,7,0,5,14,2,'cone')
 }
 const ferry=new T.Group()
 scene.add(ferry)
 if(!formaActor('santorini',ferry,'Santorini Island Ferry',0,-2.5,0,half,5.2,5.65,5.18)){
  const parts=[
   [0,0,0,50,5,17,navy],[0,2,0,51,2,17.4,blue],
   [0,5,0,46,5,16,white],[0,6,0,45,1.3,16.3,navy],
   [0,8,0,47,.6,17,white],[6,10,0,23,4,14,white],[6,11,0,24,1.2,14.4,navy],
   [-11,11,0,5,6,6,blue],[-11,14,0,5,1.4,6,navy],[10,15,0,.45,8,.45,white]
  ]
  for(const s of [-1,1])for(let i=0;i<3;i++)parts.push([i*9-11,8.9,7.2*s,7,1.6,2.3,0xff653b])
  const ship=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
  const tmp=new T.Object3D()
  parts.forEach(([x,y,z,w,h,b,color],i)=>{
   tmp.position.set(x,y,z);tmp.scale.set(w,h,b);tmp.updateMatrix()
   ship.setMatrixAt(i,tmp.matrix);ship.setColorAt(i,new T.Color(color))
  })
  ferry.add(ship)
 }
 return (time,d=0)=>{
  bell.rotation.z=Math.sin(time*5)*.84*(1-T.MathUtils.smoothstep(Math.abs(d%length-1320),35,140))
  for(const {cabin,a,b,s} of routes)cabin.position.lerpVectors(a,b,.5+.5*s*Math.cos(time*.12))
  rotors.forEach((m,i)=>m.rotation.z=time*(.36+i*.04)+i)
  ferry.position.set(415+117*(1-Math.cos(time*.089)),-3+.19*Math.sin(time*1.7),-6)
  ferry.rotation.x=.021*Math.sin(time*1.1)
 }
}

