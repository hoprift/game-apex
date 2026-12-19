import {game} from './hoprift-session.js'
import {prepareForma} from './forma-assets.js'
import {workshop} from './workshop.js'
import {garageScroll} from './garage-scroll.js'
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
 const defaults={rimSize:'standard',ride:'normal',camber:'zero',wingHeight:'normal',frontKit:'auto',rearKit:'auto',hood:'paint',intake:'off',seat:'#242831',steering:'#151526',steeringSize:'normal',cage:'off'}
 const options={...defaults,kit:'sport',detail:'body',lamps:'#fffbc7',brake:'#ff3926',pattern:'twin',wheel:'star',finish:'gloss',tint:'#161f34',neon:'off',plate:'APEX',type:"coupe",paint:'#f30935',rim:'#c2d7ee',wing:'on',stripe:'off'}
 const save=game.saveSlot({
  key:'apex-rush-garage',version:1,defaults:{...options},
  migrate:legacy=>legacy,
  validate:value=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&!Object.hasOwn(value,'__proto__')
 })
 try{Object.assign(options,save.read())}catch{}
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
 const controls=cameraControls(panel,canvas,model)
 const focus={wing:'wing',wingHeight:'wing',frontKit:'bumper',rearKit:'diffuser',hood:'hood',intake:'hood'}
 const buttons=[]
 function refresh(){
  selector.querySelector('strong').textContent=t(models[options.type])
  selector.querySelector('span').textContent=(types.indexOf(options.type)+1)+' / '+types.length
  model.userData.customize(options)
  player.userData.customize(options)
  onChange?.()
  for(const [button,field,value] of buttons)button.setAttribute('aria-pressed',options[field]===value)
  try{save.write(options)}catch{}
 }
 const groups=[]
 let page=0,inspect=false
 function choices(title,field,items){

  const group=document.createElement('div')
  const tab=page
  groups.push([group,tab])
  const label=document.createElement('b');label.textContent=title;group.append(label)
  for(const [name,value] of Object.entries(items)){
   const button=document.createElement('button')
   button.ariaLabel=title+' '+name;button.title=name
   if(value.startsWith('#'))button.style.background=value
   else {button.textContent=name;button.className='textChoice'}
   button.onclick=()=>{
    if(field==='pattern'&&options.stripe==='off')options.stripe=options.paint==='#fafaff'?'#111427':'#ffffff'
    options[field]=value;refresh()
    if(tab===1)controls.focus(focus[field])
    if(tab===2)controls.focus('wheel')
   }
   group.append(button);buttons.push([button,field,value])
  }
  document.getElementById('options').append(group)
 }
 choices('Lack','paint',paints)
 choices('Streifen','stripe',stripes)
 choices('Dekor','pattern',{Doppel:'twin',Club:'club',Sprint:'sprint',Schach:'check',Blitz:'bolt',Pfeile:'arrow'})
 choices('Oberfläche','finish',{Glanz:'gloss',Metallic:'metallic',Perleffekt:'pearl',Matt:'matte',Chrom:'chrome'})
 choices('Scheiben','tint',{Nacht:'#161f34',Eis:'#467d9a',Kupfer:'#91583f',Rauch:'#07080d'})
 page=1
 choices('Karosserie','kit',{Serie:'stock',Sport:'sport',Breitbau:'wide'})
 choices('Anbauteile','detail',{Lack:'body',Schwarz:'#121525',Silber:'#acbad0',Gold:'#ffb33a',Rot:'#ff2748',Eis:'#25ecff'})
 choices('Heckflügel','wing',wings)
 choices('Flügelhöhe','wingHeight',{Tief:'low',Normal:'normal',Hoch:'high'})
 choices('Frontstoßstange','frontKit',{Kit:'auto',Serie:'stock',Sport:'sport',Splitter:'race',Rallye:'rally'})
 choices('Heckstoßstange','rearKit',{Kit:'auto',Serie:'stock',Sport:'sport',Diffusor:'race'})
 choices('Motorhaube','hood',{Lack:'paint',Carbon:'carbon'})
 choices('Lufteinlass','intake',{Aus:'off',Einfach:'single',Doppel:'twin'})
 page=2
 choices('Felgenfarbe','rim',rims)
 choices('Felgendesign','wheel',spokes)
 choices('Felgengröße','rimSize',{Klein:'small',Serie:'standard',Groß:'large'})
 choices('Fahrwerk','ride',{Tief:'low',Serie:'normal',Hoch:'high'})
 choices('Radsturz','camber',{'0°':'zero','−4°':'sport','−8°':'race'})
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
 page=4
 const upholstery={Graphit:'#242831',Rot:'#ef2042',Blau:'#1271ff',Cognac:'#ba622b',Creme:'#ffedc4',Mint:'#00edab'}
 choices('Überrollkäfig','cage',{Aus:'off',Bügel:'hoops',Silber:'#c2d7ee',Rot:'#ff3824',Gold:'#ffb33a',Schwarz:'#121525'})
 choices('Sitzpolster','seat',upholstery)
 choices('Lenkrad','steering',{Schwarz:'#151526',...upholstery})
 choices('Lenkradgröße','steeringSize',{Kompakt:'small',Serie:'normal',Groß:'large'})
 delete options.engine
 const library=designLibrary(options,design=>{
  Object.assign(options,defaults,design)
  input.value=options.plate
  refresh()
 })
 document.getElementById('options').append(library.group)
 groups.push([library.group,5])
 const tabs=document.createElement('div')
 tabs.id='garageTabs'
 document.getElementById('options').before(tabs)
 for(const [index,name] of ['Lack','Karosserie','Räder','Extras','Cockpit','Designs'].entries()){
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{
   inspect=name==='Cockpit'
   controls.focus(index===2?'wheel':null)
   if(name==='Designs')library.open()
   for(const [group,tab] of groups)group.hidden=tab!==index
   for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab===button)
   panel.scrollTop=0
   document.getElementById("options").scrollTop=0
  }
  tabs.append(button)
 }
 garageScroll(panel,document.getElementById('options'))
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
  const cabin=inspect&&model.getObjectByName('cockpit')
  controls.update(camera,dt,!!cabin)
  if(!cabin)return renderer.render(stage,camera)
  // Exploded view uses the very same parts and finishes as the race car.
  const parent=cabin.parent,position=cabin.position.clone(),scale=cabin.scale.clone()
  model.visible=false
  stage.add(cabin)
  cabin.position.set(0,.22,0);cabin.scale.setScalar(1)
  try{renderer.render(stage,camera)}finally{
   parent.add(cabin);model.visible=true
   cabin.position.copy(position);cabin.scale.copy(scale)
  }
 }
}
