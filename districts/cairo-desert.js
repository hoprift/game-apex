import {point,halfWidth,narrowing} from '../route.js'
import {formaActor} from '../sole-forma.js'
import {oasis,oasisRadius,nileDistance} from '../cairo-terrain.js'

const {PI,cos,sin}=Math
const paint=[0xffbf79,0xfffcde,0x71dfe4,0xff9275,0xffdb55,0xb7e6ff]
export function westernDesert({scene,place,heightAt,clear}){
 let seed=1786
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const plots=[]
 function ground(name,x,z,yaw=0,s=1,sink=0,tint,h=s){
  place('Cairo '+name,x,heightAt(x,z)-sink,z,yaw,s,h,s,tint)
 }
 function reserve(x,z,r){
  if(!clear(x,z,r)||nileDistance(x,z)<22||oasisRadius(x,z)<1.02+r/67||
    plots.some(([a,b,w])=>(x-a)**2+(z-b)**2<(w+r)**2))return false
  plots.push([x,z,r])
  return true
 }
 // The raised shoulders follow the banking of the asphalt on the dune climb.
 function verge(d,side,name,offset=3,s=1,tint,rot=0){
  const {p,angle}=point(d,side*(halfWidth-narrowing(d)+offset))
  const y=Math.max(heightAt(p.x,p.z),p.y-.09)
  place('Cairo '+name,p.x,y,p.z,angle-side*PI/2+rot,s,s,s,tint)
 }
 // Painted compounds and pigeon houses climb away from the roadside market.
 for(const side of [-1,1])for(const [start,end] of [[3224,3450],[4045,4135],[4305,4425]]){
  for(let row=0;row<2;row++)for(let d=start+row*11;d<end;d+=19+rand()*5){
   const {p,angle}=point(d,side*(36+row*21+rand()*3))
   if(!reserve(p.x,p.z,9))continue
   const tower=rand()<.22,s=.86+rand()*.36
   const yaw=angle-side*PI/2
   const y=Math.min(...[-5,5].flatMap(a=>[-5,5].map(b=>heightAt(p.x+a,p.z+b))))
   place(tower?'Cairo Dovecote':'Cairo Nubian House',p.x,y-.32,p.z,yaw,s,s*(1+rand()*.24),s,paint[Math.floor(rand()*paint.length)])
   const q=point(d+6,side*(29+row*21)).p
   if(oasisRadius(q.x,q.z)>1.05)ground('Date Palm',q.x,q.z,d,.83+rand()*.41,.35)
  }
 }
 for(const d of [3257,3326,3414,4064,4130,4334,4396]){
  const {p,angle}=point(d)
  place('Cairo Bunting',p.x,p.y-.5,p.z,angle,1.08,1.22,1)
 }
 // The wind-cut rock faces are concentrated at the hairpin and outside the high ridge.
 for(const [a,b,side] of [[3190,3250,-1],[3445,3625,1],[3460,3545,-1],[3630,4010,-1],[4140,4290,-1],[4415,4480,1]]){
  for(let d=a;d<b;d+=13+rand()*13){
   const {p,angle}=point(d,side*(27+rand()*14))
   const scale=.75+rand()*.91
   if(!reserve(p.x,p.z,scale*7))continue
   const h=scale*(.67+rand()*.81)
   const tint=[0xffe9c5,0xf6c999,0xffffff][Math.floor(d)%3]
   place('Cairo Sandstone Stack',p.x,heightAt(p.x,p.z)-3.4,p.z,angle+sin(d),scale*1.23,h,scale,tint)
   for(let j=0;j<4;j++){
    const u=rand()*PI*2,r=scale*(5+rand()*5)
    const x=p.x+cos(u)*r,z=p.z+sin(u)*r
    if(clear(x,z,3))ground('Sandstone Stack',x,z,u,.34+rand()*.42,1.45,0xffdeb2,h*(.16+rand()*.41))
   }
  }
 }
 // A row of standards leads to the crest. Keep the inside gaps open to the oasis.
 for(let d=3192;d<4470;d+=16){
  for(const side of [-1,1]){
   const village=d<3440||d>4030&&d<4140||d>4300
   const ridge=d>3600&&d<4030
   if(ridge&&((d-3192)%32===0||side<0))
    verge(d,side,'Desert Standard',3.3,1.16,side<0?0xffba70:0xffffff,side*1.24)
   if(!village){
    for(let i=0;i<3;i++)verge(d+rand()*6,side,'Desert Grass',4.7+rand()*1.7,.75+rand()*.9)
   }
   if(village||ridge&&d>3780&&d<3960||d>4160&&d<4280){
    verge(d+2,side,rand()<.7?'Visitors':'Spectator',1.9,1.12,paint[Math.floor(rand()*paint.length)])
    if(rand()<.48)verge(d+6,side,'Spectator',2,1.11)
    if(village&&rand()<.5)verge(d-2,side,'Lantern',1.95,1.28)
   }
  }
 }
 for(const [a,b,side] of [[3440,3530,1],[3610,3760,1],[3970,4040,1],[4150,4290,1]]){
  for(let d=a;d<b;d+=14){
   const {p,angle}=point(d,side*27)
   if(reserve(p.x,p.z,6))ground('Ruined Wall',p.x,p.z,angle+PI/2,.83,.88)
  }
 }
 // A shallow spring, surrounded by irregular groves and a watering place.
 const spring=formaActor('cairo',scene,'Cairo Oasis Spring',oasis.x,oasis.y,oasis.z)
 const clock={value:0}
 if(spring){
  const water=spring.levels[0].object.material
  water.onBeforeCompile=shader=>{
   shader.uniforms.oasisTime=clock
   shader.vertexShader='varying vec2 pool;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n pool=position.xz;')
   shader.fragmentShader='varying vec2 pool;uniform float oasisTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float ripple=sin(pool.x*.73+pool.y*.31+oasisTime*.8)+cos(pool.y*.49-oasisTime);
    float glint=sin(pool.y*3.1+ripple+oasisTime)+cos(pool.x*.85+ripple*.4-oasisTime*.43);
    diffuseColor.rgb+=vec3(.008,.04,.05)*ripple+vec3(.58,.8,.86)*smoothstep(1.91,2.,glint);
   `)
  }
 }
 function bank(a,r){
  return [oasis.x+76*r*cos(a),oasis.z+67*r*sin(a)]
 }
 for(let i=0;i<92;i++){
  const a=2*PI*i/92,grove=cos(5*a)+.46*sin(8*a)
  if(grove>-.4){
   ground('Papyrus',...bank(a,.86),a,1.1+rand()*.6,.22)
   const [x,z]=bank(a,.76+rand()*.044)
   place('Cairo Lotus',x,oasis.y+.07,z,a,1.8,1.35,1.8)
   if(i%4===0)ground('Nile Heron',...bank(a+.035,.89),-a-PI/2,1.55)
  }
  if(grove<-.6)continue
  const [x,z]=bank(a,1+rand()*.15)
  if(!reserve(x,z,2))continue
  ground('Date Palm',x,z,i,1.02+rand()*.72,.4)
  if(i%2===0)ground('Nile Fig',...bank(a+.04,1.01),a,.67,.24)
 }
 for(const a of [.62,1.83,3.03,4.55,5.63]){
  const [x,z]=bank(a,1.19)
  if(reserve(x,z,7)){
   ground('Desert Pavilion',x,z,-a-PI/2,1.15,.42)
   ground('Vendor',...bank(a,1.11),-a-PI/2,1.21)
   ground('Clay Jars',...bank(a+.056,1.12),a,1.25)
  }
  for(let i=0;i<4;i++)ground('Dromedary',...bank(a+i*.062-.085,.94+rand()*.055),-a-PI/2+rand()*.46,1.23)
 }
 // Falcons bank over the rocks, pigeons wheel above the village dovecotes.
 const birds=[]
 for(const [x,z,y,r,n] of [[239,275,26,23,10],[102,164,28,40,3],[-56,421,47,51,3],[-120,323,25,61,3],[-178,231,25,24,9]]){
  const flock=n>3
  const first=formaActor('cairo',scene,flock?'Cairo Pigeon':'Cairo Desert Falcon')
  if(!first)continue
  for(let i=0;i<n;i++){
   const bird=i?first.clone():first
   if(i)scene.add(bird)
   bird.scale.setScalar(flock?1.86:1.04)
   const radius=r+rand()*9,phase=i*(flock?.19:2.09)
   birds.push(t=>{
    const a=phase+t*(flock?.48:.29)
    bird.position.set(x+sin(a)*radius,y+i*.7+sin(2*a)*3,z+cos(a)*radius)
    bird.rotation.set(-.12*cos(2*a),a+PI/2,.31+.19*sin(a*3),'YXZ')
   })
  }
 }
 return t=>{clock.value=t;for(const fly of birds)fly(t)}
}
