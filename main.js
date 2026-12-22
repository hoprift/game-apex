import {standardGamepad,touchButtons,hudHidden,hudText} from './vendor/hoprift-sdk/game.js'
import {game as session} from './hoprift-session.js'
import {correctionWeight} from '@kern/runtime'
import {actionRows as partyRows} from './action-rows.js'
import {createMomentView} from './moment-view.js'
import './moment-view.css'
import {offlineField} from './stunts.js'
import {kern} from './kern.js'
import {createPilot} from './race-controller.js'
import {formaAssets,prepareForma} from './forma-assets.js'
import {raceWorld,prepareRace,preloadRace,createAudio,prepareAudio} from './course-loader.js'
import {bestLap,saveLap} from './records.js'
import {betterLap,lapRecorder,loadGhost,saveGhost,ghostPose} from './ghost.js'
import {raceGhost} from './medal-targets.js'
import {prefs,savePreferences,settings,action,binding,frameLimiter} from './settings.js'
import {t} from './language.js'
import {chooseTrack} from './course-picker.js'
import {awardMedals,showMedals,clearMedals} from './medals.js'
import {graphicsProfile,presentationClock,gameLoop,inputFocus,performanceOverlay} from '@kern/runtime'
import {raceGraphics} from './graphics.js'
import {roadFinish} from './road-fx.js'
import {adaptiveResolution} from './adaptive.js'
import {activityHint} from './specials.js'
import {createPodium} from './podium.js'
import {finishField} from './finish-order.js'
import {mapRoute,drawMarkers,placeFlag,perfectAction} from './race-feedback.js'
import {blocks,citySplit} from './route.js'
import {createLobby} from './lobby.js'
import {offlineAction} from './action.js'
import {actionView} from './action-view.js'
import {initParty} from './party.js'
import {queueRacePose as queuePose,moveRemoteRace as moveRemote} from '@kern/runtime'
import {spectator} from './spectator.js'
import {approach,obstacles} from './obstacles.js'
import {flyover,showcase,broadcast,confetti} from './broadcast.js'
import {introMs,countdownMs} from './race-timing.js'
import {tyreMarks} from './effects.js'
import {raceCamera,raceSpeedPass} from './race-camera.js'
import {randomGrid,models} from './fleet.js'
import {garage} from './garage.js'
import './style.css'
import * as T from 'three'
import {car} from './car.js'
import {paint,nightfall,sunset} from './sky.js'
import {raceAtmosphere} from './effects.js'
import {length,point,roadPoint,layout,routeHint,course,courses,wrap,inSector} from './route.js'
import {reverseLimit,styles,loadCourse,driveCar,newDriver,advanceBots,brakeSpeed,launch,launchWindow,driftLevel,driftGoals} from './driving.js'
import {driftDisplay} from './drift-display.js'
import {driftSparks} from './effects.js'
import {smoke} from './smoke.js'
import {createCues} from './cues.js'
import {mixerControls} from './mixer.js'

import {createTrackReaction as trackReaction} from '@kern/runtime'
const audience=trackReaction(level=>{if(sound)cues?.race('crowd',level)})
const moments=createMomentView((key,label,color)=>{
 if(sound)audio?.event('moment',key)
 audience.react(driver.time+(mode==='replay'?phase:0),key==='nearMiss'?.65:1,label,color)
})
const pilot=createPilot()
globalThis.kernPilot=Object.freeze({status:pilot.status})
const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})

