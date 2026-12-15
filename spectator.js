import {length} from './route.js'
import {chase} from './effects.js'
import {prefs} from './settings.js'
import {t} from './language.js'

// Keep the finish replay and local race result independent of the followed car.
export function spectator(leave){
 const panel=document.createElement('div')
 panel.id='spectator'
 panel.hidden=true
 panel.innerHTML=`
  <button type="button">❮</button>
  <div><small></small><strong></strong><span></span></div>
  <button type="button">❯</button>
  <button type="button"></button>`
 document.body.append(panel)
 const [prev,next,lobby]=panel.querySelectorAll('button')
 const name=panel.querySelector('strong'),info=panel.querySelector('span')
 const caption=panel.querySelector('small')
 let selected,field=[],view,display
 function switchDriver(step){
  if(field.length<2)return
  selected=field[(field.indexOf(selected)+step+field.length)%field.length]
  view=null
 }
 prev.onclick=()=>switchDriver(-1)
 next.onclick=()=>switchDriver(1)
 lobby.onclick=leave
 function show(on,championship){
  panel.hidden=!on
  lobby.hidden=championship
  selected=view=display=null
  field=[]
 }
 function key(e){
  if(e.key==='Escape'&&!lobby.hidden)leave()
  if(e.key==='ArrowLeft')switchDriver(-1)
  if(e.key==='ArrowRight')switchDriver(1)
 }
 function follow(camera,bots,dt,time,laps){
  field=bots.filter(b=>!b.gone&&!b.finish)
  if(!field.length)return
  if(!field.includes(selected)){
   selected=field.reduce((a,b)=>a.d>=b.d?a:b)
   view=null
  }
  if(!view){
   view={type:selected.mesh.userData.type,hit:0,shift:0,slip:0,angle:0,pitch:0,travel:0,landing:0,wheelspin:0}
  }
  const b=selected
  Object.assign(view,{distance:b.d,v:Math.abs(b.speed),time,x:b.x,yaw:b.yaw,lift:b.lift,
   boost:b.boost,bodyRoll:b.bodyRoll||0,air:b.air,gear:b.speed<0?-1:undefined})
  chase(camera,view,dt,prefs)
  const lap=Math.max(1,Math.min(laps,1+Math.floor(b.d/length)))
  view.lapTimes??=[]
  view.lapTimes.length=lap-1
  const key=[b.id,field.length,document.documentElement.lang].join('-')
  if(key!==display){
   display=key
   prev.disabled=next.disabled=field.length===1
   prev.ariaLabel=t('Vorheriger Fahrer')
   next.ariaLabel=t('Nächster Fahrer')
   lobby.textContent=t('Weiter zur Lobby')
   caption.textContent=t('Zuschauen')+'  ·  '+(field.indexOf(b)+1)+' / '+field.length
   name.textContent=b.tag.textContent
  }
  const stats=t('RUNDE')+' '+lap+' / '+laps+'  ·  '+Math.round(view.v*3.6)+' KM/H'
  if(info.textContent!==stats)info.textContent=stats
  return view
 }
 return {show,key,follow}
}
