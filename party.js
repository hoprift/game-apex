import {courses} from './route.js'
import {models} from './fleet.js'
const $=id=>document.getElementById(id)
const dialog=$('party')
const endpoint=()=>import.meta.env.VITE_PARTY_URL||(
 ['localhost','127.0.0.1'].includes(location.hostname)
 ?'ws://127.0.0.1:8788/party-ws'
 :(location.protocol==='https:'?'wss://':'ws://')+location.host+'/party-ws')

export function initParty(game){
 let editing=false
 let socket,me,room,code,loading,delay=0,ping,timeout
 const status=text=>$('partyStatus').textContent=text
 const host=()=>room?.players[0]?.id===me
 function dockEmotes(staged){
  const dock=$(staged?'partyTools':'actions')
  $('partyTools').hidden=!staged
  if($('emote').parentElement!==dock)dock.append($('emote'),$('moves'))
 }
 $('moves').onclick=e=>{
  const move=e.target.closest('button')?.dataset.move
  if(!move)return
  $('moves').hidePopover()
  $('emote').focus({preventScroll:true})
  game.emote(move,me)
  if(room?.phase==='lobby')send({type:'emote',move})
 }
 function send(data){
  if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data))
 }
 function url(value){
  const u=new URL(location.href)
  if(value)u.searchParams.set('party',value)
  else u.searchParams.delete('party')
  history.replaceState(null,'',u)
  return u.href
 }
 function show(){
  const staged=room?.phase==='lobby'
  dockEmotes(staged)
  dialog.classList.toggle('lineup',staged)
  document.body.classList.toggle('inParty',staged)
  game.lineup(staged?room:null,me,code)
  if(!dialog.open)dialog.showModal()
  if(!room)$('partyClose').ariaLabel='Schließen'
  $('entry').hidden=!!room
  $('room').hidden=!room
 }
 function exitGarage(){
  if(!editing)return
  editing=false
  game.exitGarage()
 }
 function leave(message){
  exitGarage()
  clearInterval(ping);clearTimeout(timeout)
  const old=socket
  socket=room=code=me=loading=null
  dockEmotes(false)
  old?.close()
  document.body.classList.remove('inParty')
  dialog.classList.remove('lineup')
  game.lineup(null)
  dialog.close()
  url(null)
  game.home()
  if(message){open($('joinCode').value);status(message)}
 }
 function refresh(){
  if(editing)return
  show()
  const lobby=room.phase==='lobby',busy=room.phase==='loading'
  $('partyTitle').textContent=lobby?'Deine Party':busy?'Strecke laden':room.phase==='results'?'Ergebnisse':'Im Rennen'
  $('partyKicker').textContent='PRIVAT  /  '+room.players.length+' VON 6'
  $('roomCode').textContent=code
  $('room').classList.remove('copyFallback')
  $('invite').value=url(code)
  $('localHint').hidden=!['localhost','127.0.0.1'].includes(location.hostname)
  $('roster').replaceChildren()
  const sorted=[...room.players].sort((a,b)=>(a.place||7)-(b.place||7))
  for(const p of sorted){
   const el=document.createElement('div'),detail=document.createElement('span')
   detail.textContent=p.place?'Platz '+p.place:busy?(p.ready?'Bereit':'Lädt …'):Object.hasOwn(models,p.car.type)?models[p.car.type]:''
   el.textContent=(p===room.players[0]?'★ ':'')+p.name+(p.id===me?' (Du)':'')
   el.append(detail);$('roster').append(el)
  }
  $('partyGarage').hidden=!lobby
  $('partyLeave').textContent=lobby?'Verlassen':'Party verlassen'
  renderSettings()
  $('partyCollisions').checked=room.collisions
  $('partyCollisions').disabled=!lobby||!host()
  $('partyResume').hidden=room.phase!=='racing'
  $('partyClose').ariaLabel=room.phase==='racing'?'Zurück zum Rennen':'Schließen'
  $('partyStart').hidden=!host()
  $('partyStart').disabled=lobby&&room.players.length<2
  $('partyStart').textContent=lobby?'Rennen starten':room.phase==='results'?'Zurück zur Party':'Rennen abbrechen'
  status(busy?'Der Countdown startet, sobald alle bereit sind.':
   !lobby?room.phase==='results'?'Alle sind im Ziel.':'Warte auf die anderen Fahrer …':
   room.players.length===1?'Teile deinen Link oder Code. Ab zwei Fahrern geht’s los.':
   host()?'Du bist Host. Strecke und Runden bestimmst du.':'Der Host startet das Rennen.')
 }
 function receive(m){
  if(m.type==='emote'){
   if(room?.phase==='lobby'&&!editing)game.emote(m.move,m.id)
   return
  }
  if(m.type==='pong'){delay=Math.min(300,(performance.now()-m.at)/2);return}
  if(m.type==='error'){clearTimeout(timeout);status(m.message);return}
  if(m.type==='welcome'){me=m.id;code=m.code;clearTimeout(timeout);return}
  if(m.type==='room'){
   if(!room||m.players.some(p=>!room.players.some(old=>old.id===p.id)))game.joined()
   else if(m.players.length<room.players.length)game.left()
   room=m
   if(m.phase==='lobby'){
    if(loading!=null)game.home()
    loading=null;refresh()
   }else if(m.phase==='loading'){
    exitGarage()
    refresh()
    if(loading!==m.race){
     loading=m.race
     game.prepare(m,me)
     send({type:'ping',at:Math.floor(performance.now())})
     send({type:'ready',race:m.race})
    }else game.update(m,me)
   }else{
    game.update(m,me)
    if(dialog.open)refresh()
   }
  }else if(m.race===room?.race){
   if(m.type==='go'){dialog.close();game.go(m.delay-delay)}
   if(m.type==='impact'&&room.collisions)game.impact(m)
   if(m.type==='pose')game.pose(m.id,m.pose)
  }
 }
 function connect(type){
  const name=$('nickname').value.trim(),key=$('joinCode').value.trim().toUpperCase()
  if(!name){$('nickname').focus();return status('Bitte gib einen Fahrernamen ein.')}
  if(type==='join'&&!/^[A-Z0-9]{6}$/.test(key))return status('Der Code hat sechs Zeichen.')
  try{sessionStorage.setItem('apex-name',name)}catch{}
  game.audio()
  clearInterval(ping);clearTimeout(timeout);socket?.close()
  status('Verbindung wird aufgebaut …')
  const s=socket=new WebSocket(endpoint())
  timeout=setTimeout(()=>{if(socket===s)leave('Server antwortet nicht. Bitte versuche es erneut.')},10000)
  s.onopen=()=>{
   if(socket!==s)return
   send({type,name,code:key,...game.config()})
   ping=setInterval(()=>send({type:'ping',at:Math.floor(performance.now())}),10000)
  }
  s.onmessage=e=>{if(socket===s)receive(JSON.parse(e.data))}
  s.onclose=()=>{if(socket===s)leave('Verbindung zum Party-Server verloren. Bitte erneut verbinden.')}
 }
 function setup(track=room.track,laps=room.laps){
  if(host()&&room.phase==='lobby')send({type:'setup',collisions:$('partyCollisions').checked,track,laps})
 }
 $('partyCollisions').onchange=()=>setup()
 function renderSettings(){
  const index=courses.findIndex(c=>c.id===room.track)
  const locked=!host()||room.phase!=='lobby'
  $('partyTrack').querySelector('b').textContent=courses[index].name
  $('partyLaps').querySelector('b').textContent=room.laps
  for(const [i,step] of [-1,1].entries()){
   const track=$('partyTrack').querySelectorAll('button')[i]
   const lap=$('partyLaps').querySelectorAll('button')[i]
   const next=room.laps+step
   track.disabled=locked
   lap.disabled=locked||next<1||next>3
   track.onclick=()=>setup(courses[(index+step+courses.length)%courses.length].id)
   lap.onclick=()=>setup(room.track,next)
  }
 }
 $('partyGarage').onclick=()=>{
  if(room?.phase!=='lobby')return
  game.garage(()=>{
   editing=true
   dialog.close()
   document.body.classList.remove('inParty')
   game.lineup(null)
  })
 }
 function carChanged(){
  if(editing)send({type:'car',car:game.config().car})
 }
 function returnFromGarage(){
  if(!editing)return
  editing=false
  refresh()
  $('partyGarage').focus()
 }
 $('copyInvite').onclick=async()=>{
  try{await navigator.clipboard.writeText($('invite').value);status('Einladungslink kopiert.')}
  catch{$('room').classList.add('copyFallback');$('invite').select();status('Link markiert. Jetzt kopieren.')}
 }
 $('invite').onclick=()=>$('invite').select()
 $('partyLeave').onclick=()=>leave()
 $('partyClose').onclick=()=>room?.phase==='racing'?dialog.close():leave()
 dialog.oncancel=e=>{e.preventDefault();$('partyClose').click()}
 $('partyResume').onclick=()=>dialog.close()
 $('partyStart').onclick=()=>{
  if(host())send({type:room.phase==='lobby'?'start':'cancel'})
 }
 $('createParty').onclick=()=>connect('create')
 $('joinParty').onclick=()=>connect('join')
 dialog.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!room){
   e.preventDefault();connect($('joinCode').value?'join':'create')
  }
 }
 function open(key=''){
  show()
  $('partyTitle').textContent=key?'Party beitreten':'Party-Modus'
  $('partyKicker').textContent='ONLINE  /  PRIVAT'
  $('joinCode').value=key
  $('createParty').hidden=!!key
  $('entry').classList.toggle('invited',!!key)
  try{$('nickname').value=sessionStorage.getItem('apex-name')||''}catch{}
  $('nickname').focus()
  status(key?'Einladung erhalten. Gib deinen Namen ein und tritt bei.':'Private Rennen mit 2 bis 6 Fahrern.')
 }
 $('partyOpen').onclick=()=>open()
 const key=new URLSearchParams(location.search).get('party')
 if(key)open(key.slice(0,6).toUpperCase())
 return {leave,refresh,carChanged,returnFromGarage,get open(){return dialog.open},state(pose){send({type:'state',pose,race:room.race})}}
}
