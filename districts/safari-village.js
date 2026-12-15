import * as T from 'three'
import {point} from '../route.js'
import {massifAt} from './safari-terrain.js'
import {waterDistance,waterLevel} from '../safari-terrain.js'

// Each clearing faces a road approach. The lake pier extends north from the bank.
const camps=[
 [794,-66,0],[907,7,4452],[524,-338,765],[103,126,1899],
 [500,288,2688],[824,304,3519],[767,-374,480],[362,-324,960],
 [185,290,2340],[553,286,3240],[1002,540,3850],[886,81,4380]
]
export function reserve(x,z){
 return camps.some(([u,v])=>(x-u)**2+(z-v)**2<43**2)||Math.abs(x-690)<12&&z>160&&z<211
}


const oak=0x5b3529,wood=0x97552e,reed=0xc5843e,sun=0xf1ba60,cream=0xffe6af,ink=0x212933
const colors=[0xbf532a,0x23665c,0xe5a233,0x406d8a]
const sides=[-1,1]
function frame(put,x,y,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 return (color,u,v,w,a,b,d,kind='box',rot=0,tilt=0)=>
  put(color,x+u*c+w*s,y+v,z+w*c-u*s,a,b,d,yaw+rot,kind,tilt)
}
function visitor(p,x,y,z,i,waves=false){
 const skin=i%2?0x864432:0x5c3122
 for(const s of sides){
  p(ink,x+s*.126,y+.4,z,.18,.79,.22)
  if(!waves||s<0)p(skin,x+s*.292,y+1,z,.13,.61,.16,'cylinder',0,s*.14)
 }
 p(colors[i%4],x,y+1.04,z,.52,.76,.35,'cylinder')
 p(skin,x,y+1.58,z,.42,.49,.43,'tree')
 p(sun,x,y+1.8,z,.67,.06,.65,'cylinder')
 p(reed,x,y+1.9,z,.43,.22,.44,'cylinder')
}
function rondavel(p,i){
 const dye=colors[i%4]
 p(wood,0,-1.7,0,9.3,3.8,9.3,'cylinder')
 p(cream,0,2.1,0,8.7,4.2,8.7,'cylinder')
 p(dye,0,.68,0,8.82,1,8.82,'cylinder')
 p(dye,0,3.54,0,8.8,.89,8.8,'cylinder')
 p(oak,0,4.15,0,11.9,.26,11.9,'cylinder')
 p(i%2?reed:0xa4622b,0,6.65,0,12.7,5,12.7,'cone')
 p(i%2?sun:reed,0,7.53,0,8.64,3.43,8.64,'cone')
 p(ink,0,9.15,0,.49,.67,.49,'cylinder')
 for(let j=0;j<10;j++){
  const a=2*Math.PI*j/10+Math.PI/10,x=Math.sin(a),z=Math.cos(a)
  p(cream,4.23*x,3.54,4.23*z,.55,.55,.13,'box',a,Math.PI/4)
  const door=j===0
  if(j%2)continue
  p(oak,4.19*x,door?1.54:2.17,4.19*z,1.67,door?2.91:1.55,.28,'box',a)
  p(ink,4.35*x,door?1.5:2.17,4.35*z,1.36,door?2.65:1.26,.15,'box',a)
  if(!door)p(sun,4.46*x,2.17,4.46*z,.12,1.35,.13,'box',a)
 }
 p(wood,1.5,.1,4.94,2.6,.5,1.57,'box',.31)
}
function lodge(p,i,waves){
 const accent=colors[i%4]
 p(oak,0,-1.43,-1,13.2,4.8,7.2)
 p(cream,0,3.34,-1,13,4.8,7)
 p(accent,0,1.55,-1,13.14,1.4,7.16)
 for(const s of sides){
  p(wood,0,6.58,s*2.83,6.6,.35,15.75,'box',Math.PI/2,.39*s)
  p(reed,0,6.84,s*2.83,6.8,.39,15.85,'box',Math.PI/2,.39*s)
  for(const z of [-3,.6])p(ink,s*6.53,3.7,z,.12,1.83,2)
  p(ink,3.82*s,3.53,2.56,3.7,2.37,.19)
  for(const t of [-1,0,1])p(wood,3.82*s+t,3.53,2.69,.13,2.42,.15)
 }
 p(accent,0,8.18,0,16,.47,.49)
 for(let j=0;j<6;j++)p(oak,0,5.8+j*.36,0,13,.4,10.45-j*1.74)
 p(oak,0,2.88,2.61,2.2,3.77,.25)
 p(ink,0,2.78,2.77,1.83,3.54,.21)
 p(wood,0,1,4.22,15,.39,3.74)
 for(let j=-3;j<=3;j++){
  const x=j*2.39
  if(!j)continue
  p(oak,x,.52,5.75,.28,10,.29)
  p(sun,x,2.43,5.75,.33,.2,.34)
  p(wood,x-Math.sign(j)*.44,2.19,5.78,1.95,.16,.17)
 }
 for(let j=0;j<5;j++)p(wood,0,.79-.28*j,6.15+j*.56,3.15,.74,.62)
 visitor(p,-3,1.18,4.75,i)
 visitor(p,-3.97,1.18,4.31,i+1)
 visitor(p,2.79,1.18,4.86,i+2,waves)
}
function deck(p,i,waves){
 for(const s of sides){
  for(const t of sides){
   p(oak,s*2.75,4.89,t*2.75,.4,18,.4)
   p(wood,s*2.75,4.78,t*1.1,.23,8,.28,'box',Math.PI/2,t*.47)
  }
  p(wood,s*3,10.48,0,.24,.25,6.25)
  p(wood,0,10.48,s*3,6.25,.25,.24)
 }
 p(wood,0,9.1,0,7,.55,7)
 p(reed,0,15.39,0,8.6,4.1,8.6,'roof')
 p(sun,0,16.18,0,5.77,2.85,5.77,'roof')
 for(let j=0;j<19;j++)p(wood,0,.15+j*.5,-3.14,1.7,.12,.19)
 for(const s of sides)p(oak,s*.84,4.57,-3.14,.16,9.4,.16)
 visitor(p,1.2,9.38,1.91,i,waves)
 visitor(p,-1.2,9.38,1.91,i+2)
}
function market(p,i){
 p(wood,0,-1.92,.76,7.8,3.8,5.15)
 for(const s of sides)for(const t of sides)p(oak,s*2.87,.07,t*1.57,.18,6.61,.18)
 for(let j=-4;j<=4;j++){
  const paint=j%2?cream:colors[i%4]
  p(paint,j*.76,3.37,0,.78,.26,4.17)
  p(paint,j*.76,3.04,2,.77,.57,.17)
 }
 p(wood,0,.12,1,5.87,1.93,1.19)
 p(oak,0,1.04,1,6.15,.21,1.35)
 for(let j=-2;j<=2;j++){
  p(reed,j*1.1,1.21,1,.97,.28,.97)
  for(let k=0;k<4;k++)p([0xffae0a,0xe84c32,0x84a339][(j+2)%3],j*1.1+.23*(k%2?1:-1),1.42,1+(k>1?.21:-.21),.48,.46,.49,'tree')
 }
 visitor(p,.42,0,-.31,i)
 visitor(p,-1.49,0,2.48,i+1)
}
function jetty(p,i,asset=()=>false){
 if(!asset('Lake Jetty Section',0,-.8,2,2,1.65,1.92)){
  for(let j=0;j<=32;j++){
   p(j%2?reed:wood,0,0,j,3.93,.36,.95)
   if(j%4)continue
   for(const s of sides){
    p(oak,s*1.75,-5,j,.34,13,.34,'cylinder')
    p(cream,s*1.75,1.42,j,.37,.24,.37,'cylinder')
    if(j)p(wood,s*1.75,1.05,j-2,.16,.17,4)
   }
  }
 }else for(let j=6;j<32;j+=4)asset('Lake Jetty Section',0,-.8,j,2,1.65,1.92)
 p(wood,0,0,34,11,.48,5)
 if(!asset('Safari Jetty Visitor',-3,.24,33))visitor(p,-3,.24,33,i)
 if(!asset('Safari Jetty Visitor',1,.24,34))visitor(p,1,.24,34,i+1)
 for(const s of sides){
  if(asset('Safari Lake Dinghy',s*3,-1.81,38))continue
  p(colors[i%4],s*3,-1.23,38,5.9,1.16,1.88,'tree',s*.06)
  p(cream,s*3,-.88,38,4.9,.24,1.31,'tree',s*.06)
 }
}
const models={lodge,rondavel,deck,market,jetty}
export function villageProp(name){
 const g=new T.Group()
 const forms={tree:new T.IcosahedronGeometry(.5),box:new T.BoxGeometry(),cone:new T.ConeGeometry(.5,1,8),cylinder:new T.CylinderGeometry(.5,.5,1,10),roof:new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(Math.PI/4)}
 models[name]((color,x,y,z,w,h,d,kind='box',yaw=0,tilt=0)=>{
  if(name!=='jetty'&&y-h/2<0){const top=y+h/2;if(top<=0)return;h=top;y=h/2}
  const part=new T.Mesh(forms[kind],new T.MeshLambertMaterial({color,flatShading:true}))
  part.scale.set(w,h,d);part.rotation.set(0,yaw,tilt,'YXZ')
  part.position.set(x,y,z);g.add(part)
 },1)
 return g
}

