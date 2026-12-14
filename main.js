import {createLobby} from './lobby.js'
import {initParty} from './party.js'
import {approach,obstacles} from './obstacles.js'
import {showcase,broadcast,finishCamera,confetti} from './broadcast.js'
import {chase,tyreMarks,speedPass} from './effects.js'
import {randomGrid} from './fleet.js'
import {garage} from './garage.js'
import './style.css'
import * as T from 'three'
import {car} from './car.js'
import {paint} from './sky.js'
import {world} from './track.js'
import {length,point,course,courses,wrap,inSector} from './route.js'
import {partyImpact,signedSpeed,reverseLimit,styles,loadCourse,driveCar,newDriver,advanceBots,brakeSpeed,launch,launchWindow,driftLevel,driftGoals} from './driving.js'
import {driftSparks} from './effects.js'
import {smoke} from './smoke.js'
import {createCues} from './cues.js'
import {createAudio} from './audio.js'

const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})

$('sky').before(renderer.domElement)
renderer.domElement.style.zIndex='-1'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.08,440)
scene.fog=new T.FogExp2(0x86daff,.0046)
const ambient=new T.HemisphereLight(0xffffff,0x98bbee,1.65)
scene.add(ambient)
const sun=new T.DirectionalLight(0xffcab1,2.1)
sun.position.set(-5,9,-6);scene.add(sun)
let animate,landscape
const puffs=smoke(scene)
const marks=tyreMarks(scene),drawSpeed=speedPass(renderer)
const player=car(0xf30935,true)
const lobby=createLobby(player)
scene.add(player)
const sparks=driftSparks(player)
const fleet=[0x17cbff,0xffac00,0x964fff,0x6bfdbe,0xffffff].map((c,i)=>{
 const mesh=car(c,false);scene.add(mesh)
 return {mesh,i,x:i%2?4.5:-4.5}
})
let gridSlot=0,bots=fleet,online=false,solo,goAt,partyPlace,nextSend,party
const keys=new Set(),bars=Array.from({length:22},()=>$('bar').appendChild(document.createElement('i')))
const ctx=$('track').getContext('2d')
let circuit,mapXY
function buildWorld(){
 if(landscape){
  scene.remove(landscape)
  const resources=new Set()
  landscape.traverse(o=>{
   if(!o.isMesh&&!o.isPoints)return
   if(o.isInstancedMesh)resources.add(o)
   resources.add(o.geometry);resources.add(o.material)
   if(o.material.map)resources.add(o.material.map)
  })
  resources.forEach(r=>r.dispose())
 }
 landscape=new T.Group()
 scene.add(landscape)
 const night=course.zone===4
 scene.fog.color.setHex(course.fog)
 scene.fog.density=course.zone===10?.0031:.0046
 ambient.color.setHex(night?0xa9b8ff:0xffffff)
 sun.color.setHex(course.zone===10?0xf5f8ff:night?0xff96c2:course.zone===7?0xff7458:course.zone===5?0xffdfae:course.zone===1?0xfffaff:0xffcab1)
 sun.intensity=night?1.35:2.1
 animate=world(landscape)
 sky=paint(landscape)
 const samples=Array.from({length:601},(_,i)=>point(i*length/600).p)
 const bounds=new T.Box3().setFromPoints(samples),center=bounds.getCenter(new T.Vector3())
 const scale=Math.min(360/(bounds.max.x-bounds.min.x),192/(bounds.max.z-bounds.min.z))
 mapXY=p=>[200+(p.x-center.x)*scale,115+(p.z-center.z)*scale]
 circuit=new Path2D()
 samples.forEach(p=>circuit.lineTo(...mapXY(p)))
 document.title='Apex Rush • '+course.name
 $('courseName').textContent=$('mapName').textContent=course.name.toUpperCase()
 $('courseInfo').textContent='STRECKE '+String(courses.indexOf(course)+1).padStart(2,'0')+' / '+String(courses.length).padStart(2,'0')+'   ·   '+(length/1000).toFixed(2).replace('.',',')+' KM'
}
function drawMap(){
 ctx.clearRect(0,0,400,230)
 ctx.strokeStyle='#07162c';ctx.lineWidth=13;ctx.stroke(circuit)
 ctx.strokeStyle='#f6fbff';ctx.lineWidth=7;ctx.stroke(circuit)
 for(const o of [...bots.filter(b=>!b.gone).map(b=>b.mesh),player]){
  ctx.beginPath();ctx.arc(...mapXY(o.position),o===player?13:5,0,7)
  ctx.fillStyle=o===player?'#ff1a68':'white';ctx.fill()
  if(o===player){ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()}
 }
}
let laps=1
try{
 const saved=Number(localStorage.getItem('apex-laps'))
 if(Number.isInteger(saved)&&saved>=1)laps=Math.min(saved,3)
}catch{}
function showLaps(){
 $('lapCount').textContent=laps
 $('fewer').disabled=laps===1
 $('more').disabled=laps===3
}
showLaps()
for(const [id,delta] of [['fewer',-1],['more',1]]){
 $(id).onclick=()=>{
  if(mode!=='solo')return
  laps=T.MathUtils.clamp(laps+delta,1,3)
  showLaps()
  try{localStorage.setItem('apex-laps',String(laps))}catch{}
 }
}
const film=broadcast()
let phase=0,rollout=0
let context,limiter,cues
let mode='menu',driver,elapsed,count,rank,prior,audio,sky,sound=true
function resize(){
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.fov=camera.aspect<1?72:60
 camera.updateProjectionMatrix()


}
let saved
try{saved=localStorage.getItem('apex-course')}catch{}
const initial=courses.find(c=>c.id===saved)
if(initial&&initial!==course)loadCourse(initial)
buildWorld()
$('courses').querySelectorAll('button').forEach((button,i)=>{
 button.onclick=()=>{
  if(mode!=='solo')return
  const next=courses[(courses.indexOf(course)+(i?1:-1)+courses.length)%courses.length]
  loadCourse(next)
  buildWorld()
  reset(false)
  try{localStorage.setItem('apex-course',course.id)}catch{}
 }
})
resize();window.addEventListener('resize',resize)
function reset(randomize=true){
 for(const o of obstacles)o.hit=undefined
 film.reset()
 const rotation=Math.floor(Math.random()*5)
 if(randomize){
  const grid=randomGrid()
  bots.forEach((b,i)=>{b.mesh.userData.customize(grid[i]);b.type=grid[i].type})
 }
 marks(null);driver=newDriver(player.userData.type);elapsed=0;rank=6;puffs(driver,0,true)
 bots.forEach(b=>{Object.assign(b,{style:styles[(b.i+rotation)%5],reserve:undefined,gridD:undefined,gear:1,shift:0,launched:false,turbo:0,boost:false,d:9+b.i*7,speed:0,finish:0,previousGap:undefined,rewardAt:0,yaw:0,x:b.i%2?4.5:-4.5,air:false,lift:0,tilt:0,landing:0})})
}
reset()
setMode('menu')
let showroomMove
function switchShowroom(enter,change){
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){
  change()
  return
 }
 const root=document.documentElement
 root.dataset.showroom=enter?'in':'out'
 const move=showroomMove=document.startViewTransition(()=>{
  if(online||move!==showroomMove)return
  change()
  // Render the new Three.js scene before the browser captures the incoming view.
  render(0)
 })
 move.finished.finally(()=>{
  if(move===showroomMove){
   delete root.dataset.showroom
   showroomMove=null
  }
 })
}
function closeGarage(){
 switchShowroom(false,()=>{
  setMode('menu')
  party?.returnFromGarage()
 })
}
function openGarage(before){
 switchShowroom(true,()=>{
  before?.()
  reset(false)
  setMode('garage')
 })
}
const preview=garage(player,renderer.domElement,closeGarage,()=>party?.carChanged())
$('custom').onclick=()=>openGarage()
function finishReport(){
 const best=Math.min(...driver.lapTimes)
 let record=''
 try{
  const key='apex-sprint-v2-best-'+course.id+'-'+driver.type
  const previous=Number(localStorage.getItem(key))||Infinity
  if(best<previous){localStorage.setItem(key,String(best));record=' · Neuer Rekord'}
  else record=' · Rekord '+clock(previous)
 }catch{}
 return course.name+'  ·  '+clock(driver.lastLap)+(laps>1?'  ·  '+laps+' Runden\nBeste Runde  '+clock(best):'')+record+'\n'+driver.score+' Driftpunkte'
}
function setMode(next){
 mode=next
 phase=0
 document.body.dataset.mode=mode
 const editing=mode==='garage',end=mode==='end',paused=mode==='paused',running=['race','count'].includes(mode)
 for(const b of bots)b.mesh.visible=!end&&!b.gone
 $('garage').hidden=!editing
 $('partyOpen').hidden=mode!=='menu'||location.protocol==='file:'
 $('partyRace').hidden=!online||!running
 $('racerNames').hidden=!online||!running
 $('raceSetup').hidden=mode!=='solo'
 $('custom').hidden=mode!=='menu'
 $('emote').hidden=mode!=='menu'
 if(mode!=='menu'){
  $('moves').hidePopover()
  lobby.resetEmotes()
 }
 if(mode==='menu')document.title='Apex Rush'
 if(mode==='solo'||mode==='count')document.title='Apex Rush • '+course.name
 $('speed').hidden=!running
 $('map').hidden=!running
 $('effect').hidden=true
 document.body.classList.toggle('editing',editing)
 $('menu').hidden=!paused&&!end&&mode!=='menu'&&mode!=='solo'
 $('menu').classList.toggle('overlay',paused)
 $('racing').hidden=mode!=='race'
 $('stats').hidden=!running
 $('pause').hidden=mode!=='race'||online
 $('reset').hidden=!paused||online

 $('start').hidden=online&&end
 $('home').textContent=online?'Zur Party':'Zurück zur Lobby'
 $('home').hidden=!paused&&!end&&mode!=='solo'
 $('label').textContent=paused?'WEITER':end?'NOCHMAL':mode==='solo'?'STARTEN':'SOLO'
 $('headline').textContent=paused?'PAUSE':''
 $('result').textContent=end?finishReport():''
 $('help').hidden=end||mode==='menu'
 $('awards').hidden=!end
 $('cameraLabel').hidden=!['coast','replay','highlight'].includes(mode)
 $('cameraLabel').textContent=mode==='highlight'?film.highlight:mode==='coast'?'ZIEL   /   '+clock(driver.lastLap):'FOTOFINISH   /   '+driver.lastLap.toFixed(3).replace('.',',')+' S'
 if(end){
  $('placement').textContent=['','ERSTER','ZWEITER','DRITTER','VIERTER','FÜNFTER','SECHSTER'][rank]
  $('awards').style.color=['','#ffda64','#dfedff','#ffae79'][rank]||'white'
   $('cup').style.display=rank>3?'none':''
  confetti($('confetti'),rank)
  if(sound)cues?.celebrate(rank)
 }else $('confetti').replaceChildren()
 document.querySelector('footer').hidden=!running
 $('count').textContent=''
 $('launch').hidden=mode!=='count'
 if(!running)keys.clear()
}
function start(){
 if(online||party?.open)return
 if(sound)enableAudio()
 if(mode==='menu'){setMode('solo');return}
 if(mode==='paused')setMode(count>0?'count':'race')
 else if(mode==='solo'||mode==='end'){reset(mode==='end');pressedAt=undefined;count=3;setMode('count')}
}
$('home').onclick=()=>{if(online)return party.refresh();reset();setMode('menu')}
$('start').onclick=start
$('pause').onclick=()=>setMode('paused')
$('reset').onclick=()=>{reset();setMode('solo');start()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function enableCues(){
 if(!sound||!window.AudioContext)return
 if(!context){
  context=new AudioContext()
  limiter=context.createDynamicsCompressor()
  limiter.connect(context.destination)
  cues=createCues(context,limiter)
 }
 if(context.state==='suspended')context.resume()
 return cues
}
function enableAudio(){
 if(enableCues())audio??=createAudio(context,limiter)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button&&!button.hasAttribute('data-key')&&!['start','reset'].includes(button.id))enableCues()?.click()
})
$('sound').onclick=()=>{
 sound=!sound
 if(!sound)cues?.mute()
 if(sound)enableAudio()
 $('waves').setAttribute('d',sound?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 $('sound').ariaLabel=sound?'Ton ausschalten':'Ton einschalten'
}
const key=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[e.key]||e.key.toLowerCase())
let pressedAt
function press(k){
 if(k==='w'&&!keys.has(k)){
  if(mode==='count')pressedAt=count
  if(mode==='race'&&!keys.has('s'))launch(driver,-elapsed)
 }
 keys.add(k)
}
window.addEventListener('keydown',e=>{
 if($('moves').matches(':popover-open')||e.target===$('emote')&&e.key===' ')return
 if(e.repeat||party?.open)return
 if(online&&e.key==='Escape'&&['race','count'].includes(mode)){keys.clear();party.refresh();return}
 if(mode==='solo'&&e.key==='Escape'){setMode('menu');return}
 if(mode==='garage'){
  if(e.key==='Escape'){e.preventDefault();closeGarage()}
  return
 }
 if(e.target.tagName==='BUTTON'&&e.key==='Enter')return
 if(e.key===' ')e.preventDefault()
 if(e.key==='Enter'||(e.key===' '&&mode==='menu')){e.preventDefault();start()}
 if(!online&&(key(e)==='p'||e.key==='Escape')){
  if(mode==='paused')start();else if(mode==='race'||mode==='count')setMode('paused')
 }
 if(mode==='menu'&&key(e)==='w')start()
 press(key(e))
})
window.addEventListener('keyup',e=>keys.delete(key(e)))
window.addEventListener('blur',()=>{keys.clear();if(!online&&(mode==='race'||mode==='count'))setMode('paused')})
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
})
function clock(t){const cs=Math.round(t*100);return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0')}
function drive(dt){
 elapsed+=dt
 driveCar(driver,keys,dt)
 const goal=laps*length
 if(online)networkStep(dt,goal)
 else advanceBots(bots,driver,elapsed,dt,goal)
 rank=partyPlace||1+bots.filter(b=>!b.gone&&(b.finish||b.d>driver.distance||(online&&b.d===driver.distance&&b.slot<gridSlot))).length
 marks(driver)
 film.record(driver,bots,elapsed,driver.distance>=goal)
 if(driver.distance>=goal){
  if(!online)rank=1+bots.filter(b=>b.finish&&b.finish<driver.lastLap).length
  if(sound)cues?.finish()
  film.finish(driver)
  rollout=elapsed
  driver.boost=false
  setMode('coast')
 }
}
function coast(dt){
 rollout+=dt
 for(const v of [driver,...bots]){
  const playerCar=v===driver
  const speed=playerCar?'v':'speed',d=playerCar?'distance':'d'
  v[speed]*=Math.exp(-1.85*dt)
  v[d]+=dt*v[speed]
  for(const key of ['yaw','steer','slip','bodyRoll','pitch','travel'])if(v[key])v[key]*=Math.exp(-6*dt)
  v.boost=false
 }
 film.record(driver,bots,rollout)
 if(phase>=1.35)setMode(film.highlight?'highlight':'replay')
}
function place(mesh,d,lateral,vehicle,yaw=0){
 const {p,q,up}=point(d,lateral)
 mesh.position.copy(p).addScaledVector(up,vehicle.lift);mesh.quaternion.copy(q);mesh.rotateX(vehicle.tilt)
 mesh.rotateY(-yaw);mesh.rotateZ(vehicle.airRoll||0)
 mesh.userData.animate(vehicle)
 const shade=mesh.userData.shade
 shade.position.y=vehicle.air?.035-vehicle.lift:.018
 shade.rotation.x=-Math.PI/2-vehicle.tilt
 shade.material.opacity=1-vehicle.lift*.16
}
function render(dt){
 const stage=driftLevel(driver.driftPoints)
 const color=['#ffffff','#49efff','#ffca38','#ff508e'][stage]
 sparks(stage,color,driver.time,mode==='race'&&!driver.air)
 if(mode==='menu'){
  audio?.update(driver,bots,false,mode,false)
  lobby.render(renderer,dt,showroomMove?phase:1);return
 }
 if(mode==='garage'){
  audio?.update(driver,bots,false,mode,false)
  preview(renderer,showroomMove?phase:1);return
 }
 const turbo=driver.turbo>0&&driver.boost&&driver.padTime<=0
 $('effect').hidden=mode!=='race'||(!turbo&&driver.padTime<=0)
 $('effect').textContent=turbo?driver.turboLabel:driver.pad>0?'BOOST':'TEMPO −'
 $('effect').style.color=turbo||driver.pad>0?'#29ffbb':'#ff6243'

 const {distance,x,v,yaw}=driver
 place(player,distance,x,driver,yaw)
 bots.forEach(b=>place(b.mesh,b.d,b.x,b,b.yaw))
 chase(camera,driver,mode==='race'?dt:0)
 if(mode==='solo'||mode==='end'||mode==='count')showcase(camera,driver,mode,mode==='count'?3-count:phase)
 if(mode==='coast')finishCamera(camera,driver,phase)
 if(mode==='replay'||mode==='highlight')film.replay(camera,phase,[player,...bots.map(b=>b.mesh)],place,mode==='highlight')
 sky(camera)
 animate(mode==='paused'?0:dt,mode==='solo'?phase:elapsed,distance,camera,driver)
 puffs(driver,mode==='race'?dt:0,mode==='coast')
 $('gear').textContent=driver.gear===-1?'R':'G'+driver.gear
 $('gear').hidden=mode!=='race'
 $('gear').style.color=driver.shift>0?'#29ffe9':'white'
 $('brake').hidden=mode!=='race'||driver.air||v<brakeSpeed(distance+v*.39)+1
 $('km').textContent=String(Math.round(v*3.6)).padStart(3,'0')
 bars.forEach((b,i)=>b.style.background=i<2+v*20/(driver.gear===-1?reverseLimit:driver.spec.top)?(i>16?'#ff205f':'#36eeff'):'')
 $('pos').textContent=rank+' / '+(bots.length+1);$('lap').textContent=Math.min(laps,driver.lapTimes.length+1)+' / '+laps
 $('time').textContent=clock(elapsed)
 $('fill').style.transform='scaleX('+driver.nitro/100+')'
 $('charge').textContent=Math.floor(driver.nitro)+'%'
 $('nitro').classList.toggle('burning',driver.boost)
 if(driver.lastLap)$('split').textContent='RUNDE '+driver.lapTimes.length+'  ·  '+clock(driver.lapTimes.at(-1))
 $('split').hidden=!driver.lastLap||elapsed-driver.lastLap>3
 const drifting=driver.driftPoints>0
 $('stages').hidden=!drifting

 if(drifting){
  $('stages').style.color=color
  driftGoals.forEach((goal,i)=>{
   const from=driftGoals[i-1]||0
   const fill=T.MathUtils.clamp((driver.driftPoints-from)/(goal-from),0,1)
   $('stages').children[i].style.setProperty('--fill',fill*100+'%')
  })
 }
 const hazard=approach(distance,115)
 $('reward').style.color=hazard?'#ffcd58':drifting?color:''
 const hint=inSector(distance)&&driver.rings<3?'RINGE  '+driver.rings+'/3  ·  TRIPLE TURBO':''
 const warning=hazard&&(hazard.vent?'⚠  LAVA IN DER MITTE':hazard.travel?'⚠  BEWEGLICHE SPERRE':hazard.x===0?'⚠  MITTE BLOCKIERT':hazard.x>0?'◀  LINKS VORBEI':'RECHTS VORBEI  ▶')
 $('reward').textContent=warning|| (drifting?driver.angle+'°  ·  '+(driver.precision>.46&&stage>=2?'PERFEKT ×':'DRIFT ×')+Math.min(5,driver.combo+1)+'   '+Math.round(driver.driftPoints*Math.min(5,driver.combo+1))+' PTS':
  course.express&&wrap(distance)>86&&wrap(distance)<179?'EXPRESS  ↗  RECHTS':driver.notice>0?driver.message:hint?hint:driver.draft?'WINDSCHATTEN':driver.air?'FLUG · W / S  NEIGEN':driver.boost?'NITRO':driver.chain>0?'KOMBO ×'+driver.combo+' · '+driver.chain.toFixed(1)+' s':'')
 drawMap()
 audio?.update(driver,bots,driver.gear===-1?keys.has('s')&&!keys.has('w'):keys.has('w')&&!keys.has('s'),mode,sound)
 if(mode==='race')drawSpeed(scene,camera,driver)
 else renderer.render(scene,camera)
 if(online&&(mode==='race'||mode==='count'))drawNames()
}
function frame(now){
 let dt=Math.min(.1,(now-(prior||now))/1000);prior=now
 const frameTime=dt
 phase+=dt
 if(mode==='coast')coast(dt)
 if(mode==='highlight'&&phase>1.67)setMode('replay')
 if(mode==='replay'&&phase>2.65)setMode('end')
 if(!online&&mode==='race'&&driver.slow>0)dt*=.58
 if(mode==='count'){
  count=online?(goAt-performance.now())/1000:count-dt
  const tick=Math.max(0,Math.ceil(count))
  if(sound&&$('count').textContent!==String(tick))cues?.count(tick)
  $('count').textContent=tick
  const held=keys.has('w'),open=count<=launchWindow
  const hint=$('launch')
  hint.classList.toggle('open',open)
  hint.firstElementChild.textContent=held&&pressedAt<=launchWindow?'BEREIT!':
   held?'GAS LOSLASSEN':open?'JETZT GAS!':'BLITZSTART · BEI GRÜN GAS GEBEN'
  hint.querySelector('i').style.left=(1-count/3)*100+'%'
  hint.style.setProperty('--window',launchWindow/3*100+'%')
  if(count<=0){
   dt=Math.min(.1,-count)
   if(held&&!keys.has('s'))launch(driver,pressedAt??3)
   setMode('race')
  }
 }
 if(mode==='race'){
  $('count').textContent=elapsed<.55&&!driver.launched?'LOS!':''
  while(dt>0&&mode==='race'){drive(Math.min(.016,dt));dt-=.016}
 }
 render(frameTime);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)




function networkStep(dt,goal){
 if(elapsed>=nextSend||driver.distance>=goal){
  nextSend=elapsed+.045
  const c=driver
  party.state([c.distance,c.x,signedSpeed(c),c.yaw,c.lift,c.tilt,c.steer,c.bodyRoll,c.airRoll,+c.boost])
 }
 const now=performance.now()
 for(const b of bots){
  if(!b.target||b.gone)continue
  const [d,x,speed,yaw,lift,tilt,steer,roll,airRoll,boost]=b.target
  const age=Math.min(.13,(now-b.received)/1000)
  const k=1-Math.exp(-dt*15)
  b.d+=(Math.min(goal,d+speed*age)-b.d)*k
  b.x+=(x-b.x)*k;b.speed=speed;b.yaw+=(yaw-b.yaw)*k
  b.lift+=(lift-b.lift)*k;b.tilt=tilt;b.steer=steer;b.bodyRoll=roll
  b.air=lift>.1;b.airRoll=airRoll;b.boost=!!boost;b.time=elapsed
 }
}
const namePosition=new T.Vector3()
function drawNames(){
 for(const {mesh,tag,gone} of bots){
  if(gone)continue
  const pos=mesh.getWorldPosition(namePosition)
  pos.y+=2.6
  pos.project(camera)
  tag.hidden=!mesh.visible||!(Math.abs(pos.x)<=1&&Math.abs(pos.y)<=1&&Math.abs(pos.z)<=1)
  if(!tag.hidden)tag.style.transform='translate('+((pos.x+1)*innerWidth/2)+'px,'+((1-pos.y)*innerHeight/2)+'px) translate(-50%,-100%)'
 }
}
function trackForRace(next,n){
 laps=n;showLaps()
 if(course!==next){loadCourse(next);buildWorld()}
}
party=initParty({
 garage:openGarage,
 exitGarage(){setMode('menu')},
 lineup:lobby.lineup,
 emote:lobby.emote,
 audio(){if(sound)enableAudio()},
 joined(){if(sound)cues?.join()},
 left(){if(sound)cues?.leave()},
 config(){
  const {plate,...car}=player.userData.options
  return {track:course.id,laps,car}
 },
 prepare(room,id){
  solo={course,laps}
  online=true;partyPlace=0;nextSend=0;keys.clear()
  trackForRace(courses.find(c=>c.id===room.track),room.laps)
  reset(false)
  const lanes=(i)=>(i-(room.players.length-1)/2)*3
  gridSlot=room.players.findIndex(p=>p.id===id)
  driver.x=lanes(gridSlot)
  for(const b of fleet)b.mesh.visible=false
  bots=room.players.filter(p=>p.id!==id).map((p,i)=>{
   const mesh=fleet[i].mesh
   mesh.userData.customize(p.car)
   const tag=document.createElement('span')
   tag.textContent=p.name;tag.hidden=true;$('racerNames').append(tag)
   return {mesh,tag,id:p.id,slot:room.players.indexOf(p),d:0,x:lanes(room.players.indexOf(p)),speed:0,yaw:0,lift:0,tilt:0,landing:0}
  })
  rank=gridSlot+1;setMode('grid')
 },
 go(delay){
  goAt=performance.now()+delay;pressedAt=undefined;count=delay/1000;setMode('count')
 },
 impact(message){
  if(online&&mode==='race'){partyImpact(driver,message);nextSend=0}
 },
 pose(id,pose){
  const b=bots.find(b=>b.id===id)
  if(b){b.target=pose;b.received=performance.now()}
 },
 update(room,id){
  const me=room.players.find(p=>p.id===id)
  if(me?.place)rank=partyPlace=me.place
  for(const b of bots){
   const p=room.players.find(p=>p.id===b.id)
   b.gone=!p;b.finish=p?.place
   if(!p){b.mesh.visible=false;b.tag.remove()}
   else if(b.tag.textContent!==p.name)b.tag.textContent=p.name
  }
 },
 home(){
  if(!online)return
  online=false;partyPlace=0;bots=fleet
  $('racerNames').replaceChildren()
  trackForRace(solo.course,solo.laps)
  reset();setMode('menu')
 }
})
$('partyRace').onclick=()=>{keys.clear();party.refresh()}
