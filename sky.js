import {themesById} from './expansion-colors.js'
import {earth} from './earth.js'
import * as T from 'three'
import {course} from './route.js'
const panorama=document.createElement('canvas'),W=8192,H=1500
panorama.width=W;panorama.height=H
const c=panorama.getContext('2d')
function drawSky(){
let seed=714
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function poly(color,...pts){
 c.fillStyle=color;c.beginPath()
 for(const [x,y] of pts)c.lineTo(x,y)
 c.fill()
}
const sky=c.createLinearGradient(0,100,0,1000)
const palettes={
 sole:['#133e88','#168fd1','#67d3ef','#ffe4b1','#ffb77d'],
 moon:['#01020a','#030514','#080b20','#141930','#404660'],
 hawaii:['#0953bf','#0b9af7','#39dced','#a7f6fc','#fffae5'],
 savanna:['#473980','#a86087','#ff8854','#ffcb68','#ffefc9'],
 dubai:['#355d9f','#568dc2','#f6a778','#ffc879','#fff3bd'],
 sakura:['#4054a0','#898edb','#f4accc','#ffd1dd','#fff3dd'],
 lava:['#120d25','#33203b','#8d2b37','#ef5130','#ffab48'],
 coast2:['#104baf','#248cec','#67c9f8','#b6ecff','#edffff'],
 alpine:['#255893','#528fca','#92c5ef','#d2ecff','#fffaff'],
 mesa:['#426aa9','#779fd3','#ffc198','#ffdfab','#fff2c8'],
 port:['#080c28','#111947','#363568','#98598c','#ff947e']
}
;(palettes[course.id]??themesById[course.id].sky).forEach((v,i)=>sky.addColorStop(i/4,v))
c.fillStyle=sky;c.fillRect(0,0,W,H)
if(course.zone===15){
 for(let i=0;i<165;i++){const x=rand()*W;poly("#8fffee11",[x,0],[x+65,0],[x+380,970])}
}else if(course.zone===10||course.zone===13){
 for(let i=0;i<4800;i++){
  c.fillStyle=i%5?'#ddeaff99':'#ffffff'
  const r=.5+rand()**5*2
  c.fillRect(rand()*W,rand()*940,r,r)
 }
 if(course.zone===10)earth(c,435,642,155,178)
}else if(course.id==='rio'){
 const x=W*.884,y=637
 for(const u of [x,x-W]){
  const glow=c.createRadialGradient(u,y,53,u,y,1130)
  for(const [t,col] of [[0,'#fffbc1'],[.11,'#ffcb60da'],[.37,'#ff883e94'],[1,'#ff4c7200']])glow.addColorStop(t,col)
  c.fillStyle=glow;c.fillRect(u-1130,0,2260,1000)
 }
 c.fillStyle='#fffee1';c.beginPath();c.ellipse(x,y,74,87,0,0,Math.PI*2);c.fill()
 for(let i=0;i<80;i++){
  const u=rand()*W,v=200+rand()*638,w=60+rand()*385
  if(Math.abs(x-u)<w+70&&Math.abs(v-y)<54)continue
  for(let j=0;j<8;j++){
   const a=rand(),h=rand()*w*.088*Math.sin(a*Math.PI)
   c.fillStyle=j%3?'#7936742b':'#ffce9577'
   c.beginPath();c.ellipse(u+w*a,v-h,w*.26,h+1,.012,0,7);c.fill()
  }
 }
}else{
const sun=c.createRadialGradient(4210,735,32,4210,735,200)
sun.addColorStop(0,'#ffffe4');sun.addColorStop(.03,'#fffbd885');sun.addColorStop(1,'#fffae000')
c.fillStyle=sun;c.fillRect(3965,445,490,490)
for(let i=0;i<40;i++){
 const x=rand()*W,y=530+rand()*380,w=65+rand()*310
 for(let j=0;j<12;j++){
  const t=rand(),h=rand()*w*.18*Math.sin(t*Math.PI)
  c.fillStyle=course.zone===4?'#dab2ef16':'#edffff70';c.beginPath();c.ellipse(x+w*t,y-h*.45,w*.165,h*.65+1,0,0,7);c.fill()
 }
}
}
c.save();c.translate(0,1000);c.scale(1,course.zone===1?.53:course.zone===4?.18:.38);c.translate(0,-1000)
c.globalAlpha=.72
for(let layer=0;layer<3;layer++){
 const colors=course.zone===15?['#08516a','#07385b','#106c7b']:course.zone===13?['#391f49','#271337','#512650']:course.zone===10?['#72768f','#34384f','#9da0b4']:course.zone===9?['#be6645','#8c4751','#e79552']:course.zone===8?['#1a9581','#096f72','#4fbea0']:course.zone===7?['#512338','#32192b','#c24633']:course.zone===5?['#d19367','#b07c64','#f0b879']:course.zone===2?['#c57661','#ab6157','#edaa74']:course.zone===4?['#423759','#342d52','#695379']:[['#6eb8ee','#4289d7','#9edff7'],['#287ecb','#2757af','#45b4e1'],['#099e99','#056489','#27c494']][layer]
 if(course.id==='cairo')colors.splice(0,3,'#da9e6d','#c47c52','#efbd84')
 if(course.id==='rio')colors.splice(0,3,...[['#90528b','#a84b79','#ed8880'],['#645681','#85446d','#da7168'],['#594c77','#674262','#ca6d70']][layer])
 for(let i=0;i<40;i++){
  const x=i*W/40+rand()*96,h=(230+rand()*188)*(1-layer*.30),w=h*(1.15+rand()*.65)
  for(const a of [x,x-W,x+W]){
   if(a<-w||a>W+w)continue
   const top=[a,1000-h],base=[a-w*.14,1020]
   for(let s of [-1,1]){
    let prev=top
    for(let j=1;j<=10;j++){
     const next=[a+s*w*j/10,1000-h*(1-j/10)+(rand()-.5)*h*.14]
     poly(colors[s>0?1:0],prev,next,base)
     if(j%3===0)poly(colors[2],prev,next,[a+s*w*j*.043,1000-h*.21])
     prev=next
    }
    if(course.zone===1&&layer<2&&h>213)poly(s>0?'#b8e3ff':'#f3ffff',top,[a+s*w*.32,1000-h*.64],[a+s*w*.16,1000-h*.73],[a+s*w*.19,1000-h*.62],[a+s*w*.065,1000-h*.82],[a-w*.04,1000-h*.68])
   }
  }
 }
}
c.restore()
const haze=c.createLinearGradient(0,810,0,1005)
const tint='#'+course.fog.toString(16).padStart(6,'0')
haze.addColorStop(0,tint+'00');haze.addColorStop(1,tint+'da')
c.fillStyle=haze;c.fillRect(0,810,W,190)
c.fillStyle=tint;c.fillRect(0,1000,W,500)
}
export function sunset(sun,ambient){
 sun.position.set(-6.65,3.8,-7.46)
 sun.color.setHex(0xffaa64);sun.intensity=2.78
 ambient.color.setHex(0xffdfed);ambient.groundColor.setHex(0x9a9fef)
 ambient.intensity=1.61
}
export const nightfall=time=>T.MathUtils.smoothstep(time,9,33)
export function paint(scene){
 drawSky()
 const map=new T.CanvasTexture(panorama)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=T.RepeatWrapping
 const geo=new T.SphereGeometry(412,128,96)
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,.75-uv.getX(i),1/3+(uv.getY(i)-.5)*Math.PI*1.03)
 }
 const dome=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false}))
 dome.renderOrder=-10
 scene.add(dome)
 const dusk=new T.Color(0x413584),day=new T.Color(0xffffff)
 return (camera,time=0)=>{
  dome.position.copy(camera.position)
  if(course.zone===0)dome.material.color.lerpColors(day,dusk,nightfall(time))
 }
}
