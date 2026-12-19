import {bestLap} from './records.js'
import {game} from './hoprift-session.js'
import {medalTargets} from './medal-targets.js'
import {medalArt} from './medal-art.js'
import {medalProgress} from './medal-progress.js'
import './medals.css'

const tiers=['bronze','silver','gold','diamond']
const colors=['#ffaf70','#e0ecff','#ffdb5b','#68f4ff']
const label=(de,en)=>document.documentElement.lang==='en'?en:de
const name=i=>['Bronze',label('Silber','Silver'),'Gold',label('Diamant','Diamond')][i]
function clock(time){
 const ms=Math.round(time*1000)
 return Math.floor(ms/60000)+':'+(ms%60000/1000).toFixed(3).padStart(6,'0')
}
function icon(i){
 const image=new Image()
 image.src=medalArt(tiers[i])
 image.alt=''
 return image
}
export function medalGuide(guide,{id,name:course}){
 const targets=medalTargets(id)
 const intro=document.createElement('strong')
 intro.textContent=course+'  ·  '+label('Klassik','Classic')
 const record=document.createElement('b')
 const best=bestLap(id)
 record.textContent=label('Bestzeit','Best lap')+'  '+(best?clock(best):'—')
 intro.append(record)
 guide.replaceChildren(intro)
 tiers.forEach((key,i)=>{
  const entry=document.createElement('span')
  entry.style.color=colors[i]
  const target=clock(targets[key])
  entry.append(icon(i),target)
  entry.firstChild.alt=name(i)
  guide.append(entry)
 })
}
export function medalRow(id){
 const {level}=medalProgress(game.values,id)
 const targets=medalTargets(id)
 const row=document.createElement('span')
 row.className='medalRow'
 const descriptions=[]
 tiers.forEach((key,i)=>{
  const image=icon(i)
  image.classList.toggle('locked',i>=level)
  const target=clock(targets[key])
  descriptions.push(name(i)+' · '+(i<level?label('Gewonnen','Earned'):target))
  row.append(image)
 })
 row.setAttribute('role','img')
 row.setAttribute('aria-label',descriptions.join(', '))
 return row
}

export function awardMedals(id,times,action){
 const result=medalProgress(game.values,id,times,action,medalTargets(id))
 if(result.previous!==undefined)return result
}

export function clearMedals(){
 document.getElementById('medalUnlock')?.remove()
}
export function showMedals({level,previous,best},play){
 clearMedals()
 const card=document.createElement('div')
 card.id='medalUnlock'
 card.setAttribute('role','status')
 card.style.setProperty('--metal',colors[level-1])
 card.innerHTML='<div class="medalBurst"></div><small></small><strong></strong><div class="medalWin"></div>'
 card.querySelector('.medalBurst').append(icon(level-1))
 card.querySelector('small').textContent=label('Neue Medaille','New medal')+'  /  '+clock(best)
 card.querySelector('strong').textContent=name(level-1)
 for(let i=previous;i<level;i++){
  const image=icon(i)
  image.style.animationDelay=(.52+.13*(i-previous))+'s'
  card.lastChild.append(image)
 }
 if(level===previous+1)card.lastChild.remove()
 document.body.append(card)
 play(tiers[level-1])
 card.onanimationend=e=>{if(e.target===card)card.remove()}
}
