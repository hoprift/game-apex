import {courses} from './route.js'
import {t} from './language.js'
import './track-ballot.css'

const photos=import.meta.glob('./thumbnails/*.jpg',{eager:true,query:'?url',import:'default'})
const $=id=>document.getElementById(id)
const name=id=>courses.find(c=>c.id===id)?.name

export function trackBallot(send){
 const panel=document.createElement('dialog')
 panel.id='trackBallot'
 panel.setAttribute('aria-labelledby','voteTitle')
 panel.innerHTML=`
  <div class="ballotHead"><div><small></small><h2 id="voteTitle"></h2></div><strong></strong><button>×</button></div>
  <div class="ballotGrid"></div>
  <div class="ballotFoot"><div aria-live="polite"><small></small><b></b></div><button></button></div>`
 document.body.append(panel)
 const grid=panel.querySelector('.ballotGrid')
 const head=panel.firstElementChild,foot=panel.lastElementChild
 const close=()=>panel.close()
 head.querySelector('button').onclick=foot.querySelector('button').onclick=close
 const lobby=document.createElement('button'),podium=document.createElement('button')
 lobby.id='partyVote'
 lobby.innerHTML='<small></small><b></b>'
 podium.id='nextVote'
 $('settings').prepend(lobby)
 $('nextReady').parentElement.before(podium)
 let room,me
 const locked=()=>room?.players.find(p=>p.id===me)?.lobbyReady
 for(const button of [lobby,podium]){
  button.hidden=true
  button.setAttribute('aria-haspopup','dialog')
  button.onclick=()=>{
   if(!room)return
   if(!grid.children.length)fill()
   render()
   panel.showModal()
   const selected=grid.querySelector('[aria-pressed=true]')||grid.querySelector('.leader')||grid.firstChild
   selected.focus({preventScroll:true})
   selected.scrollIntoView({block:'nearest'})
  }
 }
 function fill(){
  for(const c of courses){
   const button=document.createElement('button')
   button.dataset.track=c.id
   button.innerHTML='<img alt=""><span></span><b></b><small></small>'
   button.querySelector('img').src=photos['./thumbnails/'+c.id+'.jpg']
   button.querySelector('b').textContent=c.name
   button.onclick=()=>{
    if(room&&!locked()&&room.votes[me]!==c.id)send({type:'vote',race:room.race,track:c.id})
   }
   grid.append(button)
  }
 }
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(!grid.contains(e.target))return
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
  if(step){
   e.preventDefault()
   grid.children[Array.prototype.indexOf.call(grid.children,e.target)+step]?.focus()
  }
 }
 function render(){
  const votes=Object.values(room.votes),mine=room.votes[me]
  head.querySelector('small').textContent=locked()?t('Bereit zurücknehmen, um abzustimmen'):t('Bis zur Bereitschaft frei wählbar')
  $('voteTitle').textContent=t('Nächste Strecke')
  head.querySelector('strong').textContent=votes.length+' / '+room.players.length+' '+t('Stimmen')
  head.querySelector('button').ariaLabel=t('Schließen')
  for(const button of grid.children){
   const id=button.dataset.track,count=votes.filter(track=>track===id).length
   button.setAttribute('aria-pressed',String(mine===id))
   button.setAttribute('aria-disabled',String(!!locked()))
   button.classList.toggle('leader',room.track===id)
   button.querySelector('span').textContent=count||''
   button.querySelector('small').textContent=mine===id?'✓ '+t('Deine Stimme'):''
   button.title=room.players.filter(p=>room.votes[p.id]===id).map(p=>p.name).join(', ')
  }
  foot.querySelector('small').textContent=t(votes.length?'In Führung':'Geplant')
  foot.querySelector('b').textContent=name(room.track)
  foot.querySelector('button').textContent=t('Fertig')
 }
 return {
  get active(){return !!room},
  update(data,id){
   room=data?.phase==='lobby'&&data.votes?data:null
   me=id
   lobby.hidden=podium.hidden=!room
   if(!room){if(panel.open)close();return}
   const label=t('Abstimmen')+' · '+Object.keys(room.votes).length+'/'+room.players.length
   lobby.classList.toggle('series',!!room.series.length)
   lobby.querySelector('small').textContent=podium.textContent=label
   lobby.querySelector('b').textContent=name(room.track)+(room.series.length?' · '+room.laps+' '+t(room.laps===1?'Runde':'Runden'):'')
   if(panel.open)render()
  }
 }
}
