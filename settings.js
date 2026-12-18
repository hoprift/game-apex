import {framePacer} from '@kern/runtime'
import {setLanguage,t} from './language.js'
import './settings.css'

const $=id=>document.getElementById(id)
const defaults={
 w:['KeyW','ArrowUp'],s:['KeyS','ArrowDown'],a:['KeyA','ArrowLeft'],d:['KeyD','ArrowRight'],
 ' ':['Space'],shift:['ShiftLeft','ShiftRight'],p:['KeyP'],chase:['Digit1'],hood:['Digit2'],bumper:['Digit3']
}
const labels={w:'Gas',s:'Bremsen / Rückwärts',a:'Links',d:'Rechts',' ':'Drift',shift:'Nitro',p:'Pause',chase:'Verfolgerkamera',hood:'Motorhaube',bumper:'Stoßstange'}
const storage='apex-preferences-v1'
export const prefs={targetFps:0,graphics:'medium',sound:true,view:"chase",cap:0,showFps:false,shake:true,hud:100,fov:innerWidth<innerHeight?72:60,lang:'de',keys:structuredClone(defaults)}
try{
 const saved=JSON.parse((globalThis.hopriftStorage??localStorage).getItem(storage))
 if(saved){
  if([0,30,60,90,120,144,240].includes(saved.targetFps))prefs.targetFps=saved.targetFps
  if(['low','medium','high','ultra'].includes(saved.graphics))prefs.graphics=saved.graphics
  if(['chase','hood','bumper'].includes(saved.view))prefs.view=saved.view
  for(const id of ['sound','showFps','shake'])if(typeof saved[id]==='boolean')prefs[id]=saved[id]
  if(saved.lang==='en')prefs.lang='en'
  if([0,30,45,60,90,120,144,165,240].includes(saved.cap))prefs.cap=saved.cap
  for(const [id,min,max] of [['hud',70,135],['fov',40,110]])if(Number.isInteger(saved[id])&&saved[id]>=min&&saved[id]<=max)prefs[id]=saved[id]
  const codes=Object.values(saved.keys||{}).flat()
  if(Object.entries(defaults).every(([k,list])=>Array.isArray(saved.keys?.[k])&&saved.keys[k].length===list.length)
   &&codes.every(c=>typeof c==='string'&&/^[A-Za-z0-9]+$/.test(c))&&new Set(codes).size===codes.length)prefs.keys=saved.keys
 }
}catch{}
export function savePreferences(){
 try{(globalThis.hopriftStorage??localStorage).setItem(storage,JSON.stringify(prefs))}catch{}
}
export const action=e=>Object.keys(defaults).find(k=>prefs.keys[k].includes(e.code))
function keyName(code){
 return ({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:t('Leertaste'),ShiftLeft:'L Shift',ShiftRight:'R Shift'})[code]||code.replace(/^(Key|Digit)/,'')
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
  e.preventDefault()
  e.stopPropagation()
  if(e.code==='Escape'){cancel();return}
  if(!e.code||e.repeat||e.ctrlKey||e.altKey||e.metaKey||['Enter','Tab','MetaLeft','MetaRight','Unidentified'].includes(e.code))return
  const {k,i}=capture
  const other=action(e)
  if(other)prefs.keys[other][prefs.keys[other].indexOf(e.code)]=prefs.keys[k][i]
  prefs.keys[k][i]=e.code
  savePreferences();drawKeys()
 })
 $('resetKeys').onclick=()=>{prefs.keys=structuredClone(defaults);savePreferences();drawKeys()}
 const tabs=[...$('prefTabs').children]
 for(const tab of tabs)tab.onclick=()=>{
  cancel()
  for(const other of tabs){
   other.setAttribute('aria-pressed',other===tab)
   $(other.dataset.panel).hidden=other!==tab
  }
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
 }
 for(const field of $('displayPrefs').querySelectorAll('select,input')){
  const id=field.id
  const checked=field.type==='checkbox'
  if(checked)field.checked=prefs[id]
  else field.value=prefs[id]
  field.oninput=()=>{
   prefs[id]=checked?field.checked:(id==='lang'||id==='graphics')?field.value:Number(field.value)
   if(id==='lang'){setLanguage(prefs.lang);drawKeys()}
   savePreferences();apply();onChange(id)
  }
 }
 setLanguage(prefs.lang)
 drawKeys();apply()
}

// Keep input and simulation at the display cadence. Count only drawn frames.
export function frameLimiter(){
 const due=framePacer()
 let last=0,frames=0,since=0,cap
 return (now,render,mode)=>{
  const limit=mode==='paused'?Math.min(15,prefs.cap||15):prefs.cap
  if(cap!==limit){cap=limit;since=frames=0}
  if(!due(now,limit))return
  render(last?Math.min(.1,(now-last)/1000):0)
  last=now
  if(!since||now-since>1800){since=now;frames=0}
  else frames++
  if(now-since>=500){
   if(prefs.showFps)$('fps').textContent=Math.round(1000*frames/(now-since))+' FPS'
   since=now;frames=0
  }
 }
}
