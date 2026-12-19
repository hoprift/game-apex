import * as formaMotion from './forma-motion/scenery.js'
import {formaScenery} from './sole-forma.js'
import {broadleaf,fir} from './vegetation.js'
import * as T from 'three'
import {box} from './car.js'
import {widening,crossingBank,gap,forked,waterfront,stations,extraWidth,course,point,turn,biome,length,interior,inSector,tunnel,halfWidth as w} from './route.js'

export function propsAlongRoad(props,scene,heightAt){
 const {place,local,finish}=formaScenery(course.id,scene)
 // These frames are level and direct children of the untransformed props root.
 function model(g,name,y=0,sx=1,sy=1,sz=1,yaw=0){
  const {x,z}=g.position
  return place(name,x,g.position.y+y,z,g.rotation.y+yaw,sx*g.scale.x,sy*g.scale.y,sz*g.scale.z)
 }
 let seed=341
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function group(d,x){
  const g=new T.Group(),{p,angle}=point(d,x+(x>0?extraWidth(d):0))
  g.position.copy(p);g.rotation.y=angle;props.add(g);return g
 }
 function shape(g,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
  m.position.set(x,y,z);g.add(m);return m
 }
 const tracks=(course.rails||[]).map(stations)
 const rotors=[]
 for(let s of [-1,1]){
  for(let d=0;d<length;d+=6+rand()*8){
   if(interior(d)||inSector(d)||forked(d)||crossingBank(d))continue
   const b=biome(d),x=s*(w+4.5+rand()*10)
   if(b>=5||tracks.some(t=>Math.abs(t-d)<10)||s<0&&d<310||b===4||waterfront(d)&&s===1)continue
   const g=group(d,x)
   if(course.id==='mesa'&&d>971&&d<1086){
    // Keep the boardwalks open and move the roadside hoodoos behind town.
    g.position.copy(point(d,s*(47+4*Math.sin(d))).p)
   }
   // Beyond the flat verge follow the higher of the bank and the terrain mesh.
   const offset=Math.abs(x)
   const bank=g.position.y-.065-.38*T.MathUtils.clamp((offset-16.5)/3,0,1)-2.42*Math.max(0,(offset-19.5)/4)
   g.position.y=Math.max(bank,heightAt(g.position.x,g.position.z))
   // Keep the original trees and rocks, with clear aisles at the new venues.
   if(course.id==='coast2'){
    const fuel=d>2698&&d<2762,party=d>2135&&d<2257
    if(s<0&&(fuel||party)){
     g.position.copy(point(d,fuel?-49:-29).p)
     g.position.y=heightAt(g.position.x,g.position.z)
    }else if(s>0&&d>1317&&d<1510){
     g.position.copy(point(d,16.9).p)
    }
   }
   g.rotation.y+=rand()*6
   if(b===2){
    const h=3+rand()**1.5*17
    const radius=2.3+rand()*1.7
    g.scale.z=.6+rand()*.65
    if(rand()<.38){
     if(model(g,'Mesa Red Scree',-1.6,radius/3.7,.78,.85)){
      // Preserve the deterministic layout after replacing the three stones.
      for(let j=0;j<3;j++)rand()
      continue
     }
     for(let j=0;j<3;j++){
      const stone=shape(g,new T.DodecahedronGeometry(1),[0xa14335,0xc45c39,0xd97548][j],0,j*.9,j*.74)
      stone.scale.set(radius*.7,1.8+rand(),1.7)
     }
    }else{
     let y=-1,r=radius
     const sides=5+Math.floor(rand()*4)
     const hoodoo=model(g,'Mesa Sandstone Hoodoo',-1,radius/3.9,h/11.4,radius/3.75)
     for(let j=0;j<5;j++){
      const next=r*(.66+rand()*.36),height=h*(.12+rand()*.17)
      if(hoodoo){rand();r=next*(.85+rand()*.3);continue}
      const band=shape(g,new T.CylinderGeometry(next,r,height+.1,sides),[0x9d4432,0xbc593e,0xd67a4c,0xaf5139,0xe39a62][j],0,y+height/2,0)
      band.rotation.y=rand()*.25
      r=next*(.85+rand()*.3);y+=height
     }
    }
   }else if(rand()<.24){
    const h=1+rand()*3
    if(b===1&&model(g,'Alpine Snow Rocks',-h*.36,2.1,h*1.22,2.7))continue
    const rock=shape(g,new T.DodecahedronGeometry(1),b===1?0x98b9d1:0x477579,0,0,0)
    rock.scale.set(2,h,2)
    shape(g,new T.IcosahedronGeometry(1),b===1?0xeaf7ff:0x769384,0,h*.66,0).scale.set(1.71,h*.46,1.65)
    shape(g,new T.IcosahedronGeometry(1),b===1?0x749bb9:0x335961,1.6,.15,.65).scale.set(1.13,h*.44,1)
   }else{
    const size=.6+rand()*1.2
    g.scale.setScalar(size)
    if(b===0)broadleaf(g,shape,2.7+size*.34,'coast')
    else{
     // Leave space around the cabins, which recur every fifth fence segment.
     const home=9+17*(s===1?2:0)
     if(b===1&&Math.abs(x)<21&&Math.abs(d-home-85*Math.round((d-home)/85))<7)continue
     g.scale.y*=.87+.22*Math.sin(d)
     if(b!==1||!model(g,'Glacier Snow Fir',-.36*g.scale.y))fir(g,shape,b===1)
    }
   }
  }
  for(let d=14;d<length;d+=12){
   if(interior(d)||inSector(d)||gap(d)||forked(d)||crossingBank(d))continue
   if(s>0&&[0,8].includes(course.zone)&&(d<107||Math.abs(d-825)<72))continue
   if(s<0&&d>136&&d<291)continue
   const curve=turn(d)
   if(curve*s>.009){
    const g=group(d,(w+1.35)*s)
    g.rotation.y-=s*.4
    box(g,0x20304a,0,1,0,.13,2,.14)
    box(g,0xffde12,0,1.94,0,1.8,1.38,.14)
    for(let a of [-1,1])box(g,0x161b30,0,1.94+a*.286,.081,.94,.24,.05).rotation.z=s*a*.71
   }else if((d-14)%60===0&&!(course.zone===9&&tunnel(d))){
    const g=group(d,(w+1.3)*s)
    box(g,0x183154,0,2.6,0,.08,5.2,.08)
    const fabric=course.zone===9?(s>0?0x12685c:0xb53f1c):(s>0?0x00edff:0xff125c)
    box(g,fabric,s*.57,3.45,0,1.12,3.5,.07)
    for(let j=0;j<3;j++)box(g,0xffffff,s*.57,3+j*.37,.05,.84,.16,.03).rotation.z=.34
   }
  }
 }
 if(course.zone===0)for(const d of [38,136,2705,2745]){
  const g=group(d,23),h=14+rand()*6
  shape(g,new T.CylinderGeometry(.31,.82,h+4,10),0xffffff,0,h/2-2,0)
  const rotor=new T.Group()
  rotor.position.copy(g.position);rotor.position.y+=h;rotor.rotation.y=g.rotation.y-.65
  scene.add(rotor);rotors.push(rotor)
  for(let j=0;j<3;j++){
   const arm=new T.Group();rotor.add(arm);arm.rotation.z=j*Math.PI*2/3
   box(arm,0xffffff,0,4,.85,.58,8,.27)
   box(arm,0xff1660,0,8,.85,.58,.86,.27)
  }
  shape(rotor,new T.SphereGeometry(.8,8,6),0xf0ffff,0,0,.9)
 }
 details(group,shape,rand,scene,model,local)
 const draw=finish()
 return (dt,d,camera)=>{return formaMotion.windmill(dt,d,camera,draw,rotors)}
}


