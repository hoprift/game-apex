import {game as session} from './hoprift-session.js'
import {models} from './fleet.js'
import {t} from './language.js'

const designsSlot=session.saveSlot({key:'apex-rush-designs',version:1,defaults:[],migrate:value=>value,validate:Array.isArray})
export function designLibrary(options,load){
 const group=document.createElement('div')
 group.id='garageDesigns'
 group.innerHTML=`
  <span class="field"><input maxlength="32" placeholder="Designname" aria-label="Designname" autocomplete="off"></span>
  <button>Speichern</button>
  <span role="status"></span>
  <div></div>`
 const input=group.querySelector('input'),status=group.querySelector('[role=status]'),list=group.lastElementChild
 let designs=[]
 function commit(next){
  try{designsSlot.write(next)}
  catch{status.textContent=t('Speichern fehlgeschlagen');return false}
  designs=next;render();return true
 }
 function render(){
  list.replaceChildren()
  status.textContent=designs.length?'':t('Noch keine Designs')
  for(const [index,{name,car}] of designs.entries()){
   const row=document.createElement('div'),apply=document.createElement('button'),remove=document.createElement('button')
   const caption=document.createElement('small')
   caption.textContent=t(models[car.type])
   apply.textContent=name
   apply.append(caption)
   apply.style.borderLeft='5px solid '+car.paint
   apply.onclick=()=>{
    load(car)
    status.textContent=t('Geladen')+' · '+name
   }
   remove.textContent='×'
   remove.ariaLabel=t('Löschen')+' '+name
   remove.onclick=()=>{
    if(confirm(t('Design löschen?')+' '+name))commit(designs.filter((_,i)=>i!==index))
   }
   row.append(apply,remove);list.append(row)
  }
 }
 const save=group.querySelector('button')
 save.onclick=()=>{
  const name=input.value.trim()||t(models[options.type])+' #'+(designs.length+1)
  const rest=designs.filter(d=>d.name!==name)
  if(rest.length!==designs.length&&!confirm(t('Design überschreiben?')+' '+name))return
  if(commit([{name,car:{...options}},...rest])){
   input.value=''
   status.textContent=t('Gespeichert')+' · '+name
  }
 }
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save.click()}}
 function open(){
  try{
   designs=designsSlot.read().filter(d=>typeof d?.name==='string'&&Object.hasOwn(models,d.car?.type))
   save.disabled=false
   render()
  }catch{
   save.disabled=true
   status.textContent=t('Designs nicht verfügbar')
  }
 }
 return {group,open}
}
