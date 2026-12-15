import * as T from 'three'
import {formaActor} from './sole-forma.js'
import {car} from './car.js'
import {models} from './fleet.js'
import {finishTimeLabel,partyOrder} from './finish-order.js'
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
 const slots=medals.map((_,i)=>platform(scene,i))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let count
 function show(player,driver,field,party){
  const cup=!!party?.room.series.length
  const rows=party?partyOrder(party.room,party.me,player.userData.options):[
   {mine:true,car:player.userData.options,time:driver.lastLap},
   ...field.map(b=>({car:b.mesh.userData.options,time:b.finish||null}))
  ].sort((a,b)=>(a.time??Infinity)-(b.time??Infinity))
  const table=$('finishTable')
  table.replaceChildren()
  const header=table.createTHead().insertRow()
  for(const label of ['#',words('Fahrer','Driver'),words('Zeit','Time'),...(cup?[words('Punkte','Points'),words('Gesamt','Total')]:[])]){
   const th=document.createElement('th')
   th.scope='col'
   th.textContent=label
   header.append(th)
  }
  const body=table.createTBody()
  for(const [i,p] of rows.entries()){
   const row=body.insertRow()
   const type=words(models[p.car.type],{coupe:'Sports coupe',rally:'Rally',surf:'Surf van'}[p.car.type]||models[p.car.type])
   const name=party?p.name:type
   row.classList.toggle('mine',!!p.mine)
   const fields=[p.place??i+1,name+(p.mine?words(' (Du)',' (You)'):''),finishTimeLabel(p.time)]
   if(cup)fields.push(p.earned==null?'—':'+'+p.earned,p.points??'—')
   for(const text of fields)row.insertCell().textContent=text
  }
  $('topSpeed').textContent=words('Höchstgeschwindigkeit','Top speed')+'   '+Math.round(driver.topSpeed*3.6)+' km/h'
  count=Math.min(3,rows.length)
  slots.forEach(({group,model},i)=>{
   group.visible=i<count
   if(group.visible)model.userData.customize(rows[i].car)
  })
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
  slots.forEach(({group,model,height},i)=>{
   if(!group.visible)return
   const rise=reduced.matches?1:T.MathUtils.smoothstep(t-(count-1-i)*.26,0,.8)
   const x=count===3?[0,-1,1][i]:count===2?(i?-.5:.5):0
   group.position.set(x*5.6,-2.16+height*rise,0)
   group.scale.y=.001+.999*rise
   // Only the plinth extends. Keep the vehicle at its original proportions.
   model.scale.y=1/group.scale.y
   model.rotation.y=Math.PI+(x<0?1:-1)*(.54+(reduced.matches?0:.1*Math.sin(t*.8+i)))
   model.userData.animate({showroom:true,travel:0,distance:0,brightness:1+(.95-rise)*.4})
  })
  renderer.render(scene,camera)
 }
 return {show,render}
}
