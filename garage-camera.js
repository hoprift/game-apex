import * as T from 'three'

const views={
 threeQuarter:[Math.PI-.85,.29],front:[Math.PI,.17],side:[Math.PI/2,.18],
 rear:[0,.18],roof:[Math.PI/2,Math.PI/2-.001],low:[Math.PI-.97,-.08]
}
const angles={
 wheel:[Math.PI/2,.12],wing:[.54,.35],bumper:[Math.PI-.46,.22],
 diffuser:[.43,.2],hood:[Math.PI-.45,.65]
}
export function cameraControls(panel,canvas,model){
 const bar=document.createElement('div')
 bar.id='garageCamera'
 bar.innerHTML=`
  <div class="cameraPicker" role="group" aria-label="Kameraposition">
   <button aria-label="Vorherige Ansicht">❮</button>
   <div aria-live="polite">
    <span data-view="threeQuarter">Schrägansicht</span><span data-view="front" hidden>Front</span>
    <span data-view="side" hidden>Seite</span><span data-view="rear" hidden>Heck</span>
    <span data-view="roof" hidden>Dach</span><span data-view="low" hidden>Bodenperspektive</span>
    <span data-view="free" hidden>Freie Kamera</span><span data-view="wheel" hidden>Rad</span>
    <span data-view="wing" hidden>Heckflügel</span><span data-view="bumper" hidden>Frontstoßstange</span>
    <span data-view="diffuser" hidden>Heckstoßstange</span><span data-view="hood" hidden>Motorhaube</span>
   </div>
   <button aria-label="Nächste Ansicht">❯</button>
  </div>
  <button aria-pressed="false" aria-label="Automatische Drehung" title="Automatische Drehung">
   <svg viewBox="0 0 24 24"><path d="M20 11a8 5 0 1 0-5 6M16 7l4 4 3-5M9 10l5 3-5 3Z"/></svg><span>Auto</span>
  </button>
  <button aria-label="Verkleinern">−</button><button aria-label="Vergrößern">+</button>
  <button aria-label="Kamera zurücksetzen" title="Kamera zurücksetzen"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>`
 panel.after(bar)
 const labels=bar.querySelectorAll('[data-view]')
 const [prev,next,spin,out,into,reset]=bar.querySelectorAll('button')
 const names=Object.keys(views)
 let current='threeQuarter'
 function show(name){
  if(current===name)return
  current=name
  for(const label of labels)label.hidden=label.dataset.view!==name
 }
 const clamp=T.MathUtils.clamp
 let [yaw,pitch]=views.threeQuarter
 let azimuth=yaw,elevation=pitch,scale=1,zoom=1,auto=false,detail=null,radius=7.2,frame=0
 function rotate(enabled){
  auto=enabled
  spin.setAttribute('aria-pressed',auto)
  if(auto)show('free')
 }
 function focus(part){
  if(!part){
   if(detail)preset('threeQuarter')
   return
  }
  rotate(false)
  detail=part
  show(part);scale=1
  ;[yaw,pitch]=angles[part]
 }
 function preset(name){
  detail=null;rotate(false)
  show(name);scale=1
  ;[yaw,pitch]=views[name]
 }
 function step(direction){
  const index=names.indexOf(current)
  if(index<0)return preset(direction>0?names[0]:names.at(-1))
  preset(names[(index+direction+names.length)%names.length])
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 reset.onclick=()=>preset('threeQuarter')
 spin.onclick=()=>{
  detail=null
  if(!auto) pitch=.24
  rotate(!auto)
 }
 function magnify(factor){scale=clamp(scale*factor,.72,3)}
 out.onclick=()=>magnify(1/1.2)
 into.onclick=()=>magnify(1.2)
 canvas.addEventListener('wheel',e=>{
  if(panel.hidden)return
  e.preventDefault()
  magnify(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-180,180)*.0016))
 },{passive:false})
 const points=new Map()
 function span(){
  const [a,b]=points.values()
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
 }
 canvas.onpointerdown=e=>{
  if(panel.hidden||points.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e)
 }
 canvas.onpointermove=e=>{
  const last=points.get(e.pointerId)
  if(!last||panel.hidden)return
  const distance=points.size===2?span():0
  points.set(e.pointerId,e)
  if(distance){magnify(span()/distance);return}
  const dx=(e.x-last.x)*.009,dy=(e.y-last.y)*.006
  if(detail==='wheel'){yaw=clamp(yaw-dx,Math.PI/2-1.1,Math.PI/2+1.1);return}
  rotate(false);show('free')
  yaw-=dx;pitch=clamp(pitch+dy,-.08,Math.PI/2-.001)
 }
 canvas.onlostpointercapture=e=>points.delete(e.pointerId)
 const target=new T.Vector3(0,.76,0),aim=new T.Vector3()
 let active,wing,vent
 function aimAtPart(){
  if(active!==model.children[0]){
   active=model.children[0]
   wing=model.getObjectByName('wing')
   vent=model.getObjectByName('Muscle Bonnet Scoop')
  }
  const tall=['surf','safari'].includes(model.userData.type)
  aim.set(0,tall?1.12:.76,0)
  if(detail==='wheel')model.userData.frontWheel.getWorldPosition(aim)
  if(detail==='wing'){
   if(wing)wing.getWorldPosition(aim)
   else aim.set(0,1,1.75)
   aim.y+=.19
  }
  if(detail==='hood'){
   if(vent)vent.getWorldPosition(aim)
   else aim.set(0,.95,-1.5)
   aim.x=0;aim.y+=.03
  }
  if(detail==='bumper'||detail==='diffuser'){
   const rear=detail==='diffuser'
   aim.set(0,tall?.71:.55,rear?1.88:-1.88)
  }
 }
 function update(camera,dt,cockpit){
  const compact=innerWidth<760,aspect=innerWidth/innerHeight
  const ease=1-Math.exp(-9*dt)
  if(auto)yaw+=dt*.32
  const diff=yaw-azimuth
  azimuth+=Math.atan2(Math.sin(diff),Math.cos(diff))*ease
  elevation+=(pitch-elevation)*ease
  zoom+=(scale-zoom)*ease
  aimAtPart()
  if(cockpit)aim.set(0,.7,0)
  target.lerp(aim,ease)
  // Stay below the workshop lights at y=7.35, including on tall vehicles.
  const overhead=T.MathUtils.smoothstep(elevation,.5,Math.PI/2)
  const distance=detail==='wheel'?1.85:detail?4.6:7.2-1.3*overhead
  radius+=(distance-radius)*ease
  camera.position.setFromSphericalCoords(radius,Math.PI/2-elevation,azimuth).add(target)
  camera.lookAt(target)
  // Vary the lens instead of pulling the camera through a wall on narrow screens.
  const full=cockpit?(compact?Math.max(1.7,1.4/aspect):Math.max(1.15,2.4/aspect)):compact?Math.max(3.6,3.15/aspect):Math.max(2.5,5.25/aspect)
  let size=full
  if(detail==='wheel')size=aim.y*(compact?Math.max(2.6,1.6/aspect):Math.max(1.7,2.6/aspect))
  else if(detail)size=compact?Math.max(2.25,1.95/aspect):Math.max(1.55,3.05/aspect)
  if(!frame)frame=size
  frame+=(size-frame)*ease
  camera.fov=2*Math.atan(frame/(radius*zoom))*180/Math.PI
  const offset=compact?0:-Math.min(innerWidth*.195,innerWidth*.025+176)
  camera.setViewOffset(innerWidth,innerHeight,offset,compact?innerHeight*.15:0,innerWidth,innerHeight)
 }
 return {focus,update}
}
