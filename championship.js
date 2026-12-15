import {t} from './language.js'
import {chooseTrack} from './course-picker.js'
import {courses} from './route.js'
import {finishTimeLabel} from './finish-order.js'

const $=id=>document.getElementById(id)
const dialog=$('cupDialog')
const nextTrack=id=>courses[(courses.findIndex(c=>c.id===id)+1)%courses.length].id

export function championship(apply){
 let room,me,editable,series,draft,pending,lastResult
 function picker(race,i,key){
  const track=key==='track'
  const el=document.createElement('div'),value=document.createElement('b')
  el.className='field picker'
  el.setAttribute('role','group')
  el.ariaLabel=t(track?'Strecke':'Runden')+' '+t('für Rennen')+' '+(i+1)
  value.setAttribute('aria-live','polite')
  el.append(value)
  const display=()=>value.textContent=track?courses.find(c=>c.id===race.track).name:race.laps
  display()
  if(track){
   el.classList.add('trackPicker')
   if(!editable)return el
   const button=document.createElement('button')
   button.setAttribute('aria-haspopup','dialog')
   button.append(value,' ⌄')
   button.onclick=()=>chooseTrack(button,race.track,c=>{race.track=c.id;display()})
   el.append(button)
   return el
  }
  if(!editable)return el
  for(const step of [-1,1]){
   const button=document.createElement('button')
   const label=(step<0?'Vorherige Rundenzahl':'Nächste Rundenzahl')
   button.ariaLabel=t(label)+' '+t('für Rennen')+' '+(i+1)
   button.textContent=step<0?'❮':'❯'
   button.onclick=()=>{
    race.laps=1+(race.laps-1+step+3)%3
    display()
   }
   if(step<0)el.prepend(button)
   else el.append(button)
  }
  return el
 }
 function rows(){
  $('cupRows').replaceChildren()
  draft.forEach((race,i)=>{
   const row=document.createElement('div')
   row.className='cupRow'
   const number=document.createElement('b')
   number.textContent=i+1
   row.append(number,picker(race,i,'track'),picker(race,i,'laps'))
   if(editable){
    const remove=document.createElement('button')
    remove.textContent='−'
    remove.ariaLabel=t('Rennen')+' '+(i+1)+' '+t('entfernen')
    remove.disabled=draft.length<=2
    remove.onclick=()=>{draft.splice(i,1);rows()}
    row.append(remove)
   }else if(i<room.completed)row.append('✓')
   else if(i===room.completed)row.classList.add('upNext')
   $('cupRows').append(row)
  })
  $('cupAdd').hidden=!editable||draft.length>=10
 }
 function mode(multi){
  series=multi
  $('singleMode').ariaPressed=String(!series)
  $('seriesMode').ariaPressed=String(series)
  $('cupPlan').hidden=!series
  if(series)rows()
 }
 function open(data,canEdit,fromPodium=false){
  room=data
  editable=canEdit
  const {completed,standings,points}=data
  const final=completed===data.series.length
  $('cupTitle').textContent=t(completed?(final?'Endstand':t('Stand nach Rennen')+' '+completed):'Rennmodus')
  $('cupModes').hidden=!editable
  $('cupTable').hidden=!completed
  if(completed){
   const leaders=standings.filter(p=>p.points===standings[0].points)
   const title=final?(leaders.length>1?'Geteilter Sieg':'Gesamtsieg'):'In Führung'
   $('cupLeader').textContent=t(title)+' · '+leaders.map(p=>p.name).join(' & ')
   $('cupScores').replaceChildren()
   for(const p of standings){
    const row=$('cupScores').insertRow()
    const rank=1+standings.filter(q=>q.points>p.points).length
    for(const text of [rank+'.',p.name+(p.id===me?' ('+t('Du')+')':''),finishTimeLabel(p.time),'+'+p.earned,p.points])row.insertCell().textContent=text
   }
  }
  draft=data.series.map(r=>({...r}))
  if(!draft.length)draft=[{track:data.track,laps:data.laps},{track:nextTrack(data.track),laps:data.laps}]
  $('cupRules').textContent=t('Punkte nach Platzierung')+': '+points.join(' / ')+'. '+t('Bei Gleichstand wird der Sieg geteilt.')
  mode(canEdit||data.series.length>0)
  $('cupApply').textContent=t(fromPodium?'Schließen':editable?(completed?'Neuen Plan übernehmen':'Übernehmen'):'Zurück zur Lobby')
  dialog.showModal()
  dialog.scrollTop=0
 }
 $('singleMode').onclick=()=>mode(false)
 $('seriesMode').onclick=()=>mode(true)
 $('cupAdd').onclick=()=>{
  const last=draft.at(-1)
  draft.push({track:nextTrack(last.track),laps:last.laps})
  rows()
  $('cupAdd').scrollIntoView({block:'nearest'})
 }
 $('cupApply').onclick=()=>{
  if(editable)apply(series?draft:[])
  dialog.close()
 }
 $('cupClose').onclick=()=>dialog.close()
 return {
  reset(){dialog.close();pending=lastResult=null},
  standings(data,id){
   me=id
   open(data,false,true)
  },
  observe(data){
   if(data.phase==='loading'){dialog.close();pending=null}
   if(data.phase==='lobby'&&data.completed&&data.race!==lastResult){
    pending=data
    lastResult=data.race
   }
  },
  lobby(data,id,host){
   me=id
   const n=data.series.length,done=data.completed
   const canEdit=host&&(!done||done===n)
   $('partyMode').disabled=!data.points||(!host&&!n)
   $('partyMode').textContent=t(!n?(host&&data.points?'Meisterschaft planen':'Einzelrennen'):done===n?'Endstand · Rennplan':done?t('Rangliste')+' · '+(done+1)+'/'+n:t('Meisterschaft')+' · '+n)
   $('partyMode').onclick=()=>open(data,canEdit)
   if(pending){
    open(pending,false)
    pending=null
   }else if(dialog.open&&!editable&&!room.completed){
    // Keep an open guest preview in sync when the host changes the plan.
    if(n)open(data,canEdit)
    else dialog.close()
   }
  }
 }
}
