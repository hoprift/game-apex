import {courses} from './route.js'
import outlines from './outlines.json'
import {t} from './language.js'
import {medalRow,medalGuide} from './medals.js'

const photos=import.meta.glob('./thumbnails/*.jpg',{eager:true,query:'?url',import:'default'})
const menu=document.createElement('dialog')
menu.id='courseList'
menu.setAttribute('aria-labelledby','trackTitle')
menu.innerHTML='<div class="prefHead"><h2 id="trackTitle"></h2><small></small><button type="button">×</button></div><div id="trackGrid"></div>'
const grid=menu.querySelector('#trackGrid')
const guide=document.createElement('div')
guide.id='medalGuide'
grid.before(guide)
const close=menu.querySelector('button')
close.onclick=()=>menu.close()
document.body.append(menu)
menu.onclick=e=>{
 if(e.target!==menu)return
 const r=menu.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()
}
export function chooseTrack(anchor,current,onSelect,solo=false){
 grid.classList.toggle('solo',solo)
 guide.hidden=!solo
 guide.replaceChildren()
 grid.replaceChildren()
 menu.querySelector('h2').textContent=t('Streckenauswahl')
 menu.querySelector('small').textContent=courses.length.toString().padStart(2,'0')
 close.ariaLabel=t('Schließen')
 for(const c of courses){
  const button=document.createElement('button')
  const {path,length}=outlines[c.id]
  button.setAttribute('aria-pressed',c.id===current)
  button.innerHTML='<img alt=""><b></b><small></small><svg aria-hidden="true" viewBox="0 0 100 62"><path/></svg>'
  button.querySelector('img').loading='lazy'
  button.querySelector('img').src=photos['./thumbnails/'+c.id+'.jpg']
  button.querySelector('b').textContent=c.name
  button.querySelector('small').textContent=(length/1000).toLocaleString(document.documentElement.lang,{minimumFractionDigits:2,maximumFractionDigits:2})+' km'
  button.querySelector('path').setAttribute('d',path)
  if(solo){
   button.append(medalRow(c.id))
   button.onfocus=button.onpointerenter=()=>medalGuide(guide,c)
  }
  button.onclick=()=>{
   menu.close()
   if(c.id!==current&&anchor.isConnected&&!anchor.disabled)onSelect(c)
  }
  grid.append(button)
 }
 menu.showModal()
 const currentButton=grid.querySelector('[aria-pressed="true"]')||grid.firstChild
 currentButton.focus({preventScroll:true})
 currentButton.scrollIntoView({block:'center'})
}
menu.onkeydown=e=>{
 if(!grid.contains(e.target))return
 const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
 const index=Array.prototype.indexOf.call(grid.children,e.target)
 const last=grid.childElementCount-1
 const next={ArrowDown:index+columns,ArrowUp:index-columns,ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}[e.key]
 if(next==null)return
 e.preventDefault()
 grid.children[Math.max(0,Math.min(last,next))].focus()
}
