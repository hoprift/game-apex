import {animate} from './forma-media/lineup.js'
import {podiumEffects} from './emotes.js'
import * as T from 'three'
import {car,halo} from './car.js'
import {axles} from './body.js'
import {bodies} from './fleet-models.js'
import {formaAssets} from './forma-assets.js'

import {course} from './route.js'
import {lobbySky,paintPanorama} from './panorama.js'
import {createBackdrops} from './lobby-backdrops.js'
import {lobbyFloor,frameStage} from './lobby-stage.js'
import {t as partyText} from './language.js'

// Reuse the car's shadow plane. The dark patches follow its actual axles,
// so the tyres stay grounded even on pale surfaces like sand or snow.
const footprints=new WeakMap()
function footprint(model){
 const mounts=formaAssets('fleet')?.[bodies[model.userData.type]]?.mounts
 if(!mounts)return model.userData.shade.material.map
 if(!footprints.has(mounts)){
  const {span,front,rear}=mounts
  const canvas=document.createElement('canvas')
  canvas.width=230;canvas.height=400
  const ctx=canvas.getContext('2d')
  ctx.translate(115,200)
  ctx.filter='blur(10px)'
  ctx.fillStyle='#0009'
  ctx.fillRect(-span*50,(front-.55)*50,span*100,(rear-front+1.1)*50)
  ctx.filter='blur(3px)'
  ctx.fillStyle='#000d'
  for(const x of [-span,span])for(const z of [front,rear]){
   ctx.fillRect(x*50-11,z*50-8,22,16)
  }
  footprints.set(mounts,new T.CanvasTexture(canvas))
 }
 return footprints.get(mounts)
}

export function createLobby(player,play=()=>{}){
 let backdrop,roomTrack,sky
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 const vista=new T.Scene(),skyCamera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
 const ground=new T.Scene(),floor=lobbyFloor(ground),scenery=createBackdrops(vista)
 const canvas=document.createElement('canvas'),background=new T.CanvasTexture(canvas)
 background.colorSpace=T.SRGBColorSpace;ground.background=background
 skyCamera.position.set(0,10,40);skyCamera.lookAt(0,0,0)
 const ambient=new T.HemisphereLight(0xfffaff,0x939aff,1.8)
 const key=new T.DirectionalLight(0xffeee6,2.05)
 const fill=new T.DirectionalLight(0x85d7ff,1.55)
 const rimLight=new T.DirectionalLight(0xffffff,1.8)
 key.position.set(4,7,5);fill.position.set(-6,3,-4);rimLight.position.set(4,2,-6)
 scene.add(ambient,key,fill,rimLight)
 const skyAmbient=ambient.clone(),skyRim=rimLight.clone()
 vista.add(skyAmbient,key.clone(),fill.clone(),skyRim)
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
 function makeSlot(){
  const group=new T.Group(),model=car(0xf30935,true,true)
  group.add(model);scene.add(group)
  const rim=floor.pedestal(group)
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
   skyAmbient.groundColor.copy(ambient.groundColor)
   skyRim.color.copy(rimLight.color)
   scenery.select(next)
  }
  const scale=Math.min(2,2400/w,1600/h)
  const W=Math.round(w*scale),H=Math.round(h*scale)
  const available=members.length?Math.max(1,document.getElementById('party').getBoundingClientRect().top):h*.85
  const cols=n>3&&w<available*2.5?Math.ceil(n/2):n
  const rows=Math.ceil(n/cols)
  const tallest=members.some(p=>['surf','safari'].includes(p.car.type))
  const unit=Math.max(1,Math.min(w/(cols*6.65),available/(members.length?rows*(tallest?5.8:4.7):6)))
  const span=h/unit
  const rowY=row=>members.length?available*(rows===1?.665:.405+row*.43):h*.587
  const horizon=Math.max(1,rowY(0)-1.12*unit)/h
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

  skyCamera.left=-w/(2*unit);skyCamera.right=-skyCamera.left
  skyCamera.top=span/2;skyCamera.bottom=-skyCamera.top
  skyCamera.updateProjectionMatrix()
  const contacts=scenery.layout(skyCamera,horizon,sky.haze)
  const {backZ,backScale,extent}=frameStage(camera,w,h,unit,rowY(0),rowY(rows-1),cols)
  floor.layout(next,sky,horizon,contacts,cols,n,backZ,extent)
  const now=performance.now()
  for(let i=0;i<n;i++){
   const {model,group,label,arrived}=slots[i]
   const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols)
   const x=(i%cols-(count-1)/2)*6.27
   const y=rowY(row)
   slots[i].rim.color.set(sky.accent).multiplyScalar(!members.length||slots[i].id===me?1:.42)
   const rise=members.length?1-T.MathUtils.smoothstep(time-arrived,0,.52):0
   group.position.set(x,rise*.4,row===0?backZ:0)
   animate(slots[i],Math.PI-.32*sweep+(x<0?1:-1)*((n===1?.61:.38)+.055*Math.sin(time*.6)),now,time,moves,stopEmote,axles,footprint)
   if(members.length){
    const projectedUnit=unit*(row===0?backScale:1)
    label.style.left=(w/2+x*projectedUnit)+'px'
    const tall=['surf','safari'].includes(model.userData.type)
    label.style.top=Math.max(58,y-(tall?2.99:2.08)*projectedUnit-14)+'px'
    label.style.maxWidth=(w/count-8)+'px'
   }
  }
  // Keep the landmarks' established framing. Their feet cover their
  // projected shadows, while the car and deck use one perspective lens.
  renderer.render(ground,camera)
  const clear=renderer.autoClear
  renderer.autoClear=false
  try{
   renderer.render(vista,skyCamera)
   renderer.clearDepth()
   renderer.render(scene,camera)
  }finally{renderer.autoClear=clear}
 }
 return {lineup,render,emote,resetEmotes}
}
