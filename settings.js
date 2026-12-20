import {gameSettings} from './hoprift-session.js'
import {settingsMenu,captureBinding,hotkeys,keyLabel} from './vendor/hoprift-sdk/game.js'
import {framePacer,frameStats} from '@kern/runtime'
import {setLanguage,t} from './language.js'
import './settings.css'

const $=id=>document.getElementById(id)
const defaults={
 w:['KeyW','ArrowUp'],s:['KeyS','ArrowDown'],a:['KeyA','ArrowLeft'],d:['KeyD','ArrowRight'],
 ' ':['Space'],shift:['ShiftLeft','ShiftRight'],p:['KeyP'],chase:['Digit1'],hood:['Digit2'],bumper:['Digit3']
}
const labels={w:'Gas',s:'Bremsen / Rückwärts',a:'Links',d:'Rechts',' ':'Drift',shift:'Nitro',p:'Pause',chase:'Verfolgerkamera',hood:'Motorhaube',bumper:'Stoßstange'}
const keys=hotkeys(defaults)
const preferences=gameSettings.create({
 display:{
  graphics:true,targetFps:true,cap:true,showFps:true,
  hud:{shared:'hud',min:70,max:135},
  shake:{default:true},fov:{default:innerWidth<innerHeight?72:60,min:40,max:110,integer:true},
  dynamics:{default:85,min:0,max:100,integer:true},streaks:{default:true},
  view:{default:'chase',options:['chase','hood','bumper']}
 },
 general:{lang:{shared:'language'},sound:{shared:'muted',default:true,encode:v=>!v,decode:v=>!v}},
 controls:{keys}
},{key:'apex-preferences-v1',migrate:s=>({...s,keys:keys.restore(s.keys)})})
export const prefs=preferences.values
export const savePreferences=preferences.save
export const action=e=>keys.action(prefs.keys,e.code)
function keyName(code){
 return keyLabel(code,{Space:t('Leertaste'),ShiftLeft:'L Shift',ShiftRight:'R Shift'})
}
export const binding=k=>keyName(prefs.keys[k][0])
function help(){
 const el=$('help')
 el.replaceChildren()
 for(const [text,...keys] of [['Gas','w'],['Bremse','s'],['Lenken','a','d'],['Drift',' '],['Nitro','shift']]){
  const group=document.createElement('span')
  for(const key of keys){
   const keycap=document.createElement('kbd')
   keycap.textContent=binding(key)
   group.append(keycap)
  }
  group.append(t(text))
  el.append(group)
 }
}
export function settings(onOpen,onChange){
 const dialog=$('preferences')
 let capture
 function drawKeys(){
  capture=null
  $('bindings').replaceChildren()
  for(const [k,codes] of Object.entries(prefs.keys)){
   const row=document.createElement('div')
   const name=document.createElement('span')
   name.textContent=t(labels[k])
   row.append(name)
   codes.forEach((code,i)=>{
    const button=document.createElement('button')
    button.textContent=keyName(code)
    button.ariaLabel=name.textContent+' · '+button.textContent
    button.onclick=()=>{
     cancel()
     capture={k,i,button}
     button.textContent='…'
     button.classList.add('listening')
    }
    row.append(button)
   })
   $('bindings').append(row)
  }
  help()
 }
 function cancel(){
  if(!capture)return
  const {button,k,i}=capture
  button.textContent=keyName(prefs.keys[k][i])
  button.classList.remove('listening')
  capture=null
 }
 dialog.addEventListener('keydown',e=>{
  if(!capture)return
  captureBinding(e,cancel,code=>{
   if(e.ctrlKey||e.altKey||e.metaKey||['Enter','Tab'].includes(code))return
   const {k,i}=capture
   if(keys.bind(prefs.keys,k,code,i)){savePreferences();drawKeys()}
  })
 })
 const menu=settingsMenu({preferences,aliases:{display:'graphics',general:'graphics'}})
 $('resetKeys').onclick=()=>{menu.reset('controls');drawKeys()}
 const tabs=[...$('prefTabs').children]
 for(const tab of tabs)tab.onclick=()=>{
  cancel()
  menu.select(menu.ids[tabs.indexOf(tab)],tabs,tabs.map(item=>$(item.dataset.panel)))
  $('prefBody').scrollTop=0
 }
 tabs[0].click()
 $('partySettings').append($('mixButton').querySelector('svg').cloneNode(true))
 for(const id of ['mixButton','partySettings']){
  $(id).onclick=()=>{onOpen();dialog.showModal()}
 }
 $('prefClose').onclick=()=>dialog.close()
 dialog.onclose=cancel
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
 }
 function apply(){
  document.documentElement.style.setProperty('--hud',prefs.hud/100)
  $('fps').hidden=!prefs.showFps
  $('hud').nextElementSibling.textContent=prefs.hud+' %'
  $('fov').nextElementSibling.textContent=prefs.fov+'°'
  $('dynamics').nextElementSibling.textContent=prefs.dynamics+' %'
 }
 for(const field of $('displayPrefs').querySelectorAll('select,input')){
  menu.bind(field,id=>{
   if(id==='lang'){setLanguage(prefs.lang);drawKeys()}
   apply();onChange(id)
  })
 }
 setLanguage(prefs.lang)
 drawKeys();apply()
}

// Keep input and simulation at the display cadence. Count only drawn frames.
export function frameLimiter(metrics){
 const due=framePacer()
 const stats=frameStats()
 let last=0,since=0,cap
 return (now,render,mode)=>{
  const limit=mode==='paused'?Math.min(15,prefs.cap||15):prefs.cap
  if(cap!==limit){cap=limit;since=0}
  if(!due(now,limit))return
  render(last?Math.min(.1,(now-last)/1000):0)
  metrics?.sample(now)
  last=now
  if(!since||now-since>1800){stats.reset(now);since=now;return}
  const fps=stats.sample(now)
  if(fps!==undefined){
   if(prefs.showFps)$('fps').textContent=fps+' FPS'
   since=now
  }
 }
}