export default function village({put,scene,clear,heightAt,place:asset=()=>false}){
 const buildings=new Map([[lodge,'Savanna Lodge'],[deck,'Savanna Lookout'],[market,'Safari Fruit Stall'],[rondavel,'Safari Rondavel']])
 const plots=[],waves=[]
 for(const [i,[cx,cz,d]] of camps.entries()){
  const {p}=point(d)
  const a=Math.atan2(p.x-cx,p.z-cz),c=Math.cos(a),s=Math.sin(a)
  function place(model,u,v,r,k){
   const x=cx+c*u+s*v,z=cz-s*u+c*v
   if(massifAt(x,z,r+4)||waterDistance(x,z)<r+4||!clear(x,z,r+1))return
   if(plots.some(([X,Z,R])=>Math.hypot(X-x,Z-z)<r+R+.6))return
   let top=-Infinity,bottom=Infinity
   for(const du of [-.8,0,.8])for(const dv of [-.8,0,.8]){
    const h=heightAt(x+r*du,z+r*dv)
    top=Math.max(h,top);bottom=Math.min(h,bottom)
   }
   if(top-bottom>(model===deck?5:3.5))return
   const y=model===market?top+.05:top-.35
   plots.push([x,z,r])
   const yaw=a-.023*u,local=frame(put,x,y,z,yaw)
   const tower=model===deck
   const built=asset(buildings.get(model),x,y,z,yaw,tower?1.22:1,tower?1.6:1,tower?1.22:1)
   if(!built)model(local,i+k,true)
   else{
    // Extend the trimmed library foundations down to the low side of the plot.
    const depth=Math.max(.15,y-bottom+.1)
    if(tower){
     for(const a of sides)for(const b of sides)local(oak,a*2.37,-depth/2,b*2.37,.46,depth+.3,.46)
     visitor(local,1.2,8.79,1.91,i+k,true)
     visitor(local,-1.2,8.79,1.91,i+k+2)
    }else if(model===lodge){
     local(oak,0,-depth/2,-.39,13.2,depth+.1,9.68)
     visitor(local,2.79,1,3.54,i+k+2,true)
     visitor(local,-3,1,3.54,i+k)
    }else if(model===rondavel)local(wood,0,-depth/2,0,9.3,depth+.1,9.3,'cylinder')
    else{
     local(wood,0,-depth/2,0,6,depth,4)
     visitor(local,-1.49,0,1.8,i+k+1)
    }
   }
   if(model===lodge||tower){
    const U=tower?1.45:3.04,V=tower?(built?10.06:10.65):(built?2.28:2.46),W=tower?1.91:(built?3.54:4.86)
    waves.push([x+Math.cos(yaw)*U+Math.sin(yaw)*W,y+V,z+Math.cos(yaw)*W-Math.sin(yaw)*U,yaw,(i+k)%2])
   }
   if(model===market){
    local(oak,-3.66,1,1,.14,7,.14)
    local(colors[(i+2)%4],-3.66,3.54,1,.95,1.52,.11)
    local(sun,-3.66,3.54,1.07,.54,.54,.09,'box',0,.785)
   }
  }
  place(i%3===2?deck:lodge,0,0,i%3===2?6:11,0)
  place(market,-12,13,5,1)
  place(rondavel,20,3,7,2)
  place(rondavel,-22,-3,7,3)
  place(i%3===2?lodge:deck,7,-22,i%3===2?11:6,4)
  place(rondavel,-14,-22,7,5)
  place(market,12,15,5,6)
 }
 jetty(frame(put,690,waterLevel+1.23,200,Math.PI),1,(name,x,y,z,...scale)=>
  asset(name,690-x,waterLevel+1.23+y,200-z,Math.PI,...scale))
 if(!waves.length)return ()=>{}
 const arms=new T.InstancedMesh(new T.CylinderGeometry(.076,.092,.69,7).translate(0,.345,0),new T.MeshLambertMaterial({color:0x864432}),waves.length)
 arms.name='savanna/rangers'
 waves.forEach(([, , , ,light],i)=>arms.setColorAt(i,new T.Color(light?0xffffff:0xbcbbb5)))
 const t=new T.Object3D()
 function update(time){
  waves.forEach(([x,y,z,a],i)=>{
   t.position.set(x,y,z)
   t.rotation.set(.16,a,-.55+.47*Math.sin(time*4+i),'YXZ')
   t.updateMatrix()
   arms.setMatrixAt(i,t.matrix)
  })
  arms.instanceMatrix.needsUpdate=true
 }
 update(0);scene.add(arms)
 return update
}
