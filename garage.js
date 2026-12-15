import {prepareForma} from './forma-assets.js'
import {workshop} from './workshop.js'
import {cameraControls} from './garage-camera.js'
import {designLibrary} from './garage-designs.js'
import {t} from './language.js'

import {lighting,wings,spokes,models,paints,rims,stripes} from './fleet.js'
import * as T from 'three'
import {car} from './car.js'

export function garage(player,canvas,close,onChange){
 const panel=document.getElementById('garage')
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,80)
 const model=car(0xf30935,true)
 stage.add(model)
 const options={kit:'sport',detail:'body',lamps:'#fffbc7',brake:'#ff3926',pattern:'twin',wheel:'star',finish:'gloss',tint:'#161f34',neon:'off',plate:'APEX',type:"coupe",paint:'#f30935',rim:'#c2d7ee',wing:'on',stripe:'off'}
 const key='apex-rush-garage'
 try{Object.assign(options,JSON.parse(localStorage.getItem(key)))}catch{}
 const types=Object.keys(models)
 if(!types.includes(options.type))options.type='coupe'
 const selector=document.getElementById('model')
 for(const button of selector.querySelectorAll('button')){
  button.onclick=()=>{
   const next=types.indexOf(options.type)+Number(button.dataset.step)
   options.type=types[(next+types.length)%types.length]
   refresh()
  }
 }
 const buttons=[]
 function refresh(){
  selector.querySelector('strong').textContent=t(models[options.type])
  selector.querySelector('span').textContent=(types.indexOf(options.type)+1)+' / '+types.length
  model.userData.customize(options)
  player.userData.customize(options)
  onChange?.()
  for(const [button,field,value] of buttons)button.setAttribute('aria-pressed',options[field]===value)
  try{localStorage.setItem(key,JSON.stringify(options))}catch{}
 }
 const groups=[]
 let page=0
 function choices(title,field,items){

  const group=document.createElement('div')
  groups.push([group,page])
  const label=document.createElement('b');label.textContent=title;group.append(label)
  for(const [name,value] of Object.entries(items)){
   const button=document.createElement('button')
   button.ariaLabel=title+' '+name;button.title=name
   if(value.startsWith('#'))button.style.background=value
   else {button.textContent=name;button.className='textChoice'}
   button.onclick=()=>{
    if(field==='pattern'&&options.stripe==='off')options.stripe=options.paint==='#fafaff'?'#111427':'#ffffff'
    options[field]=value;refresh()
   }
   group.append(button);buttons.push([button,field,value])
  }
  document.getElementById('options').append(group)
 }
 choices('Lack','paint',paints)
 choices('Streifen','stripe',stripes)
 choices('Dekor','pattern',{Doppel:'twin',Club:'club',Sprint:'sprint'})
 choices('Oberfläche','finish',{Glanz:'gloss',Matt:'matte'})
 choices('Scheiben','tint',{Nacht:'#161f34',Eis:'#467d9a',Kupfer:'#91583f',Rauch:'#07080d'})
 page=1
 choices('Karosserie','kit',{Serie:'stock',Sport:'sport',Breitbau:'wide'})
 choices('Anbauteile','detail',{Lack:'body',Schwarz:'#121525',Silber:'#acbad0',Gold:'#ffb33a',Rot:'#ff2748',Eis:'#25ecff'})
 choices('Heckflügel','wing',wings)
 page=2
 choices('Felgenfarbe','rim',rims)
 choices('Felgendesign','wheel',spokes)
 const view=document.createElement('div')
 const zoomButton=document.createElement('button')
 zoomButton.className='textChoice'
 zoomButton.textContent='Zoom'
 const controls=cameraControls(panel,canvas,model,zoomButton)
 zoomButton.onclick=()=>controls.wheel(zoomButton.getAttribute('aria-pressed')!=='true')
 view.append(zoomButton)
 groups.push([view,page])
 document.getElementById('options').append(view)
 choices('Bremssättel','brake',{Rot:'#ff3926',Gelb:'#ffcc00',Blau:'#0982ff',Mint:'#00edab',Orange:'#ff7017',Schwarz:'#121525'})
 page=3
 choices('Scheinwerfer','lamps',{Warm:'#fffbc7',Eis:'#99efff',Weiß:'#ffffff',Gelb:'#ffcf16',Pink:'#ff76bf'})
 choices('Unterbodenlicht','neon',lighting)
 const plate=document.createElement('div')
 plate.innerHTML='<b>Kennzeichen</b><span class="field"><input aria-label="Kennzeichen" maxlength="8" placeholder="APEX" autocomplete="off" spellcheck="false"></span>'
 const input=plate.querySelector('input')
 input.value=options.plate
 input.oninput=()=>{
  options.plate=input.value.toUpperCase().replace(/[^A-Z0-9ÄÖÜ -]/g,'').slice(0,8)
  input.value=options.plate;refresh()
 }
 document.getElementById('options').append(plate)
 groups.push([plate,page])
 delete options.engine
 const library=designLibrary(options,design=>{
  Object.assign(options,design)
  input.value=options.plate
  refresh()
 })
 document.getElementById('options').append(library.group)
 groups.push([library.group,4])
 const tabs=document.createElement('div')
 tabs.id='garageTabs'
 document.getElementById('options').before(tabs)
 for(const [index,name] of ['Lack','Karosserie','Räder','Extras','Designs'].entries()){
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{
   controls.wheel(index===2)
   if(index===4)library.open()
   for(const [group,tab] of groups)group.hidden=tab!==index
   for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab===button)
   panel.scrollTop=0
   document.getElementById("options").scrollTop=0
  }
  tabs.append(button)
 }
 tabs.firstChild.click()
 refresh()
 document.getElementById('done').onclick=close
 let built=false,loading=false
 return (renderer,dt)=>{
  if(!built&&!loading){
   loading=true
   const build=()=>{workshop(stage);built=true}
   const pending=prepareForma('workshop')
   if(pending)pending.then(build)
   else build()
  }
  if(!built)return
  controls.update(camera,dt)
  renderer.render(stage,camera)
 }
}
