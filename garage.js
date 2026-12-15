import {t} from './language.js'

import {lighting,wings,spokes,models,paints,rims,stripes} from './fleet.js'
import * as T from 'three'
import {car} from './car.js'

export function garage(player,canvas,close,onChange){
 const panel=document.getElementById('garage')
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,80)
 stage.background=new T.Color(0x0b1028)
 stage.fog=new T.Fog(0x0b1028,7,23)
 const model=car(0xf30935,true)
 stage.add(model,new T.HemisphereLight(0xfffaff,0x8997ff,2))
 for(const [x,z,color] of [[4,4,0xffeeee],[-5,-4,0x41beff]]){
  const light=new T.DirectionalLight(color,2.4)
  light.position.set(x,5,z);stage.add(light)
 }
 const floor=new T.Mesh(new T.CylinderGeometry(3.55,3.7,.24,96),new T.MeshPhongMaterial({color:0x263552}))
 floor.position.y=-.12;stage.add(floor)
 const grid=new T.GridHelper(80,80,0x3956ad,0x263a7e)
 grid.position.y=-.26;stage.add(grid)
 for(const r of [3.34,3.48,5,7]){
  const line=new T.Mesh(new T.RingGeometry(r,r+.026,128),new T.MeshBasicMaterial({color:r<3.4?0xff2467:0x32e6ff}))
  line.rotation.x=-Math.PI/2;line.position.y=r<4?.01:-.24;stage.add(line)
 }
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
 let page=0,activePage=0,zoom=true,angle=.38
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
 zoomButton.setAttribute('aria-pressed',zoom)
 zoomButton.onclick=()=>{
  zoom=!zoom
  zoomButton.setAttribute('aria-pressed',zoom)
 }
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
 const tabs=document.createElement('div')
 tabs.id='garageTabs'
 document.getElementById('options').before(tabs)
 for(const [index,name] of ['Design','Karosserie','Räder','Extras'].entries()){
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{
   activePage=index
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
 const target=new T.Vector3()
 let rotation=-.68,last=null
 canvas.onpointerdown=e=>{
  if(panel.hidden)return
  canvas.setPointerCapture(e.pointerId);last=e.clientX
 }
 canvas.onpointermove=e=>{
  if(last===null||panel.hidden)return
  const delta=(e.clientX-last)*.012
  if(activePage===2&&zoom)angle=T.MathUtils.clamp(angle+delta,-1.1,1.1)
  else rotation+=delta
  last=e.clientX
 }
 canvas.onlostpointercapture=()=>last=null
 return (renderer,phase)=>{
  const compact=innerWidth<760
  camera.aspect=innerWidth/innerHeight
  const distance=compact?Math.max(8,9.1/camera.aspect):Math.max(7.7,15.2/camera.aspect)
  stage.fog.near=distance-1.6
  stage.fog.far=distance+15
  const sweep=(1-T.MathUtils.smoothstep(phase,0,.62))**2
  camera.position.set(distance*.42*sweep,distance*(.36-.095*sweep),distance*(1-.18*sweep))
  camera.lookAt(0,options.type==='surf'||options.type==='safari'?1.16:.76,0)
  const offset=compact?0:-Math.min(innerWidth*.195,innerWidth*.025+176)
  const closeUp=activePage===2&&zoom
  camera.setViewOffset(innerWidth,innerHeight,offset,compact?innerHeight*(closeUp?.24:.19):0,innerWidth,innerHeight)
  if(closeUp){
   model.rotation.y=angle-Math.PI/2
   const wheel=model.userData.frontWheel
   wheel.getWorldPosition(target)
   const range=target.y*(compact?Math.max(7,4.3/camera.aspect):Math.max(4.6,7/camera.aspect))
   camera.position.copy(target).addScaledVector(camera.up,.12*range)
   camera.position.z+=range
   camera.lookAt(target)
  }else model.rotation.y=rotation
  renderer.render(stage,camera)
 }
}
