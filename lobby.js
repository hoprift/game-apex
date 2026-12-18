import {animateMove,podiumEffects} from './emotes.js'
import * as T from 'three'
import {car,halo} from './car.js'
import {axles} from './body.js'

import {course} from './route.js'
import {lobbySky,paintPanorama} from './panorama.js'
import {createBackdrops} from './lobby-backdrops.js'
import {lobbyStage,lobbyFloor} from './lobby-stage.js'
import {t as partyText} from './language.js'

export function createLobby(player,play=()=>{}){
 let backdrop,roomTrack,sky
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,150)
 const floor=lobbyFloor(scene),scenery=createBackdrops(scene)
 const canvas=document.createElement('canvas'),background=new T.CanvasTexture(canvas)
 background.colorSpace=T.SRGBColorSpace;scene.background=background
 camera.position.set(0,10,40);camera.lookAt(0,0,0)
 const ambient=new T.HemisphereLight(0xfffaff,0x939aff,1.8)
 const key=new T.DirectionalLight(0xffeee6,2.05)
 const fill=new T.DirectionalLight(0x85d7ff,1.55)
 const rimLight=new T.DirectionalLight(0xffffff,1.8)
 key.position.set(4,7,5);fill.position.set(-6,3,-4);rimLight.position.set(4,2,-6)
 scene.add(ambient,key,fill,rimLight)
 const slots=[],labels=document.getElementById('lineupLabels')
 let members=[],me,time=0,lastLook,lastSky
 const moves=new Map()
 function stopEmote(id){
  moves.get(id)?.stop?.()
  moves.delete(id)
 }
 function resetEmotes(){
  for(const id of moves.keys())stopEmote(id)
 }
 function emote(move,id){
  if(members.length&&!members.some(p=>p.id===id))return
  const key=members.length?id:null,start=performance.now()
  stopEmote(key)
  moves.set(key,{move,start,stop:play(move,start)})
 }
 // Three soft pulses. The rear suspension follows the same curve 120 ms later.
 function bounce(seconds){
  const u=T.MathUtils.clamp(seconds/2.88,0,1)
  const fade=T.MathUtils.smoothstep(u,0,.12)*(1-T.MathUtils.smoothstep(u,.88,1))
  return fade*(.025-.085*Math.cos(6*Math.PI*u))
 }
 function animate(slot,yaw,now){
  const {model,shadow,id,fx}=slot
  fx.reset()
  const action=moves.get(id)
  const pose={yaw,x:0,z:0,lift:0,roll:0,travel:0,bodyPitch:0,distance:0,brightness:1}
  let pitch=0
  if(action){
   const t=animateMove(action,now,pose,fx)
   const beat=Math.sin(Math.PI*t)
   if(action.move==='spin'){
    const u=T.MathUtils.smoothstep(t,.06,.94)
    pose.yaw+=2*Math.PI*u
    pose.lift=.66*4*u*(1-u)
    pose.roll=.14*Math.sin(2*Math.PI*u)
   }else if(action.move==='wheelie'){
    pitch=.39*T.MathUtils.smoothstep(t,0,.24)*(1-T.MathUtils.smoothstep(t,.55,.84))
    pitch+=.04*beat**2*Math.sin(6*Math.PI*t)
    pitch=Math.max(0,pitch)
    pose.lift=1.65*Math.sin(pitch)
   }else if(action.move==='bounce'){
    const front=bounce(t*3),rear=bounce(t*3-.12)
    const slope=(front-rear)/(axles[1]-axles[0])
    pose.bodyPitch=Math.asin(slope)
    pose.travel=front+axles[0]*slope
   }else if(action.move==='lowrider'){
    pose.roll=.29*beat*Math.sin(4*Math.PI*t)
    pose.lift=1.08*Math.abs(Math.sin(pose.roll))
    pose.yaw+=.13*beat*Math.sin(4*Math.PI*t)
   }
   if(t===1)stopEmote(id)
  }
  const {lift,travel,bodyPitch,brightness}=pose
  const scale=pose.scale??1
  model.visible=scale>.001
  model.scale.setScalar(scale)
  model.rotation.set(pose.pitch??pitch,pose.yaw,pose.roll,'YXZ')
  model.position.set(pose.x,lift,pose.z)
  model.userData.animate({...pose,showroom:true,pitch:bodyPitch,air:lift>0,time})
  for(const light of model.children)if(light.isSprite){
   light.position.y=.65+travel-light.position.z*Math.sin(bodyPitch)
   light.material.color.set(pose.lampColor??model.userData.options.lamps??0xfff9cd)
   light.material.opacity=.59*brightness
   light.scale.set(1.03*Math.sqrt(brightness),.47*Math.sqrt(brightness),1)
  }
  model.userData.shade.visible=false
  shadow.rotation.y=pose.yaw
  shadow.position.set(pose.x,0,pose.z)
  shadow.scale.setScalar(scale)
  shadow.children[0].material.opacity=Math.max(0,1-lift*.85)
 }
 function makeSlot(){
  const group=new T.Group(),model=car(0xf30935,true,true)
  group.add(model);scene.add(group)
  const rim=lobbyStage(group)
  for(const s of [-1,1])halo(model,0xfff9cd,s*.75,.65,-2.24,1.03,.47,.59)
  const label=document.createElement('div')
  labels.append(label)
  // Keep the contact shadow on the podium while the car jumps.
  const shadow=new T.Group(),shade=model.userData.shade.clone()
  shade.material=shade.material.clone()
  shadow.add(shade);group.add(shadow)
  return {group,model,rim,label,shadow,fx:podiumEffects(group)}
 }
 function lineup(room,id){
  roomTrack=room?.track
  if(!room||!members.length)resetEmotes()
  me=id;members=room?.players??[];lastLook=null
  for(const key of moves.keys())if(!members.some(p=>p.id===key))stopEmote(key)
  const n=members.length||1
  while(slots.length<n)slots.push(makeSlot())
  slots.forEach((slot,i)=>{
   slot.group.visible=i<n
   slot.label.hidden=!members[i]
   const p=members[i]
   const mine=!p||p.id===me
   if(!p){slot.id=null;return}
   if(slot.id!==p.id)slot.arrived=time
   slot.id=p.id
   slot.label.className=mine?'mine':''
   slot.label.textContent=(i===0?'★  ':'')+p.name+(mine?'  ·  '+partyText('DU'):'')
   if(room.phase==='lobby'&&p.lobbyReady!=null){
    const badge=document.createElement('small')
    badge.className=p.lobbyReady?'ready':''
    badge.textContent=(p.lobbyReady?'✓ ':'')+partyText(p.lobbyReady?'Bereit':'Nicht bereit')
    slot.label.append(badge)
   }
   slot.model.userData.customize(mine?player.userData.options:p.car)
  })
 }
 lineup()
 function render(renderer,dt,phase=1){
  const sweep=(1-T.MathUtils.smoothstep(phase,0,.62))**2
  time+=dt
  const w=innerWidth,h=innerHeight,n=members.length||1
  const next=roomTrack??course.id
  if(next!==backdrop){
   backdrop=next;lastSky=null
   sky=lobbySky(next)
   rimLight.color.set(sky.accent)
   ambient.groundColor.set(0x838cc0).lerp(rimLight.color,.24)
   scenery.select(next)
  }
  const scale=Math.min(2,2400/w,1600/h)
  const W=Math.round(w*scale),H=Math.round(h*scale)
  const available=members.length?Math.max(1,document.getElementById('party').getBoundingClientRect().top):h*.85
  const cols=n>3&&w<available*2.5?Math.ceil(n/2):n
  const rows=Math.ceil(n/cols)
  const tallest=members.some(p=>['surf','safari'].includes(p.car.type))
  const unit=Math.max(1,Math.min(w/(cols*6.4),available/(members.length?rows*(tallest?5.8:4.7):5.7)))
  const span=h/unit
  const rowY=row=>members.length?available*(rows===1?.665:.405+row*.43):h*.587
  // The rear parapet projects just under one metre above the first row.
  const horizon=Math.max(1,rowY(0)-.89*unit)/h
  const skyHeight=Math.max(1,Math.round(H*horizon))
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

  const depth=Math.max(40,span*4)
  camera.position.set(0,depth/4,depth);camera.far=depth*1.1+100
  camera.left=-w/(2*unit);camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  scenery.layout(camera,horizon,sky.haze)
  floor(w/unit,span,(h*.5-rowY(rows-1))/unit,sky.accent,rows>1?.43*available/unit:0,cols,n)
  const now=performance.now()
  for(let i=0;i<n;i++){
   const {model,group,label,arrived}=slots[i]
   const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols)
   const x=(i%cols-(count-1)/2)*6.27
   const y=rowY(row)
   slots[i].rim.color.set(sky.accent).multiplyScalar(!members.length||slots[i].id===me?1:.42)
   const rise=members.length?1-T.MathUtils.smoothstep(time-arrived,0,.52):0
   group.position.set(x,(h*.5-y)/unit*Math.sqrt(17/16)+rise*.4+row*.275,row*1.1)
   animate(slots[i],Math.PI-.32*sweep+(x<0?1:-1)*((n===1?.61:.38)+.055*Math.sin(time*.6)),now)
   if(members.length){
    label.style.left=(w/2+x*unit)+'px'
    const tall=['surf','safari'].includes(model.userData.type)
    label.style.top=Math.max(58,y-(tall?2.99:2.08)*unit-14)+'px'
    label.style.maxWidth=(w/count-8)+'px'
   }
  }
  renderer.render(scene,camera)
 }
 return {lineup,render,emote,resetEmotes}
}
