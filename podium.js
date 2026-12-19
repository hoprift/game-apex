import {posePodium} from './forma-media/podium.js'
import * as T from 'three'
import {formaActor} from './sole-forma.js'
import {car} from './car.js'
import {models} from './fleet.js'
import {finishTimeLabel,partyOrder,championshipOrder} from './finish-order.js'
import {animateMove} from './emotes.js'
import './podium.css'

const $=id=>document.getElementById(id)
const words=(de,en)=>document.documentElement.lang==='en'?en:de
const medals=[0xffd260,0xc3e6ff,0xff945d]

function platform(scene,i){
 const group=new T.Group()
 const model=car(0xffffff,false,true,true)
 const height=[2.5,1.66,1.14][i],color=medals[i]
 if(!formaActor('specials',group,['Podium Winner','Podium Runner Up','Podium Third Place'][i],0,-height-.01)){
  const base=new T.Mesh(new T.BoxGeometry(5.5,height,5.5),new T.MeshPhongMaterial({color:0x252c44}))
  base.position.y=-height/2
  const rim=new T.Mesh(new T.BoxGeometry(5.54,.085,5.54),new T.MeshBasicMaterial({color}))
  rim.position.y=-.065
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.font='italic 900 222px Barlow, sans-serif'
  ctx.textAlign='center'
  ctx.fillText(String(i+1),128,202)
  const number=new T.Mesh(new T.PlaneGeometry(1.05,1.05),new T.MeshBasicMaterial({
   map:new T.CanvasTexture(canvas),color,transparent:true
  }))
  number.position.set(0,-.63,2.76)
  group.add(base,rim,number)
 }
 group.add(model)
 scene.add(group)
 return {group,model,height}
}

export function createPodium(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,90)
 camera.position.set(0,8,35)
 camera.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xfffaff,0x808dc0,1.85))
 for(const [x,z,color] of [[5,7,0xffebd8],[-4,-3,0x7bbaff]]){
  const light=new T.DirectionalLight(color,2.2)
  light.position.set(x,7,z)
  scene.add(light)
 }
 const slots=[],pool=medals.map(()=>[])
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const fx={light:new T.Color()}
 let count,final
 function show(player,driver,field,party){
  const cup=!!party?.room.series.length
  final=championshipOrder(party?.room,party?.me)
  document.body.classList.toggle('cupFinal',!!final)
  const rows=final??(party?partyOrder(party.room,party.me,player.userData.options):[
   {mine:true,car:player.userData.options,time:driver.lastLap},
   ...field.map(b=>({car:b.mesh.userData.options,time:b.finish||null}))
  ].sort((a,b)=>(a.time??Infinity)-(b.time??Infinity)))
  $('podiumView').replaceChildren()
  if(final){
   $('placement').textContent=words('MEISTERSCHAFT','CHAMPIONSHIP')
   const caption=document.createElement('small')
   caption.textContent=words('ENDSTAND','FINAL STANDINGS')+'   /   '+party.room.completed+words(' RENNEN',' RACES')
   $('placement').append(caption)
  }
  const table=$('finishTable')
  table.replaceChildren()
  const header=table.createTHead().insertRow()
  for(const label of ['#',words('Fahrer','Driver'),final?words('Finale','Final'):words('Zeit','Time'),...(cup?[words('Punkte','Points'),words('Gesamt','Total')]:[])]){
   const th=document.createElement('th')
   th.scope='col'
   th.textContent=label
   header.append(th)
  }
  const body=table.createTBody()
  for(const [i,p] of rows.entries()){
   const row=body.insertRow()
   if(final&&p.place<=3)row.style.setProperty('--place','#'+medals[p.place-1].toString(16))
   const type=words(models[p.car.type],{coupe:'Sports coupe',rally:'Rally',surf:'Surf van'}[p.car.type]||models[p.car.type])
   const name=party?p.name:type
   row.classList.toggle('mine',!!p.mine)
   const fields=[p.place??i+1,name+(p.mine?words(' (Du)',' (You)'):''),finishTimeLabel(p.time)]
   if(cup)fields.push(p.earned==null?'—':'+'+p.earned,p.points??'—')
   for(const text of fields)row.insertCell().textContent=text
  }
  $('topSpeed').textContent=words('Höchstgeschwindigkeit','Top speed')+'   '+Math.round(driver.topSpeed*3.6)+' km/h'
  count=final?rows.filter(p=>p.place<=3).length:Math.min(3,rows.length)
  // Shared ranks use identical Forma plinths, including ties across third place.
  for(const slot of slots)slot.group.visible=false
  slots.length=0
  const used=[0,0,0]
  for(let i=0;i<count;i++){
   const p=rows[i],tier=final?p.place-1:i
   const slot=pool[tier][used[tier]++]??=platform(scene,tier)
   slots.push(slot)
   slot.group.visible=true
   slot.model.userData.customize(p.car)
   if(!final)continue
   const label=document.createElement('div')
   label.className='cupDriver'
   label.style.color='#'+medals[tier].toString(16)
   label.style.animationDelay=(count-1-i)*.26+.5+'s'
   label.textContent=p.name
   const score=document.createElement('small')
   score.textContent=p.points+words(' PUNKTE',' PTS')
   label.append(score)
   $('podiumView').append(label)
   slot.label=label
  }
  return !!final
 }
 function render(renderer,t){
  const {left,top,width,height}=$('podiumView').getBoundingClientRect()
  const unit=Math.max(1,Math.min(width/(count*5.72),height/6.6))
  const cx=left+width/2,cy=top+height/2
  camera.left=-cx/unit
  camera.right=(innerWidth-cx)/unit
  camera.top=cy/unit
  camera.bottom=(cy-innerHeight)/unit
  camera.updateProjectionMatrix()
  posePodium(slots,t,count,reduced)
  if(final)for(let i=0;i<count;i++){
   const {model,group,label}=slots[i]
   if(count>3)group.position.x=(Math.floor(count/2)+(i%2?-(i+1)/2:i/2)-(count-1)/2)*5.6
   if(label.unit!==unit){
    label.style.left='calc(50% + '+group.position.x*unit+'px)'
    label.style.width=unit*5.25+'px'
    label.style.top='calc(50% + '+unit*3.1+'px)'
    label.unit=unit
   }
   const start=1.4+i*.19
   if(reduced.matches||t<start||t>start+3.6)continue
   const pose={showroom:true,yaw:model.rotation.y,distance:0}
   animateMove({move:'disco',start:start*1000},t*1000,pose,fx)
   model.userData.animate(pose)
  }
  renderer.render(scene,camera)
 }
 return {show,render}
}