function details(group,shape,rand,scene,model,placeLocal){
 const lamps=[],pools=[]
 function lights(points,vertical){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff5dc');g.addColorStop(.21,'#ffd89970');g.addColorStop(1,'#ffb07000')
  c.fillStyle=g;c.fillRect(0,0,64,64)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:vertical?.93:.22,depthWrite:false,blending:T.AdditiveBlending})
  const geo=new T.PlaneGeometry(vertical?3.7:8,vertical?2.4:12)
  if(!vertical)geo.rotateX(-Math.PI/2)
  const batch=new T.InstancedMesh(geo,mat,points.length)
  points.forEach(({p,q,up},i)=>{
   p.addScaledVector(up,vertical?6.73:.055)
   batch.setMatrixAt(i,new T.Matrix4().makeRotationFromQuaternion(q).setPosition(p))
  })
  scene.add(batch)
 }
 const metal=0x465269,white=0xf5f2dc
 function cabin(g){
  box(g,0x844732,0,1.1,0,5,4.6,7)
  for(const s of [-1,1]){
   box(g,white,s*1.45,4.05,0,3.8,.46,8).rotation.z=-s*.48
   for(const z of [-2,1.7]){
    box(g,0x372b36,2.52,2,z,.2,1.55,1.55)
    box(g,0xffd385,2.64,2,z,.1,1.2,1.2)
    box(g,metal,2.71,2,z,.07,1.24,.08)
   }
  }
  box(g,0x563330,0,3.37,0,5.4,.28,7.36)
  box(g,white,-1,6,2,.87,.24,.89)
  for(const z of [-2,1.7])box(g,white,2.68,1.22,z,.42,.14,1.86)
  box(g,metal,-1,4.7,2,.63,2.5,.65)
  box(g,0xbb7449,0,1.4,3.52,1.4,2.8,.12)
 }
 function cactus(g){
  const h=2+rand()*2.2
  g.rotation.y+=.55+Math.sin(h*4)*.68
  if(model(g,'Mesa Flowering Cactus',-.18,1,h/3.4,1)){rand();rand();return}
  for(const s of [-1,1]){
   const y=h*(.34+rand()*.32)
   box(g,0x387454,s*.36,y,0,.8,.32,.32)
   shape(g,new T.CylinderGeometry(.16,.21,1.2,6),0x529253,s*.7,y+.45,0)
   shape(g,new T.IcosahedronGeometry(.18),0x8db748,s*.7,y+1.04,0)
   if(s===1)shape(g,new T.IcosahedronGeometry(.14),0xff485c,s*.7,y+1.23,0)
  }
  shape(g,new T.IcosahedronGeometry(.27),0x84b448,0,h,0)
  shape(g,new T.CylinderGeometry(.25,.33,h+1,7),0x488358,0,(h-1)/2,0)
 }
 function boat(g){
  box(g,white,0,-1.92,0,2.6,.9,6)
  box(g,0x155f8b,0,-1.45,0,2.62,.25,6)
  box(g,white,0,2,0,.1,7,.1)
  for(const side of [-1,1]){
   const geo=new T.BufferGeometry()
   const pts=[0,-1,side*.15,0,-1,side*2.7,0,5,side*.15]
   geo.setAttribute('position',new T.Float32BufferAttribute([...pts,...pts.slice(6),...pts.slice(3,6),...pts.slice(0,3)],3))
   geo.computeVertexNormals()
   shape(g,geo,side===1?white:0xff643f,0,0,0)
  }
 }
 function port(d,i){
  const dock=group(d,-18)
  for(let k=0;k<1+Math.floor(rand()*3);k++){
   const y=1.35+k*2.7
   if(placeLocal(dock,'Dock Freight Container',0,y-1.3,0,Math.PI/2,2.2,1.33,1.8))continue
   box(dock,[0xbb4842,0x219d9c,0x35467a,0xe68c47][(i+k)%4],0,y,0,4,2.6,10)
   for(const side of [-1,1]){
    box(dock,metal,side*1.83,y,5.03,.22,2.6,.12)
    box(dock,0xd3cfc0,side*.54,y,5.07,.08,2.27,.09)
   }
   box(dock,white,2.1,y+.52,3.4,.1,.54,1.48)
   for(let z=-4;z<=4;z++)box(dock,metal,2.02,y,z,.1,2.5,.12)
  }
  if(i%3===0){
   const g=group(d,24)
   if(!model(g,'Dock Floating Crane',-2.55)){
    box(g,0x39435e,0,-1.55,0,14,2,26)
    for(const s of [-1,1]){
     box(g,0xf98428,s*4,7,0,1,16,1)
     box(g,0xf98428,s*2,17,0,.65,6,.65).rotation.z=s*.62
    }
    box(g,0xffa43a,1,15,0,18,1,1)
    box(g,metal,-6.2,15.92,0,3.4,1.5,2.32)
    box(g,0xffcb53,3.1,13.45,0,2.1,2.16,2.3)
    box(g,0x253552,3.1,13.73,0,2.2,1.05,2.38)
    for(const z of [-1.6,1.6])box(g,metal,6,11,z,.13,8,.13)
    box(g,0x32b4cd,6,6,0,3,2,5)
    box(g,0xff394a,0,19.65,0,.48,.45,.5)
   }
  }
  if(i%3!==0)return
  const tower=group(d,-32-rand()*20),h=10+rand()*34
  if(model(tower,'Dock Night Offices',-4,1,(h+4)/30,1)){
   for(let y=4;y<h;y+=3)rand()
   return
  }
  box(tower,0x20243d,0,h/2-2,0,13,h+4,15)
  for(let y=4;y<h;y+=3){
   const tint=rand()>.5?0x71caf5:0xffac63
   box(tower,tint,6.53,y,0,.06,.65,11)
   box(tower,tint,0,y,7.53,10,.65,.06)
  }
 }
 for(let d=9,i=0;d<length;d+=17,i++){
  if(interior(d)||inSector(d)||forked(d)||gap(d)||crossingBank(d))continue
  const zone=biome(d)
  if(zone===4&&d>310&&i%5!==2&&!course.rails.some(t=>Math.abs(stations(t)-d)<18))port(d,i)
  if((zone===0||zone===5)&&waterfront(d)&&i%3===1){
   const sail=group(d,22+rand()*20)
   // Moor beyond the eastern jet ski turn and the dolphin jumps.
   if(course.id==='coast2'&&d>2100&&d<2210)sail.position.z=164
   sail.position.y=0;sail.rotation.y+=.45+rand()*.65
   if(zone===0&&!model(sail,'Coast Day Sailer',-2.37,1,1,1,Math.PI/2))boat(sail)
  }
  for(const s of [-1,1]){
   const g=group(d,s*(10.55+widening(d)))
   // Reflectors, striped safety blocks and marker lights.
   box(g,white,0,.53,0,.18,1.28,.25)
   box(g,metal,0,.86,0,.19,.33,.26)
   box(g,s<0?0xff4924:0xffde74,0,.86,.14,.15,.15,.05)
   if(zone===4||zone!==6&&zone!==10&&i%9===3&&!(zone===9&&tunnel(d))){
    if(zone===4){
     lamps.push(point(d,s*(9.2+widening(d))))
     pools.push(point(d,s*7.9))
     if(placeLocal(g,'Port Mast Light',-s*.46,-.08,0,s>0?Math.PI:0))continue
    }
    box(g,metal,s*.5,.53,0,.39,1.35,.39)
    box(g,metal,-s*1.35,6.91,0,1.02,.21,.56)
    box(g,metal,s*.5,3.4,0,.16,7,.16)
    box(g,metal,-s*.55,6.9,0,2.3,.15,.18)
    box(g,0xfff1b5,-s*1.35,6.78,0,.85,.13,.43)
   }
   if(zone>=4||waterfront(d)&&s===1)continue
   if(s<0&&d<310)continue
   if(zone===1&&i%5===(s===1?2:0)){
    const home=group(d,s*16)
    if(s===1)home.rotation.y+=Math.PI
    if(!model(home,'Glacier Snow Cabin',-.18))cabin(home)
   }
   if(zone===2)cactus(group(d,s*(12+widening(d)+rand()*1.5)))
   if(zone<=1&&i%4!==3){
    // Share endpoints across sections, following the grade and widening of the road.
    const fence=group(d,s*(12.3+widening(d)))
    const local=offset=>{
     const x=s*(12.3+widening(d+offset))+(s>0?extraWidth(d+offset):0)
     return fence.worldToLocal(point(d+offset,x).p)
    }
    let start=local(-8.5)
    for(const offset of [0,8.5]){
     const end=local(offset),delta=end.clone().sub(start)
     const mid=start.clone().lerp(end,.5),span=delta.length()
     if(zone===1){
      // Align both posts with the original endpoints even on steep grades.
      const centre=fence.localToWorld(mid.clone())
      const edge=delta.clone().applyQuaternion(fence.quaternion)
      const yaw=Math.atan2(-edge.z,edge.x),tilt=Math.asin(edge.y/span)
      const frame=new T.Object3D()
      frame.position.copy(centre);frame.rotation.set(0,yaw,tilt,'YXZ')
      if(placeLocal(frame,'Alpine Rail Fence',0,-.17,0,0,span/8.82)){
       start=end
       continue
      }
     }
     box(fence,0x785239,start.x,start.y+.45,start.z,.21,2,.21)
     delta.normalize()
     for(const y of [.5,1.15]){
      const rail=box(fence,0xa17a50,mid.x,mid.y+y,mid.z,.15,.18,span)
      rail.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),delta)
     }
     start=end
    }
    if((i%4===2||inSector(d+17)||d+17>=length||s>0&&waterfront(d+17))&&fence.children.length)box(fence,0x785239,start.x,start.y+.45,start.z,.21,2,.21)
   }
   for(let j=0;j<4;j++){
    const rock=shape(g,new T.IcosahedronGeometry(.51),zone===1?0xeaf5ff:zone===2?0xa64e32:0x619339,s*(.9+rand()*2.2),.04,rand()*13-6)
    rock.rotation.y=j*2.4
    rock.scale.set(.55+rand(),.35+rand(),1.3)
   }
  }
 }
 if(lamps.length){lights(lamps,true);lights(pools,false)}
}
