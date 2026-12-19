import {gameSettings} from './hoprift-session.js'
import {soundtrack} from './soundtrack.js'

const channels={motor:'Motor',rivals:'Gegner',fx:'Effekte',world:'Umgebung',music:'Musik'}
const mix=gameSettings.create({audio:{
 motor:{default:100,min:0,max:100},rivals:{default:100,min:0,max:100},
 fx:{shared:'effects',default:85},world:{shared:'world',default:80},
 music:{shared:'music',default:48},musicOn:{default:true}
}},{key:'apex-mix',migrate:s=>{
 for(const id in channels)if(Number.isFinite(s[id]))s[id]=Math.max(0,Math.min(100,s[id]))
 return s
}})
const levels=mix.values

export function mixerControls(panel){
 let buses
 const toggle=document.getElementById('musicOn')
 toggle.checked=levels.musicOn
 const gain=id=>id==='music'&&!levels.musicOn?0:levels[id]/100
 function update(id){
  if(buses)buses[id].gain.setTargetAtTime(gain(id),buses[id].context.currentTime,.015)
  mix.save()
 }
 toggle.onchange=()=>{levels.musicOn=toggle.checked;update('music')}
 for(const [id,title] of Object.entries(channels)){
  const label=document.createElement('label')
  label.innerHTML=title+'<input type="range" min="0" max="100"><span></span>'
  const slider=label.querySelector('input')
  slider.value=levels[id]
  const show=()=>label.lastChild.textContent=slider.value+' %'
  show()
  slider.oninput=()=>{
   levels[id]=slider.valueAsNumber
   show()
   update(id)
  }
  panel.append(label)
 }
 return (ac,output)=>{
  buses={}
  const master=ac.createGain()
  master.connect(output)
  const road=ac.createGain()
  road.gain.value=0;road.connect(master)
  for(const id in channels){
   const bus=buses[id]=ac.createGain()
   bus.gain.value=gain(id)
   bus.connect(['motor','rivals'].includes(id)?road:master)
  }
  const music=soundtrack(ac,buses.music)
  return {...buses,road,master,musicUpdate:music}
 }
}