$('sky').before(renderer.domElement)
renderer.domElement.style.zIndex='-1'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.08,440)
scene.matrixAutoUpdate=false
scene.fog=new T.FogExp2(0x86daff,.0046)
const ambient=new T.HemisphereLight(0xffffff,0x98bbee,1.65)
scene.add(ambient)
const sun=new T.DirectionalLight(0xffcab1,2.1)
sun.position.set(-5,9,-6);scene.add(sun)
let animate,landscape,cargo
const atmosphere=raceAtmosphere(scene)
const puffs=smoke(scene)
const marks=tyreMarks(scene),drawSpeed=raceSpeedPass(renderer),driveCamera=raceCamera()
await Promise.all([prepareForma('fleet'),prepareForma('lobby')])
const player=car(0xf30935,true)
const lobby=createLobby(player,(move,start)=>sound?cues?.emote(move,start):undefined)
scene.add(player)
const visuals=raceGraphics(renderer,scene,camera,sun,player,ambient)
const sparks=driftSparks(player)
const fleet=[]
function ensureFleet(count){
 while(fleet.length<count){
  const i=fleet.length
  const mesh=car(0xffffff,false,false,true)
  mesh.visible=false
  scene.add(mesh)
  fleet.push({mesh,i,x:i%2?4.5:-4.5})
 }
}
let bots=[],online=false,solo,goAt,party
const keys=new Set(),bars=Array.from({length:22},()=>$('bar').appendChild(document.createElement('i')))
const ctx=$('track').getContext('2d')
let mapXY,startFlag,litBars=0
const mapBase=document.createElement('canvas')
mapBase.width=ctx.canvas.width
mapBase.height=ctx.canvas.height
let builtCourse,builtAssets,builtSpecials
function buildWorld(){
 const assets=formaAssets(course.id),specials=formaAssets('specials')
 if(course===builtCourse&&assets===builtAssets&&specials===builtSpecials){showCourse();return}
 if(landscape){
  scene.remove(landscape)
  const resources=new Set()
  landscape.traverse(o=>{
   if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return
   if(o.isInstancedMesh)resources.add(o)
   if(o.geometry&&!o.isSprite)resources.add(o.geometry)
   for(const material of Array.isArray(o.material)?o.material:[o.material]){
    resources.add(material)
    for(const value of Object.values(material))if(value?.isTexture)resources.add(value)
   }
  })
  resources.forEach(r=>r.dispose())
 }
 landscape=new T.Group()
 landscape.userData.course=course.id
 landscape.matrixAutoUpdate=false
 scene.add(landscape)
 const night=course.zone===4||course.zone===13
 camera.far=['savanna','cairo'].includes(course.id)?1250:['rio','dubai'].includes(course.id)?950:440
 camera.updateProjectionMatrix()
 scene.fog.color.setHex(course.fog)
 scene.fog.density=['savanna','cairo'].includes(course.id)?.00158:course.id==='rio'?.00185:['sole','leipzig','dubai'].includes(course.id)?.00235:course.zone===10?.0031:.0046
 ambient.color.setHex(night?0xa9b8ff:0xffffff)
 sun.position.set(-5,9,-6)
 ambient.groundColor.setHex(0x98bbee);ambient.intensity=1.65
 if(course.id==='rio')sunset(sun,ambient)
 animate=raceWorld.world(landscape)
 cargo=raceWorld.breakables(landscape)
 sky=paint(landscape)
 visuals.configure(prefs.graphics,landscape)
 // Start compilation during course selection, before the countdown.
 const selection=visuals.style.bloom?scene:player
 if(selection===player)renderer.compileAsync(landscape,camera,scene).catch(error=>console.warn('Track warmup',error))
 renderer.compileAsync(selection,camera,scene).catch(error=>console.warn('Course warmup',error))
 builtCourse=course;builtAssets=assets;builtSpecials=specials
 const samples=Array.from({length:601},(_,i)=>point(i*length/600).p)
 const bounds=new T.Box3().setFromPoints(samples),center=bounds.getCenter(new T.Vector3())
 const scale=Math.min(360/(bounds.max.x-bounds.min.x),192/(bounds.max.z-bounds.min.z))
 const project=p=>[200+(p.x-center.x)*scale,115+(p.z-center.z)*scale]
 startFlag=placeFlag(samples.map(project))
 const route=mapRoute(project)
 mapXY=route.marker
 const circuitPath=new Path2D(),branchPath=new Path2D()
 const circuit=route.trace(circuitPath),branch=route.trace(branchPath)
 samples.forEach((p,i)=>{
  const d=i*length/600
  if(citySplit(d))circuit.moveTo(...project(p))
  else circuit.lineTo(...project(p))
 })

 for(const {center,span} of blocks())for(const s of [-1,1]){
  branch.moveTo(...project(point(center-span).p))
  for(let t=-span;t<=span;t+=2)branch.lineTo(...project(roadPoint(center+t,s*4.75).p))
 }
 // Mark the actual side lanes, including the express entrance and secret cut.
 for(const [start,end,offset] of [[layout.cut,layout.cut+160,-5.1],...(course.express?[[110,336,15]]:[])]){
  branch.moveTo(...project(point(start).p))
  for(let d=start;d<=end;d+=2){
   const f=T.MathUtils.smoothstep(d,start,start+36)*(1-T.MathUtils.smoothstep(d,end-36,end))
   branch.lineTo(...project(point(d,offset*f).p))
  }
 }
 branch.moveTo(...project(point(layout.fork).p))
 for(let t=0;t<=layout.span;t+=2){
  const x=layout.side*4.75*Math.min(1,t/18,(layout.span-t)/18)
  branch.lineTo(...project(roadPoint(layout.fork+t,x).p))
 }
 // The course path is static. Only the markers change during a race.
 const base=mapBase.getContext('2d')
 base.clearRect(0,0,mapBase.width,mapBase.height)
 base.strokeStyle='#07162c';base.lineWidth=13;base.stroke(circuitPath)
 base.strokeStyle='#f6fbff';base.lineWidth=7;base.stroke(circuitPath)
 base.strokeStyle='#14ffc7';base.lineWidth=4;base.stroke(branchPath)
 document.title='Apex Rush • '+course.name
 showCourse()
}
function showCourse(){
 const best=bestLap(course.id)
 $('classicBest').hidden=!best
 $('classicBest').textContent=best?t('Beste Runde')+' · '+clock(best):''
 $('courseName').textContent=$('mapName').textContent=course.name.toUpperCase()
 $('courseInfo').textContent=t('STRECKE')+' '+String(courses.indexOf(course)+1).padStart(2,'0')+' / '+String(courses.length).padStart(2,'0')+'   ·   '+(length/1000).toFixed(2).replace('.',prefs.lang==='en'?'.':',')+' KM'
}
const mapDue=presentationClock(),mapPositions=[]
let lastMap,lastMode
function drawMap(dt){
 const cut=lastMap!==mapXY||lastMode!==mode
 if(!mapDue(dt,prefs.graphics==='low'||adaptive.effectScale<.8?30:60,cut))return
 lastMap=mapXY
 lastMode=mode
 let changed=cut||mapPositions[0]!==player.position.x||mapPositions[1]!==player.position.z
 mapPositions[0]=player.position.x
 mapPositions[1]=player.position.z
 let n=2
 for(const b of bots){
  if(b.gone)continue
  const p=b.mesh.position
  if(mapPositions[n]!==p.x||mapPositions[n+1]!==p.z)changed=true
  mapPositions[n++]=p.x
  mapPositions[n++]=p.z
 }
 if(!changed&&mapPositions.length===n)return
 mapPositions.length=n
 ctx.clearRect(0,0,400,230)
 ctx.drawImage(mapBase,0,0)
 drawMarkers(ctx,mapXY,bots,player,startFlag)
}
const savedLaps=Number(session.values.get('apex-laps'))
let laps=Number.isInteger(savedLaps)?T.MathUtils.clamp(savedLaps,1,3):1
function showLaps(){
 $('lapCount').textContent=laps
 $('fewer').disabled=laps===1
 $('more').disabled=laps===3
}
showLaps()
for(const [id,delta] of [['fewer',-1],['more',1]]){
 $(id).onclick=()=>{
  if(!$('raceDialog').open)return
  laps=T.MathUtils.clamp(laps+delta,1,3)
  showLaps()
  showOptions()
  session.values.set('apex-laps',laps)
 }
}
const film=broadcast()
const viewer=spectator(()=>party.returnToLobby())
let phase=0
const createMixer=mixerControls($('levels'))
let context,limiter,cues,mix
let mode='menu',driver,elapsed,count,rank,audio,sky,sound=prefs.sound
let useAction=session.values.get('apex-mode')==='action',items,itemView
const modeButtons=[...$('gameModes').children]
const opponentButtons=[...$('opponents').querySelectorAll('button')]
const savedLevel=session.values.get('apex-opponents')
let difficulty=opponentButtons.some(button=>button.dataset.level===savedLevel)?savedLevel:'medium'
{
 const level=new URLSearchParams(location.search).get('opponents')
 if(['easy','medium','hard','none'].includes(level))difficulty=level
}
function showOptions(){
 const level=opponentButtons.find(button=>button.dataset.level===difficulty)
 $('raceSummary').textContent=[course.name,t(useAction?'Action':'Klassisch'),laps+' '+t(laps===1?'Runde':'Runden'),t('GEGNER')+' '+level.textContent].join(' · ')
 for(const button of modeButtons)button.setAttribute('aria-pressed',String((button.dataset.mode==='action')===useAction))

 for(const button of opponentButtons)button.setAttribute('aria-pressed',String(button.dataset.level===difficulty))
}
function setupOpponents(){
 const count=difficulty==='none'?0:5
 ensureFleet(count)
 bots=fleet.slice(0,count)
 for(const b of fleet)b.mesh.visible=b.i<count
 for(const b of bots)b.difficulty=difficulty
}
for(const button of opponentButtons)button.onclick=()=>{
 if(!$('raceDialog').open||difficulty===button.dataset.level)return
 difficulty=button.dataset.level
 showOptions()
 session.values.set('apex-opponents',difficulty)
}
modeButtons.forEach(button=>button.onclick=()=>{
 useAction=button.dataset.mode==='action'
 showOptions()
 session.values.set('apex-mode',button.dataset.mode)
})
$('raceOptions').onclick=()=>{
 showCourse()
 $('raceDialog').showModal()
 modeButtons[Number(useAction)].focus({preventScroll:true})
}
$('raceDone').onclick=$('raceApply').onclick=()=>$('raceDialog').close()
function prepareItems(enabled){
 itemView?.clear()
 if(items)for(const {car} of items.cars)car.power=null
 items=itemView=null
 if(!enabled)return
 driver.itemSeed=crypto.getRandomValues(new Uint32Array(1))[0]
 items=online?network.inventory():offlineAction(driver,bots)
 itemView=actionView(scene,items,[player,...bots.map(b=>b.mesh)],$('throwItem'))
}
function itemInput(e){
 return mode==='race'&&items&&!document.querySelector('dialog[open]')&&
  (e.target===$('throwItem')||!e.target.closest('button,input,select,a'))
}
window.addEventListener('contextmenu',e=>{if(itemInput(e))e.preventDefault()})
window.addEventListener('pointerdown',e=>{
 if(!itemInput(e)||![0,2].includes(e.button))return
 if(e.pointerType!=='mouse'&&e.target!==$('throwItem'))return
 items.launch(undefined,e.button===2)
})
const adaptive=adaptiveResolution(renderer,()=>{
 keys.clear()
 if(!online&&(mode==='race'||mode==='count'))setMode('paused')
},()=>graphicsProfile(prefs.graphics).scale,()=>prefs.targetFps)
function resize(){
 adaptive.resize()
 camera.aspect=innerWidth/innerHeight
 camera.fov=prefs.fov
 camera.updateProjectionMatrix()

}
const saved=session.values.get('apex-course')
const initial=courses.find(c=>c.id===(new URLSearchParams(location.search).get('track')||saved))
if(initial&&initial!==course)loadCourse(initial)
let loading
function cancelSelection(){
 if(!loading)return
 loading=null
 $('start').disabled=$('raceOptions').disabled=false
 updateLabels()
}
async function startSolo(){
 $('result').textContent=''
 const pending=prepareRace(course.id)
 if(pending){
  loading=pending
  $('start').disabled=$('raceOptions').disabled=true
  $('label').textContent=course.name+' …'
  try{await pending}catch(error){
   console.warn('Course unavailable',error)
   if(loading!==pending)return
   cancelSelection()
   $('label').textContent=t('NOCHMAL')
   $('result').textContent=t('Strecke konnte nicht geladen werden. Bitte versuche es erneut oder lade die Seite neu.')
   return
  }
  if(loading!==pending)return
  cancelSelection()
  if(online||party?.open)return
 }
 buildWorld()
 setupOpponents()
 startRace()
}
$('chooseCourse').onclick=()=>chooseTrack($('chooseCourse'),course.id,next=>{
 loadCourse(next)
 showCourse()
 showOptions()
 session.values.set('apex-course',course.id)
 $('result').textContent=''
 updateLabels()
 preloadRace(course.id)
},!online&&!party?.open)
resize();window.addEventListener('resize',resize)
let podium,finishSolo,partyResult,recordLabel,previousBest,earnedMedals
let recorder,ghost,ghostCar
function showTarget(personal,best){
 showGhost(useAction?personal:raceGhost(course.id,length,personal))
 $('targetLap').firstChild.data=ghost?.developer?'◇ APEX':t('BESTZEIT')
 const time=ghost?.time??best
 $('targetTime').textContent=time?clock(time):'—'
}
function showGhost(lap){
 ghost=lap
 if(!lap)return
 if(!ghostCar){
  ghostCar=car(0x66eeff,false,false,true)
  scene.add(ghostCar)
 }
 ghostCar.userData.customize({type:lap.type,paint:lap.developer?0xb597ff:0x66eeff,rim:0xc2faff,tint:0x227999,plate:lap.developer?'APEX':'GHOST'})
 ghostCar.userData.shade.visible=false
 ghostCar.traverse(part=>{
  if(part.isSprite)part.visible=false
  if(!part.isMesh)return
  const mat=part.material
  mat.transparent=true
  mat.opacity=.28
  mat.depthWrite=false
  mat.side=T.FrontSide
  if(mat.emissive)mat.emissive.setHex(0x165461)
 })
}
function showResults(){
 podium??=createPodium()
 return podium.show(player,driver,finishSolo?.(),online?partyResult??party:null)
}
function reset(randomize=true){
 earnedMedals=undefined
 clearMedals()
 recorder=ghost=undefined
 if(ghostCar)ghostCar.visible=false
 $('pos').parentElement.hidden=false
 $('targetLap').hidden=true
 prepareItems(false)
 recordLabel=undefined
 finishSolo=partyResult=null
 for(const o of obstacles)o.hit=undefined
 film.reset()
 moments.reset()
 audience.reset()
 cargo?.reset()
 for(const b of bots)Object.assign(b,{counterUntil:0,reactionUntil:0,slip:0,bodyRoll:0,crestAir:false})
 const gridStyles=new Float64Array(6)
 gridStyles[0]=crypto.getRandomValues(new Uint32Array(1))[0]
 if(!kern.raceStage(13,gridStyles))throw Error('Ungültige Startaufstellung')
 if(randomize){
  const grid=randomGrid()
  bots.forEach((b,i)=>{b.mesh.userData.customize(grid[i]);b.type=grid[i].type})
 }
 marks(null);driver=newDriver(player.userData.type,online);elapsed=0;rank=bots.length+1;puffs(driver,0,true)
 driver.topSpeed=0
 driver.onCue=(event,value)=>{
  if(event==='perfectLanding'||event==='drift'&&value)audience.react(driver.time,.85)
  perfectAction(event,value)
  if(sound)audio?.event(event,value)
 }
 bots.forEach(b=>{Object.assign(b,{style:styles[gridStyles[1+b.i]],reserve:undefined,clearAt:0,orbit:false,gridD:undefined,gear:1,shift:0,launched:false,turbo:0,boost:false,d:9+b.i*7,speed:0,finish:0,previousGap:undefined,rewardAt:0,yaw:0,x:b.i%2?4.5:-4.5,air:false,lift:0,tilt:0,landing:0})})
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
 cancelSelection()
 switchShowroom(true,()=>{
  before?.()
  reset(false)
  setMode('garage')
 })
}
let garageType=player.userData.type
const preview=garage(player,renderer.domElement,closeGarage,()=>{
 if(mode==='garage'&&sound&&garageType!==player.userData.type)audio?.event('swap',player.userData.type)
 garageType=player.userData.type
 party?.carChanged()
})
$('custom').onclick=()=>openGarage()
function finishReport(){
 const best=Math.min(...driver.lapTimes)
 const record=recordLabel?' · '+t(recordLabel)+(recordLabel==='Rekord'?' '+previousBest:''):''
 return course.name+(online?'':'  ·  '+clock(driver.lastLap))+(laps>1?'  ·  '+laps+' '+t('Runden')+'\n'+t('Beste Runde')+'  '+clock(best):'')+record+'\n'+driver.score+' '+t('Punkte')
}
function updateLabels(){
 $('home').textContent=t(online?'Weiter zur Lobby':'Zurück zur Lobby')
 $('label').textContent=t(mode==='paused'?'WEITER':mode==='end'?'NOCHMAL':'SPIELEN')
 $('headline').textContent=mode==='paused'?'PAUSE':''
 if(mode==='menu')showOptions()
 if(mode==='end')$('placement').textContent=t(['','ERSTER','ZWEITER','DRITTER','VIERTER','FÜNFTER','SECHSTER'][rank])
}
function raceScreen(next,previous){
 if(next==='intro'&&previous==='paused')return 'restart'
 if(['intro','race','count','replay','spectate'].includes(next))return 'start'
 if(next==='grid')return 'load'
 if(next==='paused')return 'pause'
 return next==='end'?'end':'menu'
}
function setMode(next){
 // Compile the complete field while the track is on screen.
 if(next==='intro'||next==='grid')renderer.compileAsync(scene,camera).catch(error=>console.warn('Grid warmup',error))
 cancelSelection()
 if(next!=='race')$('perfectAction').hidden=true
 const previous=mode
 mode=next
 hudHidden($('stunt'),true)
 $('raceOptions').hidden=mode!=='menu'
 if(mode==='replay')prepareItems(false)
 if(mode!=='race')$('throwItem').hidden=true
 viewer.show(mode==='spectate',!!party?.room?.series.length)
 phase=0
 document.body.dataset.mode=mode
 session.screen(raceScreen(mode,previous))
 const editing=mode==='garage',end=mode==='end',paused=mode==='paused',running=['race','count'].includes(mode)
 for(const b of bots)b.mesh.visible=!end&&!b.gone
 $('garage').hidden=!editing
 $('partyRace').hidden=!online||!running
 $('racerNames').hidden=!online||!running
 $('custom').hidden=mode!=='menu'
 $('emote').hidden=mode!=='menu'
 if(mode!=='menu'){
  $('moves').hidePopover()
  lobby.resetEmotes()
 }
 if(mode==='menu')document.title='Apex Rush'
 if(mode==='intro'||mode==='count')document.title='Apex Rush • '+course.name
 $('speed').hidden=!running
 $('map').hidden=!running
 hudHidden($('effect'),true)
 document.body.classList.toggle('editing',editing)
 $('menu').hidden=!paused&&!end&&mode!=='menu'
 $('menu').classList.toggle('overlay',paused)
 $('racing').hidden=mode!=='race'
 $('stats').hidden=!running
 $('pause').hidden=mode!=='race'||online
 document.querySelector('header .tools').hidden=running||mode==='intro'
 $('reset').hidden=!paused||online

 $('start').hidden=online&&end
 updateLabels()
 $('home').hidden=!paused&&!end
 $('nextRace').hidden=true
 if(end&&online)party.podiumControls()
 $('result').textContent=end?finishReport():''
 const raceMenu=online&&mode==='race'
 if(raceMenu)$('partyResume').before($('help'))
 else $('reset').before($('help'))
 $('help').hidden=!paused&&!raceMenu
 $('awards').hidden=!end
 $('cameraLabel').hidden=mode!=='replay'&&mode!=='intro'
 if(mode==='intro')$('cameraLabel').textContent=course.name
 $('skipReplay').hidden=mode!=='replay'
 if(mode==='replay'){
  $('cameraLabel').textContent=t('ZIEL')+'   /   '+driver.lastLap.toFixed(3).replace('.',prefs.lang==='en'?'.':',')+' S'
  $('skipReplay').textContent=prefs.lang==='en'?'Skip  »':'Überspringen  »'
  replayPressed=skipButton()
 }
 if(end){
  const award=showResults()?1:rank
  $('awards').style.color=['','#ffda64','#dfedff','#ffae79'][award]||'white'
  $('cup').style.display=award>3?'none':''
  confetti($('confetti'),award)
  if(sound)cues?.celebrate(award)
  if(!online&&earnedMedals)showMedals(earnedMedals,tier=>{if(sound)audio?.event('medal',tier)})
  earnedMedals=undefined
 }else $('confetti').replaceChildren()
 document.querySelector('footer').hidden=!running
 delete $('launch').dataset.tick
 $('launch').hidden=mode!=='count'
 if(!running)keys.clear()
}
function startRace(){
 reset()
 pilot.reset(driver,{track:course.id,action:useAction,bots:bots.length,laps})
 if(!online){
  if(!useAction||!bots.length)recorder=lapRecorder(driver,length)
  if(!bots.length){
   const best=useAction?undefined:bestLap(course.id)
   const personal=loadGhost(course.id,useAction,length,best)
   showTarget(personal,best)
   $('pos').parentElement.hidden=true
   $('targetLap').hidden=false
  }
 }
 pressedAt=undefined
 prepareItems(useAction)
 count=countdownMs/1000
 goAt=undefined
 setMode('intro')
}
function start(){
 if(online||party?.open||loading)return
 if(sound)enableAudio()
 if(mode==='menu')return startSolo()
 if(mode==='paused')setMode(count>0?'count':'race')
 else if(mode==='end')startRace()
}
$('home').onclick=()=>{if(online)return party.returnToLobby();reset();setMode('menu')}
$('start').onclick=start
$('pause').onclick=()=>setMode('paused')
$('reset').onclick=startRace
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
// Engine recordings arrive after the menu. Cues and music work without them.
function startEngines(){
 if(audio)return
 const pending=prepareAudio()
 if(pending)pending.then(startEngines,error=>console.warn('Engine sounds unavailable',error))
 else audio=createAudio(context,mix,cues)
}
function enableAudio(){
 if(!sound||!window.AudioContext)return
 if(!context){
  context=new AudioContext()
  limiter=context.createDynamicsCompressor()
  limiter.connect(context.destination)
  mix=createMixer(context,limiter)
  cues=createCues(context,mix.fx)
 }
 startEngines()
 if(context.state==='suspended')context.resume()
 return cues
}
document.addEventListener('pointerdown',enableAudio,{once:true})
document.addEventListener('keydown',enableAudio,{once:true})
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button&&!button.dataset.move&&!button.hasAttribute('data-key')&&!['start','reset'].includes(button.id))enableAudio()?.click()
})
$('sound').onclick=()=>{
 prefs.sound=sound=!sound
 savePreferences()
 if(!sound)cues?.mute()
 if(sound)enableAudio()
 showSound()
}
function showSound(){
 $('waves').setAttribute('d',sound?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 $('sound').ariaLabel=t(sound?'Ton ausschalten':'Ton einschalten')
}
let view=prefs.view
const heldCodes=new Map()
settings(()=>{
 keys.clear();heldCodes.clear()
 if(!online&&['race','count'].includes(mode))setMode('paused')
},id=>{
 if(id==='graphics'){if(landscape)visuals.configure(prefs.graphics,landscape);resize()}
 if(id==='lang'){
  updateLabels()
  if(mode==='end'&&online)party.podiumControls()
  if(party?.open&&party.room)party.refresh()
  if(mode==='end'){showResults();$('result').textContent=finishReport()}
  if(mode==='garage')$('model').querySelector('strong').textContent=t(models[player.userData.type])
  $('sound').ariaLabel=t(sound?'Ton ausschalten':'Ton einschalten')
 }
})
showSound()
let pressedAt
function press(k){
 if(k==='w'&&!keys.has(k)){
  if(mode==='count')pressedAt=count
  if(mode==='race'&&!keys.has('s'))launch(driver,-elapsed)
 }
 keys.add(k)
}
window.addEventListener('keydown',e=>{
 if($('preferences').open||$('courseList').open)return
 if($('moves').matches(':popover-open')||e.target===$('emote')&&e.key===' ')return
 if(e.repeat||party?.open)return
 if($('raceDialog').open){
  const group=[opponentButtons,modeButtons].find(buttons=>buttons.includes(e.target))
  if(group&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   group[(group.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+group.length)%group.length].focus()
  }
  return
 }
 if(mode==='menu'&&e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return
 if(mode==='replay'&&['Enter','Escape',' '].includes(e.key)){
  e.preventDefault();leaveReplay();return
 }
 if(mode==='spectate'){viewer.key(e);return}
 if(online&&mode==='end'&&['Enter','Escape',' '].includes(e.key)){
  if($('cupDialog').open||e.target.tagName==='BUTTON'&&e.key!=='Escape')return
  e.preventDefault()
  if(!$('nextRace').hidden){
   if(e.key!=='Escape'&&!$('nextReady').hidden)$('nextReady').click()
  }else party.returnToLobby()
  return
 }
 if(online&&(e.key==='Escape'||action(e)==='p')&&['race','count'].includes(mode)){e.preventDefault();keys.clear();party.refresh();return}
 if(mode==='garage'){
  if(e.key==='Escape'){e.preventDefault();closeGarage()}
  return
 }
 if(e.target.tagName==='BUTTON'&&e.key==='Enter')return
 if(e.ctrlKey||e.altKey||e.metaKey)return
 const k=action(e)
 if(k||e.key===' ')e.preventDefault()
 if(['chase','hood','bumper'].includes(k)&&['race','paused','count'].includes(mode)){
  prefs.view=view=k
  savePreferences()
  return
 }
 if(e.key==='Enter'||(e.key===' '&&mode==='menu')){e.preventDefault();start()}
 if(!online&&(k==='p'||e.key==='Escape')){
  if(mode==='paused')start();else if(mode==='race'||mode==='count')setMode('paused')
 }
 if(mode==='menu'&&k==='w')start()
 if(k){heldCodes.set(e.code,k);press(k)}
})
window.addEventListener('keyup',e=>{
 const k=heldCodes.get(e.code)
 heldCodes.delete(e.code)
 if(k&&![...heldCodes.values()].includes(k))keys.delete(k)
})
inputFocus(window,()=>{heldCodes.clear();keys.clear();if(!online&&(mode==='race'||mode==='count'))setMode('paused')})
touchButtons(document.querySelectorAll('[data-key]'),press,k=>keys.delete(k))
function clock(t){const cs=Math.round(t*100);return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0')}
let controls=keys
const network=createNetworkRace()
globalThis.kernParty=Object.freeze({status:network.status})
function pollControls(){
 const pad=standardGamepad()
 const previous=controls.gas
 controls=keys
 if(!pad)return
 controls=new Set(keys)
 const axis=pad.axes[0]||0
 controls.axis=Math.sign(axis)*Math.max(0,(Math.abs(axis)-.11)/.89)**1.35
 controls.gas=pad.buttons[7].value>.05?pad.buttons[7].value:0
 controls.brake=pad.buttons[6].value>.05?pad.buttons[6].value:0
 if(pad.buttons[0].pressed)controls.add(' ')
 if(pad.buttons[2].pressed)controls.add('shift')
 if(!previous&&controls.gas&&!keys.has('w')){
  if(mode==='count')pressedAt=count
  if(mode==='race'&&!controls.brake&&!keys.has('s'))launch(driver,-elapsed)
 }
}
function drive(dt){
 pilot.begin(driver)
 if(online)return network.step()
 elapsed+=dt
 const completed=driver.lapTimes.length
 const previousNotice=driver.notice
 driveCar(driver,controls,dt)
 if(driver.notice>previousNotice&&driver.message.startsWith('IDEALLINIE'))perfectAction('line')
 driver.topSpeed=Math.max(driver.topSpeed,driver.v)
 if(completed===driver.lapTimes.length)recorder?.update()
 if(completed<driver.lapTimes.length){
  if(sound&&driver.lapTimes.length===laps-1)cues?.race('lastLap')
  const time=driver.lapTimes.at(-1)
  const result=saveLap(course.id,time,online,useAction)
  if(recorder){
   if(result?.improved||(useAction&&!bots.length&&betterLap(time,ghost?.time))){
    const lap=recorder.finish(time)
    saveGhost(course.id,useAction,lap)
    if(!bots.length&&driver.lapTimes.length<laps){
     showTarget(lap,time)
    }
   }
   recorder=driver.lapTimes.length<laps?lapRecorder(driver,length):undefined
  }
  if(result?.improved){
   recordLabel='Neuer Rekord'
   if(sound&&result.previous)cues?.race('record')
  }else if(result&&!recordLabel){
   recordLabel='Rekord'
   previousBest=clock(result.previous)
  }
 }
 const goal=laps*length
 advanceBots(bots,driver,elapsed,dt,goal)
 rank=offlineField(driver,bots,goal)
 moments.update(driver)
 items?.step(dt)
 marks(driver)
 film.record(driver,bots,elapsed,driver.distance>=goal)
 if(driver.distance>=goal){
  finishSolo=finishField(bots,elapsed,goal)
  earnedMedals=awardMedals(course.id,driver.lapTimes,useAction)
  if(sound)cues?.finish()
  film.finish(driver)
  driver.boost=false
  setMode('replay')
 }
}
const driftFeedback=driftDisplay()
const nightFog=new T.Color(0x30265d),nightAmbient=new T.Color(0xbab5ff)
const breakableCars=[]
function place(mesh,d,lateral,vehicle,yaw=0,charge=null){
 const {p,q,up}=roadPoint(d,lateral)
 mesh.position.copy(p).addScaledVector(up,vehicle.lift);mesh.quaternion.copy(q);mesh.rotateX(vehicle.tilt)
 mesh.rotateY(-yaw);mesh.rotateZ(vehicle.airRoll||0)
 mesh.userData.animate(vehicle,charge)
 const shade=mesh.userData.shade
 shade.position.y=vehicle.air?.035-vehicle.lift:.018
 shade.rotation.x=-Math.PI/2-vehicle.tilt
 shade.material.opacity=1-vehicle.lift*.16
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function render(dt){
 if(!adaptive.available)return
 if(mode==='end'){
  audio?.update(driver,bots,false,mode,sound,rank)
  podium.render(renderer,phase)
  return
 }
 if(mode==='spectate'){
  renderSpectator(dt)
  return
 }
 const stage=driftLevel(driver.driftPoints)
 const feedbackDrift=driftFeedback(driver,stage,mode==='race',reducedMotion.matches)
 const color=feedbackDrift.color
 sparks(feedbackDrift.sparks,color,driver.time,mode==='race'&&!driver.air,driver.scrape?driver.wallSide:elapsed<driver.rubUntil?driver.rubSide:0,adaptive.effectScale)
 if(mode==='menu'){
  audio?.update(driver,bots,false,mode,sound)
  lobby.render(renderer,dt,showroomMove?phase:1);return
 }
 if(mode==='garage'){
  audio?.update(driver,bots,false,mode,sound)
  preview(renderer,dt);return
 }
 const turbo=driver.turbo>0&&driver.boost&&driver.padTime<=0
 hudHidden($('effect'),mode!=='race'||(!turbo&&driver.padTime<=0))
 hudText($('effect'),turbo?t(feedbackDrift.label):driver.pad>0?'BOOST':'TEMPO −')
 $('effect').style.color=turbo?feedbackDrift.boostColor:driver.pad>0?'#29ffbb':'#ff6243'

 const {distance,x,v,yaw}=driver
 place(player,distance,x,driver,yaw,feedbackDrift.light)
 if(ghostCar){
  const pose=ghost&&mode==='race'&&ghostPose(ghost,driver.time-driver.lastLap)
  ghostCar.visible=!!pose
  if(pose)place(ghostCar,pose.distance,pose.x,pose,pose.yaw)
 }
 for(const b of bots)place(b.mesh,b.d,b.x,b,b.yaw)
 atmosphere(mode==='race',player,driver,bots,elapsed,online)
 breakableCars.length=0
 if(mode==='race'){
  breakableCars.push(driver)
  for(const b of bots)breakableCars.push(b)
 }
 cargo.draw(elapsed,distance,breakableCars,sound?smashSound:null,moments.chainBreak)
 const stunt=driver.stunt
 hudHidden($('stunt'),!stunt||mode!=='race'||driver.time>=stunt.until||stunt.name==='DOPPELSCHLAG')
 if(!$('stunt').hidden)hudText($('stunt'),t(stunt.name)+'  +'+stunt.earned+' PTS'+(stunt.flow>1?'  ·  FLOW ×'+stunt.flow:''))
 if(mode==='race'||mode==='count')itemView?.draw()
 driveCamera(camera,player,driver,view,mode,dt,prefs,reducedMotion.matches)
 hudHidden($('draftMeter'),!driver.draft)
 if(driver.draft)$('draftMeter').style.setProperty('--tow',Math.round(driver.tow*100)+'%')
 if(mode==='count')showcase(camera,driver,mode,countdownMs/1000-count)
 const flying=mode==='grid'||mode==='intro'
 const flyDistance=flying?flyover(camera,length,reducedMotion.matches?0:phase,mode==='intro'):distance
 let replay
 const freeze=mode==='replay'&&phase>=film.freezeAt
 if(mode==='replay'){
  const pose=film.replay(camera,phase,[player,...bots.map(b=>b.mesh)],place)
  const inverse=camera.quaternion.clone().invert()
  const local=player.position.clone().sub(camera.position).applyQuaternion(inverse)
  const field=bots.filter(b=>!b.gone).map(b=>({
   car:b,local:b.mesh.position.clone().sub(camera.position).applyQuaternion(inverse)
  }))
  replay={pose,field,pan:local.x/Math.max(1,local.length()),volume:freeze?0:Math.min(1,9/local.length())}
 }
 sky(camera,driver.time)
 if(course.zone===0){
  const night=nightfall(driver.time)
  scene.fog.color.setHex(course.fog).lerp(nightFog,night)
  sun.intensity=(2.1-1.6*night)*visuals.style.sunIntensity
  ambient.color.setHex(0xffffff).lerp(nightAmbient,night)
 }
 const reaction=mode==='race'||mode==='replay'||mode==='paused'
  ?audience.frame(driver.time+(mode==='replay'?phase:0),rank,distance,length,course.zone!==10&&course.id!=='sole',reducedMotion.matches)
  :undefined
 animate(mode==='paused'||freeze?0:dt,flying?phase:elapsed,flyDistance,camera,driver,laps,reaction)
 puffs(driver,mode==='race'?dt:0,mode==='replay',adaptive.effectScale,camera)
 hudText($('gear'),driver.gear===-1?'R':'G'+driver.gear)
 hudHidden($('gear'),mode!=='race')
 $('gear').style.color=driver.shift>0?'#29ffe9':'white'
 hudHidden($('brake'),mode!=='race'||!!driver.power||driver.air||v<brakeSpeed(distance+v*.6,x)+1)
 hudText($('km'),String(Math.round(v*3.6)).padStart(3,'0'))
 const lit=T.MathUtils.clamp(Math.ceil(2+v*20/(driver.gear===-1?reverseLimit:driver.spec.top)),0,bars.length)
 while(litBars<lit){
  bars[litBars].style.background=litBars>16?'#ff205f':'#36eeff'
  litBars++
 }
 while(litBars>lit)bars[--litBars].style.background=''
 hudText($('pos'),rank+' / '+(bots.length+1))
 hudText($('lap'),Math.min(laps,driver.lapTimes.length+1)+' / '+laps)
 hudText($('time'),clock(!online&&!bots.length?elapsed-driver.lastLap:elapsed))
 $('fill').style.transform='scaleX('+driver.nitro/100+')'
 hudText($('charge'),Math.floor(driver.nitro)+'%')
 $('nitro').classList.toggle('burning',driver.boost)
 if(driver.lastLap)hudText($('split'),t('RUNDE')+' '+driver.lapTimes.length+'  ·  '+clock(driver.lapTimes.at(-1)))
 hudHidden($('split'),!driver.lastLap||elapsed-driver.lastLap>3)
 const drifting=driver.driftPoints>0
 hudHidden($('stages'),!drifting)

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
 const feedback=driver.notice>0&&/^(PERFEKTE LANDUNG|TOR VERFEHLT|HÖHENROUTE|GEHEIMWEG|GÜTERZUG|CONTAINER|VERKEHR|SAVANNE|TOR VERPASST)/.test(driver.message)
 const multiplier=Math.min(5,driver.combo+1)*(1+(driver.switches||0)*.5)
 hudText($('reward'),t((feedback?driver.message:activityHint(driver)||routeHint(distance,x))||warning||feedbackDrift.bonus|| (driver.wheelspin>.55?'BURNOUT':drifting?driver.angle+'°  ·  '+(driver.precision>.46&&stage>=2?'PERFEKT ×':'DRIFT ×')+multiplier+'   '+Math.round(driver.driftPoints*multiplier)+' PTS':
  course.express&&wrap(distance)>86&&wrap(distance)<179?'EXPRESS  ↗  RECHTS':driver.notice>0?driver.message:hint?hint:driver.air?'FLUG · '+binding('w')+' / '+binding('s')+'  NEIGEN':driver.boost?'NITRO':driver.chain>0?'KOMBO ×'+driver.combo+' · '+driver.chain.toFixed(1)+' s':'')))
 drawMap(dt)
 audio?.update(driver,bots,driver.gear===-1?(controls.has('s')||controls.brake)&&!controls.has('w'):driver.prevGas>0,mode,sound,rank,replay)
 visuals.update(dt,driver,bots,roadFinish(driver)==='wet',mode==='race'&&(keys.has('s')||controls.brake>0),flying?camera.position:player.position)
 try{
  visuals.direct.value=mode!=='race'||!visuals.style.ao
  if(mode==='race')drawSpeed(scene,camera,driver,visuals.style.bloom,prefs.graphics!=='low',prefs.streaks&&!reducedMotion.matches,visuals.style)
  else renderer.render(scene,camera)
 }finally{visuals.direct.value=true;visuals.restore()}
 if(mode==='intro'&&!online&&goAt===undefined)goAt=performance.now()+introMs+countdownMs
 if(online&&(mode==='race'||mode==='count'))drawNames()
}
function skipButton(){
 return !!(standardGamepad()?.buttons[0]?.pressed)
}
let replayPressed=false
function leaveReplay(){
 if(mode==='replay')setMode(online&&party.room?.phase==='racing'?'spectate':'end')
}
$('skipReplay').onclick=leaveReplay
function updateReplay(field){
 const pressed=skipButton()
 if(phase>film.endAt||pressed&&!replayPressed)return leaveReplay()
 replayPressed=pressed
 if(phase>film.compareUntil)return
 const previous=film.duel
 const times=online?bots.map(b=>party.room?.players.find(p=>p.id===b.id&&p.place)?.time):field?.map(b=>b.finish)??[]
 const duel=film.compare(times,phase,online)
 if(duel&&duel!==previous){
  if(!previous)moments.photoFinish()
  const gap=Math.abs(duel.gap).toFixed(3).replace('.',prefs.lang==='en'?'.':',')
  $('cameraLabel').textContent=t('FOTOFINISH')+'   /   '+gap+' S'
 }
}
const metrics=performanceOverlay(renderer,new URLSearchParams(location.search).has('kernStats'))
const drawFrame=frameLimiter(metrics)
function frame(now,dt){
 adaptive.update(now,prefs.cap,mode)
 visuals.adapt(adaptive.effectScale)
 if(mode==='race'||mode==='count')pollControls()
 phase+=dt
 if(mode==='replay')updateReplay(finishSolo?.(40))
 if(mode==='spectate'&&party.room.phase!=='racing')setMode('end')
 if(!online&&mode==='race'&&driver.slow>0)dt*=.58
 if(mode==='intro'&&goAt!==undefined){
  const remaining=goAt-performance.now()
  phase=Math.max(0,(introMs+countdownMs-remaining)/1000)
  if(remaining<=countdownMs){
   setMode('count')
   dt=0
  }
 }
 if(mode==='count'){
  if(online)network.count()
  count=online?(goAt-performance.now())/1000:count-dt
  const held=controls.has('w')||controls.gas>0,open=count<=launchWindow
  // Split the wait between the two red lights. Green and its cue mark the boost window.
  const tick=open?0:count>(countdownMs/1000+launchWindow)/2?2:1
  const hint=$('launch')
  if(hint.dataset.tick!==String(tick)){
   if(sound)cues?.count(tick)
   hint.dataset.tick=tick
  }
  const gas=!online?t('GAS'):controls!==keys?'RT':matchMedia('(pointer:coarse)').matches?t('GAS'):binding('w')
  const prompt=held&&pressedAt<=launchWindow?t('BEREIT!'):
   held?(prefs.lang==='en'?'RELEASE '+gas:gas+' LOSLASSEN'):open?t('JETZT')+' '+gas+'!':gas+' '+t('BEI GRÜN')
  if(hint.lastElementChild.value!==prompt)hint.lastElementChild.value=prompt
  if(count<=0){
   dt=Math.min(.1,-count)
   if(held&&!controls.has('s')&&!controls.brake)launch(driver,pressedAt??countdownMs/1000)
   setMode('race')
  }
 }
 if(mode==='race'){
  const lights=$('launch')
  if(elapsed<.18&&!driver.launched){
   lights.hidden=false
   lights.dataset.tick='0'
   lights.lastElementChild.value=t('LOS!')
  }else if(!lights.hidden)lights.hidden=true
  pilot.frame(driver,dt,drive,()=>mode==='race')
 }
 if(adaptive.available) drawFrame(now,mode==='race'?t=>pilot.render(driver,()=>network.render(()=>render(t))):render,mode)
}
gameLoop(frame).start()
preloadRace(course.id)
if(sound)prepareAudio()?.catch(()=>{})

function smashSound(kind){audio?.event('smash',kind)}
function interpolateField(dt,goal,time){
 const now=performance.now()-goAt
 for(const b of bots)moveRemote(b,now,dt,goal,time)
}
function renderSpectator(dt){
 // Only consume remote poses. Never send a replay or a spectator position.
 const time=(performance.now()-goAt)/1000
 interpolateField(phase<=dt?1:dt,laps*length,time)
 const view=viewer.follow(camera,bots,dt,time,laps)
 if(!view){setMode('end');return}
 for(const b of bots){
  b.mesh.visible=!b.gone&&!b.finish
  if(b.mesh.visible)place(b.mesh,b.d,b.x,b,b.yaw)
 }
 sky(camera,time)
 animate(dt,time,view.distance,camera,view,laps)
 cargo.draw(time,view.distance,bots)
 audio?.update(view,[],false,'spectate',sound,rank,{pose:view,field:[],pan:0,volume:1})
 const visible=player.visible
 player.visible=false
 visuals.update(dt,view,bots,roadFinish(view)==='wet',false,camera.position)
 try{renderer.render(scene,camera)}finally{visuals.restore();player.visible=visible}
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
 if(course!==next)loadCourse(next)
 if(online)buildWorld()
}
party=initParty({
 cancelSelection,
 garage:openGarage,
 exitGarage(){setMode('menu')},
 lineup:lobby.lineup,
 emote:lobby.emote,
 audio(){if(sound)enableAudio()},
 joined(){if(sound)cues?.join()},
 left(){if(sound)cues?.leave()},
 config(){
  const {plate,...car}=player.userData.options
  return {track:course.id,laps,car,action:useAction}
 },
 prepare(room,id){
  solo={course,laps}
  online=true;keys.clear()
  trackForRace(courses.find(c=>c.id===room.track),room.laps)
  reset(false)
  const lanes=(i)=>(i-(room.players.length-1)/2)*3
  const gridSlot=room.players.findIndex(p=>p.id===id)
  driver.x=lanes(gridSlot)
  ensureFleet(room.players.length-1)
  for(const b of fleet)b.mesh.visible=false
  bots=room.players.filter(p=>p.id!==id).map((p,i)=>{
   const mesh=fleet[i].mesh
   mesh.userData.customize(p.car)
   const tag=document.createElement('span')
   tag.textContent=p.name;tag.hidden=true;$('racerNames').append(tag)
   return {mesh,tag,id:p.id,slot:room.players.indexOf(p),d:0,x:lanes(room.players.indexOf(p)),speed:0,yaw:0,lift:0,tilt:0,landing:0}
  })
  driver.id=id;network.reset()
  pilot.reset(driver,{track:course.id,action:room.action,bots:bots.length,laps})
  prepareItems(room.action)
  rank=gridSlot+1;setMode('grid')
 },
 go(delay){
  goAt=performance.now()+delay;pressedAt=undefined;count=delay/1000
  setMode(delay>countdownMs?'intro':'count')
 },
 resume(seq){network.resume(seq)},
 frame(message){network.receive(message)},
 update(room,id){
  const me=room.players.find(p=>p.id===id)
  if(room.phase==='lobby'&&me?.place)partyResult??={room,me:id}
  if(mode==='end')party.podiumControls()
  if(me?.place)rank=me.place
  for(const b of bots){
   const p=room.players.find(p=>p.id===b.id)
   b.gone=!p;b.finish=p?.place
   if(!p){b.mesh.visible=false;b.tag.remove()}
   else if(b.tag.textContent!==p.name)b.tag.textContent=p.name
  }
 },
 home(){
  if(!online)return
  online=false;bots=[]
  for(const b of fleet)b.mesh.visible=false
  $('racerNames').replaceChildren()
  trackForRace(solo.course,solo.laps)
  reset();setMode('menu')
 }
})
$('partyRace').onclick=()=>{keys.clear();party.refresh()}

import {predictionWindow,controlCadence} from './network-prediction.js'

// Only control samples cross the client-to-server boundary.
function createNetworkRace(){
 const cadence=controlCadence()
 const prediction=predictionWindow()
 let sequence=0,ack=0,lastTick=0,fire=0
 let latest=null,offsetD=0,offsetX=0,finished=false
 const dt=1/120
 function reset(){
  sequence=ack=lastTick=fire=offsetD=offsetX=0
  cadence.reset()
  prediction.reset();latest=null;finished=false
 }
 // A held control must survive a slow render frame. Stop renewing on loss of focus.
 const renewal=setInterval(()=>{
  if(online&&!finished&&(mode==='race'||mode==='count')&&party.room?.phase==='racing'){
   if(document.hidden||party.open)transmit({axis:0,gas:0,brake:0,hand:false,nitro:false})
   else transmit(sample())
  }
 },50)
 addEventListener('pagehide',event=>{if(!event.persisted)clearInterval(renewal)})
 function sample(){
  if(document.hidden||party.open)return {axis:0,gas:0,brake:0,hand:false,nitro:false}
  const k=controls
  let axis=k.axis||0
  for(const key of k)if(key==='a'||key==='d')axis=key==='a'?-1:1
  return {axis,gas:k.has('w')?1:k.gas||0,brake:k.has('s')?1:k.brake||0,
   hand:k.has(' '),nitro:k.has('shift')}
 }
 function transmit(input){
  const now=performance.now()
  if(!cadence.due(input,now,fire))return
  if(!party.input({...input,seq:sequence+1,fire}))return
  sequence++
  cadence.sent(input,now)
  fire=0
 }
 function predict(input){
  const k=Object.assign(new Set(),input)
  if(input.hand)k.add(' ')
  if(input.nitro)k.add('shift')
  driveCar(driver,k,dt)
  if(driver.distance>=laps*length){
   driver.distance=laps*length-.001
   driver.lapTimes.length=Math.min(laps-1,driver.lapTimes.length)
  }
 }
 function receive(m){
  if(!online||m.tick<=lastTick||m.seq<ack)return
  lastTick=m.tick;ack=m.seq
  for(const p of m.field){
   if(p.id===driver.id)continue
   const b=bots.find(b=>b.id===p.id)
   if(!b)continue
   b.power=p.power
   queuePose(b,p.pose,m.tick*1000/120,performance.now()-goAt)
  }
  if(!finished)latest=m
 }
 function reconcile(m){
  const d=driver.distance+offsetD,x=driver.x+offsetX
  Object.assign(driver,m.self)
  moments.update(driver)
  rank=driver.rank
  elapsed=m.tick*dt
  if(m.items&&items)items.sync(m)
  if(driver.finish){
   finished=true
   film.record(driver,bots,elapsed,true)
   party.finish()
   if(sound)cues?.finish()
   film.finish(driver);driver.boost=false
   setMode('replay')
   return
  }
  // Never replay audio or item commands during reconciliation.
  const cue=driver.onCue
  driver.onCue=undefined
  try{prediction.reconcile(m.tick,predict)}finally{driver.onCue=cue}
  elapsed=prediction.tick*dt
  offsetD=Math.abs(d-driver.distance)<6?d-driver.distance:0
  offsetX=Math.abs(x-driver.x)<2?x-driver.x:0
 }
 function step(){
  if(latest){const m=latest;latest=null;reconcile(m)}
  if(finished)return
  const input=sample()
  transmit(input)
  if(prediction.tick>=Math.ceil((performance.now()-goAt)*.12)+2)return
  if(!prediction.advance(input))return
  predict(input)
  elapsed=prediction.tick*dt
  offsetD*=correctionWeight(dt,offsetD,6);offsetX*=correctionWeight(dt,offsetX,2)
  interpolateField(dt,laps*length,elapsed)
  marks(driver);film.record(driver,bots,elapsed,false)
 }
 function render(draw){
  if(!online)return draw()
  const d=driver.distance,x=driver.x
  try{driver.distance+=offsetD;driver.x+=offsetX;return draw()}
  finally{driver.distance=d;driver.x=x}
 }
 function inventory(){
  const boxes=partyRows().flatMap(d=>[-5,0,5].map(x=>({d,x,ready:0})))
  const cars=[driver,...bots].map(car=>({car,kind:null})),shots=[]
  let time=0
  return {boxes,cars,shots,get time(){return time},
   launch(_,back){if(cars[0].kind!=null)fire=back?-1:1},
   sync(m){
    time=m.items.time
    boxes.forEach((b,i)=>b.ready=m.items.boxes[i])
    for(const entry of cars)entry.kind=m.field.find(f=>f.id===entry.car.id)?.kind??null
    const byId=new Map(shots.map(s=>[s.serial,s]))
    shots.splice(0,shots.length,...m.items.shots.map(s=>Object.assign(byId.get(s.serial)??{},s)))
   }
  }
 }
 function resume(seq){
  sequence=seq
  latest=null
  for(const b of bots){b.samples=[];b.playback?.reset()}
  prediction.reset(lastTick)
  offsetD=offsetX=fire=0
  cadence.reset()
 }
 return {resume,reset,receive,step,render,inventory,count:()=>transmit(sample()),
  status:()=>({net:party.stats(),sequence,ack,lastTick,localTick:prediction.tick,finished,rank,mode,distance:driver.distance})}
}
