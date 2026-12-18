import {soundtrack} from './soundtrack.js'

const channels={motor:'Motor',rivals:'Gegner',fx:'Effekte',world:'Umgebung',music:'Musik'}
const levels={motor:100,rivals:100,fx:85,world:80,music:48}
let musicOn=true
try{
 const saved=JSON.parse((globalThis.hopriftStorage??localStorage).getItem('apex-mix'))
 musicOn=saved?.musicOn!==false
 for(const id in levels)if(Number.isFinite(saved?.[id]))levels[id]=Math.max(0,Math.min(100,saved[id]))
}catch{}

export function mixerControls(panel){
 let buses
 const toggle=document.getElementById('musicOn')
 toggle.checked=musicOn
 const gain=id=>id==='music'&&!musicOn?0:levels[id]/100
 function update(id){
  if(buses)buses[id].gain.setTargetAtTime(gain(id),buses[id].context.currentTime,.015)
  try{(globalThis.hopriftStorage??localStorage).setItem('apex-mix',JSON.stringify({...levels,musicOn}))}catch{}
 }
 toggle.onchange=()=>{musicOn=toggle.checked;update('music')}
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
