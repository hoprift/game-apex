import * as T from 'three'
import {car,halo} from './car.js'
import {axles} from './body.js'

import {courses} from './route.js'
import {paintPanorama} from './panorama.js'

export function createLobby(player){
 const solo=courses[Math.floor(Math.random()*courses.length)].id
 let backdrop=solo
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,150)
 const canvas=document.createElement('canvas'),background=new T.CanvasTexture(canvas)
 background.colorSpace=T.SRGBColorSpace;scene.background=background
 camera.position.set(0,10,40);camera.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xfffaff,0x939aff,2.1))
 for(const [x,y,z,tint] of [[4,7,5,0xffeee6],[-6,3,-4,0x55caff],[4,2,-6,0xff438c]]){
  const light=new T.DirectionalLight(tint,2.2);light.position.set(x,y,z);scene.add(light)
 }
 const slots=[],labels=document.getElementById('lineupLabels')
 let members=[],me,time=0,lastLook,lastSky
 const moves=new Map()
 function resetEmotes(){moves.clear()}
 function emote(move,id){
  if(members.length&&!members.some(p=>p.id===id))return
  moves.set(members.length?id:null,{move,start:performance.now()})
 }
 // Three soft pulses. The rear suspension follows the same curve 120 ms later.
 function bounce(seconds){
  const u=T.MathUtils.clamp(seconds/2.88,0,1)
  const fade=T.MathUtils.smoothstep(u,0,.12)*(1-T.MathUtils.smoothstep(u,.88,1))
  return fade*(.025-.085*Math.cos(6*Math.PI*u))
 }
 function animate(slot,yaw,now){
  const {model,shadow,id}=slot
  const action=moves.get(id)
  let pitch=0,roll=0,lift=0,travel=0,bodyPitch=0
  if(action){
   const t=Math.min(1,(now-action.start)/(action.move==='bounce'?3000:1800))
   const beat=Math.sin(Math.PI*t)
   if(action.move==='spin'){
    const u=T.MathUtils.smoothstep(t,.06,.94)
    yaw+=2*Math.PI*u
    lift=.66*4*u*(1-u)
    roll=.14*Math.sin(2*Math.PI*u)
   }else if(action.move==='wheelie'){
    pitch=.39*T.MathUtils.smoothstep(t,0,.24)*(1-T.MathUtils.smoothstep(t,.55,.84))
    pitch+=.04*beat**2*Math.sin(6*Math.PI*t)
    pitch=Math.max(0,pitch)
    lift=1.65*Math.sin(pitch)
   }else if(action.move==='bounce'){
    const front=bounce(t*3),rear=bounce(t*3-.12)
    const slope=(front-rear)/(axles[1]-axles[0])
    bodyPitch=Math.asin(slope)
    travel=front+axles[0]*slope
   }else if(action.move==='lowrider'){
    roll=.29*beat*Math.sin(4*Math.PI*t)
    lift=1.08*Math.abs(Math.sin(roll))
    yaw+=.13*beat*Math.sin(4*Math.PI*t)
   }
   if(t===1)moves.delete(id)
  }
  model.rotation.set(pitch,yaw,roll,'YXZ')
  model.position.y=lift
  model.userData.animate({showroom:true,travel,pitch:bodyPitch,distance:0,air:lift>0})
  for(const light of model.children)if(light.isSprite)light.position.y=.65+travel-light.position.z*Math.sin(bodyPitch)
  model.userData.shade.visible=false
  shadow.rotation.y=yaw
  shadow.children[0].material.opacity=1-lift*.85
 }
 function makeSlot(){
  const group=new T.Group(),model=car(0xf30935,true)
  group.add(model);scene.add(group)
  const base=new T.Mesh(new T.CylinderGeometry(2.94,3,.145,96),new T.MeshPhongMaterial({color:0x182446,shininess:30}))
  base.position.y=-.078;group.add(base)
  const rim=new T.MeshBasicMaterial()
  for(const [a,b,y] of [[2.88,2.94,0],[2.67,2.688,0],[2.97,3.015,-.119]]){
   const edge=new T.Mesh(new T.RingGeometry(a,b,100),rim)
   edge.rotation.x=-Math.PI/2;edge.position.y=y;group.add(edge)
  }
  for(const s of [-1,1])halo(model,0xfff9cd,s*.75,.65,-2.24,1.03,.47,.59)
  const label=document.createElement('div')
  labels.append(label)
  // Keep the contact shadow on the podium while the car jumps.
  const shadow=new T.Group(),shade=model.userData.shade.clone()
  shade.material=shade.material.clone()
  shadow.add(shade);group.add(shadow)
  return {group,model,rim,label,shadow}
 }
 function lineup(room,id,code){
  // The server generates a random six-character code shared by the party.
  let seed=0
  if(code)for(const char of code)seed=seed*31+char.charCodeAt(0)
  const next=code?courses[seed%courses.length].id:solo
  if(next!==backdrop){backdrop=next;lastSky=null}
  if(!room||!members.length)resetEmotes()
  me=id;members=room?.players??[];lastLook=null
  for(const key of moves.keys())if(!members.some(p=>p.id===key))moves.delete(key)
  const n=members.length||1
  while(slots.length<n)slots.push(makeSlot())
  slots.forEach((slot,i)=>{
   slot.group.visible=i<n
   slot.label.hidden=!members[i]
   const p=members[i]
   const mine=!p||p.id===me
   slot.rim.color.set(mine?0x5ffaff:0xff478d)
   if(!p){slot.id=null;return}
   if(slot.id!==p.id)slot.arrived=time
   slot.id=p.id
   slot.label.className=mine?'mine':''
   slot.label.textContent=(i===0?'★  ':'')+p.name+(mine?'  ·  DU':'')
   slot.model.userData.customize(mine?player.userData.options:p.car)
  })
 }
 lineup()
 function render(renderer,dt,phase=1){
  const sweep=(1-T.MathUtils.smoothstep(phase,0,.62))**2
  time+=dt
  const w=innerWidth,h=innerHeight,n=members.length||1
  const scale=Math.min(2,2400/w,1600/h)
  const W=Math.round(w*scale),H=Math.round(h*scale)
  const available=members.length?document.getElementById('party').getBoundingClientRect().top:h*.85
  const skyHeight=members.length?Math.round(H*available/h):H
  if(canvas.width!==W||canvas.height!==H||lastSky!==skyHeight){
   // Reallocate GPU storage when returning from the garage at a new size.
   if(canvas.width!==W||canvas.height!==H)background.dispose()
   lastSky=skyHeight
   paintPanorama(canvas,W,H,skyHeight,backdrop);background.needsUpdate=true
  }
  if(!members.length&&player.userData.options!==lastLook){
   lastLook=player.userData.options
   slots[0].model.userData.customize(lastLook)
  }

  const cols=n>3&&w<available*2.5?Math.ceil(n/2):n
  const rows=Math.ceil(n/cols)
  const tallest=members.some(p=>['surf','safari'].includes(p.car.type))
  const unit=Math.max(1,Math.min(w/(cols*6.4),available/(members.length?rows*(tallest?5.8:4.7):5.7)))
  const span=h/unit
  camera.left=-w/(2*unit);camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  const now=performance.now()
  for(let i=0;i<n;i++){
   const {model,group,label,arrived}=slots[i]
   const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols)
   const x=(i%cols-(count-1)/2)*6.27
   const y=members.length?available*(rows===1?.665:.405+row*.43):h*.587
   const rise=members.length?1-T.MathUtils.smoothstep(time-arrived,0,.52):0
   group.position.set(x,(h*.5-y)/unit*Math.sqrt(17/16)+rise*.4+row*.275,row*1.1)
   animate(slots[i],Math.PI-.32*sweep+(x<0?1:-1)*((n===1?.61:.38)+.055*Math.sin(time*.6)),now)
   if(members.length){
    label.style.left=(w/2+x*unit)+'px'
    const tall=['surf','safari'].includes(model.userData.type)
    label.style.top=Math.max(42,y-(tall?2.99:2.08)*unit-14)+'px'
    label.style.maxWidth=(w/count-8)+'px'
   }
  }
  renderer.render(scene,camera)
 }
 return {lineup,render,emote,resetEmotes}
}
