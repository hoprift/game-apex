import {networkLink,retryDelay} from '@kern/runtime'
import {prepareCourse} from './forma-assets.js'
import {chooseTrack} from './course-picker.js'
import {courses} from './route.js'
import {models} from './fleet.js'
import {championship} from './championship.js'
import {t as partyText} from './language.js'
import './party-live.css'
const $=id=>document.getElementById(id)
const dialog=$('party')
const endpoint=()=> (location.protocol==='https:'?'wss://':'ws://')+location.host+'/party-ws'
export function initParty(game){
 let editing=false,preparing,hopriftMatch
 const link=networkLink()
 let socket,me,room,code,activeRace,delay=0,ping,timeout
 const readyButton=document.createElement('button')
 readyButton.id='partyReady'
 $('partyTools').prepend(readyButton)
 const mine=()=>room?.players.find(p=>p.id===me)
 readyButton.onclick=$('nextReady').onclick=()=>{
  if(room?.phase==='lobby')send({type:'lobbyReady',race:room.race,ready:!mine()?.lobbyReady})
 }
 const racePing=document.createElement('span'),panelPing=document.createElement('span')
 racePing.id='racePing'
 document.querySelector('.brand').append(racePing)
 function showPing(ms){
  const value=ms==null?'—':Math.round(ms)+' ms'
  racePing.textContent='PING '+value
  panelPing.textContent='  ·  PING '+value
  racePing.classList.toggle('slow',ms>150)
 }
 function pingServer(){send({type:'ping',at:Math.floor(performance.now())})}
 const status=text=>$('partyStatus').textContent=partyText(text)
 const host=()=>room?.players[0]?.id===me
 const cup=championship(plan=>setup(room.track,room.laps,plan))
 $('nextScores').onclick=()=>cup.standings(room,me)
 $('nextLeave').onclick=()=>leave()
 function showReady(button){
  const ready=!!mine()?.lobbyReady
  button.setAttribute('aria-pressed',String(ready))
  button.textContent=partyText(ready?'Bereit':'Bereit melden')
  button.title=partyText(ready?'Bereit zurücknehmen':'Bereit melden')
 }
 function podiumControls(){
  const between=room.phase==='lobby'&&room.completed>0&&room.completed<room.series.length
  $('home').hidden=between
  $('nextRace').hidden=!between
  if(!between)return
  const ready=room.players.filter(p=>p.lobbyReady).length
  const total=room.players.length
  const course=courses.find(c=>c.id===room.track)
  $('nextCourse').textContent=partyText('Rennen')+' '+(room.completed+1)+' / '+room.series.length+' · '+course.name+' · '+room.laps+' '+partyText(room.laps===1?'Runde':'Runden')
  $('nextReady').hidden=total<2
  showReady($('nextReady'))
  $('readyCount').textContent=total<2?partyText('Zu wenige Fahrer. Bitte starte eine neue Party.'):partyText('Bereit')+' '+ready+' / '+total
  $('nextStart').hidden=!host()
  $('nextStart').disabled=total<2||ready<total
 }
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
  if(socket?.readyState===WebSocket.OPEN)socket.send(link.encode(data))
 }
 function url(value){
  const u=new URL(location.href)
  if(value)u.searchParams.set('party',value)
  else u.searchParams.delete('party')
  if(invitation)u.hash='invite='+invitation
  else if(u.hash.startsWith('#invite='))u.hash=''
  history.replaceState(null,'',u)
  return u.href
 }
 function show(){
  const staged=!!room&&activeRace==null
  const settingsDock=dialog.querySelector(staged?'.share':'.partyPanel')
  if($('partySettings').parentElement!==settingsDock)settingsDock.append($('partySettings'))
  dockEmotes(staged)
  dialog.classList.toggle('lineup',staged)
  document.body.classList.toggle('inParty',staged)
  game.lineup(staged?room:null,me)
  if(!dialog.open)dialog.showModal()
  if(!room)$('partyClose').ariaLabel=partyText('Schließen')
  $('entry').hidden=!!room
  $('room').hidden=!room
 }
 function exitGarage(){
  if(!editing)return
  editing=false
  game.exitGarage()
 }
 function leave(message){
  hopriftMatch?.end()
  hopriftMatch=null
  cup.reset()
  exitGarage()
  clearInterval(ping);clearTimeout(timeout)
  forget()
  const old=socket
  socket=room=code=me=activeRace=preparing=null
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
 function returnToLobby(){
  game.home()
  activeRace=preparing=null
  refresh()
  $('partyStatus').tabIndex=-1
  $('partyStatus').focus({preventScroll:true})
 }
 function refresh(){
  if(editing)return
  show()
  const lobby=room.phase==='lobby',busy=room.phase==='loading'
  $('partyTitle').textContent=partyText(activeRace==null?'Deine Party':busy?'Strecke laden':'Im Rennen')
  $('partyKicker').textContent=partyText('PRIVAT')+'  /  '+room.players.length+' '+partyText('VON')+' 6'
  $('partyKicker').append(panelPing)
  $('roomCode').textContent=code
  $('room').classList.remove('copyFallback')
  $('invite').value=url(code)
  $('localHint').hidden=!['localhost','127.0.0.1'].includes(location.hostname)
  $('roster').replaceChildren()
  const sorted=[...room.players].sort((a,b)=>(a.place||7)-(b.place||7))
  for(const p of sorted){
   const el=document.createElement('div'),detail=document.createElement('span')
   detail.textContent=p.place?partyText('Platz')+' '+p.place:busy?partyText(p.ready?'Bereit':'Lädt …'):Object.hasOwn(models,p.car.type)?partyText(models[p.car.type]):''
   if(lobby&&p.lobbyReady!=null)detail.textContent=partyText(p.lobbyReady?'Bereit':'Nicht bereit')
   if(p.disconnected)detail.textContent=partyText('Verbindung wird aufgebaut …')
   el.textContent=(p===room.players[0]?'★ ':'')+p.name+(p.id===me?' ('+partyText('DU')+')':'')
   el.append(detail);$('roster').append(el)
  }
  const waiting=!lobby&&activeRace==null
  const allReady=room.players.every(p=>p.lobbyReady)
  readyButton.hidden=!lobby
  showReady(readyButton)
  $('room').querySelector('.invitation').hidden=!lobby
  $('copyInvite').hidden=room.completed>0&&room.completed<room.series.length
  $('settings').hidden=!lobby
  $('partyOptions').hidden=!lobby
  $('partyGarage').hidden=!lobby
  $('partyLeave').textContent=partyText(lobby?'Verlassen':'Party verlassen')
  renderSettings()
  $('partyCollisions').checked=room.collisions
  const total=room.series.length,done=room.completed
  const final=total>0&&done===total
  $('partyCollisions').disabled=!lobby||!host()||done>0
  const modeName=partyText(room.action?'Action':'Klassisch')
  $('partyAction').querySelector('b').textContent=modeName
  $('partyAction').ariaLabel=partyText('Spielmodus')+' · '+modeName
  $('partyAction').disabled=$('partyCollisions').disabled
  $('partyResume').hidden=waiting||room.phase!=='racing'
  $('partyClose').hidden=busy
  $('partyClose').ariaLabel=partyText(room.phase==='racing'?'Zurück zum Rennen':'Schließen')
  $('partyStart').hidden=!host()||(!busy&&activeRace!=null)
  $('partyStart').disabled=waiting||lobby&&(room.players.length<2||!allReady)
  $('partyStart').textContent=busy?partyText('Laden abbrechen'):final?partyText('Neu starten'):total?partyText('Rennen')+' '+(done+1)+' / '+total:partyText('Rennen starten')
  status(busy?'Der Countdown startet, sobald alle bereit sind.':
   waiting?room.players.filter(p=>p.place).length+' '+partyText('von')+' '+room.players.length+' '+partyText('im Ziel. Warte auf die anderen Fahrer …'):
   !lobby?'Das Rennen läuft weiter.':
   !allReady&&room.players.length>1?'Alle Fahrer müssen bereit sein.':
   final?'Meisterschaft beendet. Der Host kann einen neuen Plan wählen oder die Serie wiederholen.':
   room.players.length===1&&invitation?'Bitte den vollständigen Einladungslink teilen.':room.players.length===1?'Teile deinen Link oder Code. Ab zwei Fahrern geht’s los.':
   total?(done?'Die Rangliste ist aktualisiert.':host()?'Über „Meisterschaft“ kannst du den Rennplan ändern.':'Der Host startet die Meisterschaft.'):
   host()?'Du bist Host. Strecke und Runden bestimmst du.':'Der Host startet das Rennen.')
  if(lobby)cup.lobby(room,me,host())
 }
 async function receive(m){
  if(m.type==='emote'){
   if(room?.phase==='lobby'&&activeRace==null&&!editing)game.emote(m.move,m.id)
   return
  }
  if(m.type==='pong'){
   const rtt=link.pong(performance.now()-m.at,m.controls)
   delay=Math.min(300,rtt/2)
   showPing(rtt)
   return
  }
  if(m.type==='error'){hopriftMatch?.end();hopriftMatch=null;clearTimeout(timeout);status(m.message);return}
  if(m.type==='welcome'){me=m.id;code=m.code;clearTimeout(timeout);return}
  if(m.type==='room'){
   if(!room||m.players.some(p=>!room.players.some(old=>old.id===p.id)))game.joined()
   else if(m.players.length<room.players.length)game.left()
   room=m
   cup.observe(m)
   if(m.phase==='loading'){
    $('preferences').close()
    exitGarage()
    if(activeRace!==m.race){
     // A driver may still be watching the previous finish.
     if(activeRace!=null)game.home()
     activeRace=m.race
     refresh()
     // Room updates can arrive while downloading, including cancellation,
     // disconnect or a different race. Only commit the latest live grid.
     preparing=m
     await prepareCourse(m.track)
     if(preparing!==m||room?.phase!=='loading'||room.race!==m.race)return
     preparing=null
     game.prepare(room,me)
     pingServer()
     send({type:'ready',race:m.race})
    }else{
     if(!preparing)game.update(m,me)
     refresh()
    }
   }else if(activeRace==null){
    refresh()
   }else if(m.phase==='lobby'&&!m.players.find(p=>p.id===me)?.place){
    returnToLobby() // Loading was cancelled.
   }else{
    game.update(m,me)
    if(dialog.open&&m.phase==='racing')refresh()
   }
  }else if(activeRace!=null&&m.race===activeRace){
   if(m.type==='go'){dialog.close();game.go(m.delay-delay)}
   if(m.type==='frame')game.frame(m)
  }
 }
 function saveName(){
  try{(globalThis.hopriftStorage??localStorage).setItem('apex-name',$('nickname').value.trim())}catch{}
 }
 $('nickname').oninput=saveName
 // Keep the resume secret in this tab's memory only.
 let invitation=new URLSearchParams(location.hash.slice(1)).get("invite")
 let generation=0,secret,access,retry,started,accepted
 function forget(){
  generation++
  clearTimeout(retry)
  invitation=secret=started=accepted=null
  send({type:'leave'})
 }
 async function dial(initial,attempt=0){
  const current=++generation
  link.reset()
  accepted=null
  clearTimeout(timeout)
  clearInterval(ping)
  const again=()=>{
   if(current!==generation)return
   clearTimeout(timeout)
   clearInterval(ping)
   if(!secret||attempt>=7)return leave('Verbindung zum Party-Server verloren. Bitte erneut verbinden.')
   showPing(null)
   status('Verbindung wird aufgebaut …')
   retry=setTimeout(()=>dial(null,attempt+1),retryDelay(attempt))
  }
  try{
   const headers={'X-Kern':'45'}
   if(access)headers.Authorization='Bearer '+access
   const response=await fetch('/party-ticket',{method:'POST',headers,signal:AbortSignal.timeout(3000)})
   if(current!==generation)return
   if(response.status===401&&initial){
    access=prompt('Zugangscode für diesen Server')
    if(access)return dial(initial)
    return status('Zugangscode erforderlich.')
   }
   if(!response.ok)throw Error('Ticket')
   const ticket=await response.text()
   if(current!==generation)return
   const s=socket=new WebSocket(endpoint(),ticket)
   timeout=setTimeout(()=>{
    // A stalled handshake can remain CLOSING longer than the reserved seat.
    if(socket!==s)return
    socket=null
    s.close()
    again()
   },4000)
   let last=performance.now()
   s.onopen=()=>{
    if(socket!==s)return
    send(initial??{type:'resume',code,token:secret})
    pingServer()
    ping=setInterval(()=>{
     if(performance.now()-last<12000)return pingServer()
     // Recover a half-open connection even if TCP has not timed out.
     socket=null
     s.close()
     again()
    },3000)
   }
   s.onmessage=e=>{
    if(socket!==s)return
    last=performance.now()
    link.receive(e.data)
    const m=JSON.parse(e.data)
    if(m.type==='welcome'){
     accepted=s
     if(!initial)game.resume(m.seq)
     invitation=m.invite;secret=m.token;attempt=0
     if(initial?.type==='create'&&m.invite)hopriftMatch?.ready(m.code+':'+m.invite)
    }
    if(m.type==='go')started=m.race
    if(m.type==='clock'){
     if(started!==m.race){started=m.race;receive({...m,type:'go'})}
     return
    }
    receive(m)
    if(!initial&&m.type==='room'&&m.phase==='loading'&&!preparing&&!mine()?.ready)
     send({type:'ready',race:m.race})
   }
   s.onclose=e=>{
    if(socket!==s)return
    socket=null
    if(e.code===1008)secret=null
    again()
   }
  }catch{again()}
 }

 function connect(type){
  const name=$('nickname').value.trim(),key=$('joinCode').value.trim().toUpperCase()
  if(!name){$('nickname').focus();return status('Bitte gib einen Fahrernamen ein.')}
  if(type==='join'&&!/^[A-Z0-9]{6}$/.test(key))return status('Der Code hat sechs Zeichen.')
  saveName()
  game.audio()
  clearInterval(ping);clearTimeout(timeout);socket?.close();socket=null
  showPing(null);delay=0
  status('Verbindung wird aufgebaut …')
  dial({type,name,code:key,invite:invitation,...game.config()})
 }
 function setup(track=room.track,laps=room.laps,plan=room.series,action=room.action){
  if(host()&&room.phase==='lobby')send({type:'setup',action,collisions:$('partyCollisions').checked,track,laps,series:plan.length?plan:undefined})
 }
 $('partyCollisions').onchange=()=>setup()
 $('partyAction').onclick=()=>setup(room.track,room.laps,room.series,!room.action)
 function renderSettings(){
  const index=courses.findIndex(c=>c.id===room.track)
  const total=room.series.length
  $('partyTrack').parentElement.hidden=$('partyLaps').parentElement.hidden=total>0
  $('seriesPreview').hidden=!total
  if(total){
   const final=room.completed===total
   $('seriesPreview').querySelector('small').textContent=final?partyText('Meisterschaft beendet'):partyText('Rennen')+' '+(room.completed+1)+' '+partyText('von')+' '+total
   $('seriesPreview').querySelector('b').textContent=final?partyText('Endstand ansehen'):courses[index].name+' · '+room.laps+' '+partyText(room.laps===1?'Runde':'Runden')
   return
  }
  const locked=!host()||room.phase!=='lobby'
  const track=$('partyTrack').querySelector('button')
  track.disabled=locked
  track.onclick=()=>chooseTrack(track,room.track,c=>setup(c.id))
  $('partyTrack').querySelector('b').textContent=courses[index].name
  $('partyLaps').querySelector('b').textContent=room.laps
  for(const [i,step] of [-1,1].entries()){
   const lap=$('partyLaps').querySelectorAll('button')[i]
   const next=room.laps+step
   lap.disabled=locked||next<1||next>3
   lap.onclick=()=>setup(room.track,next)
  }
 }
 $('partyGarage').onclick=()=>{
  if(room?.phase!=='lobby')return
  if(mine()?.lobbyReady)send({type:'lobbyReady',race:room.race,ready:false})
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
 $('partyClose').onclick=()=>{
  if(!room)leave()
  else if(activeRace!=null&&room.phase==='racing')dialog.close()
 }
 dialog.oncancel=e=>{e.preventDefault();$('partyClose').click()}
 $('partyResume').onclick=()=>dialog.close()
 $('partyStart').onclick=$('nextStart').onclick=()=>{
  if(!host())return
  if(room.phase==='lobby')send({type:'start'})
  if(room.phase==='loading')send({type:'cancel',race:room.race})
 }
 $('createParty').onclick=()=>connect('create')
 $('joinParty').onclick=()=>connect('join')
 dialog.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!room){
   e.preventDefault();connect($('joinCode').value?'join':'create')
  }
 }
 function open(key=''){
  game.cancelSelection()
  show()
  $('partyTitle').textContent=partyText(key?'Party beitreten':'Party-Modus')
  if(location.protocol==='file:'){
   $('entry').hidden=true
   $('partyKicker').textContent='OFFLINE'
   $('partyStatus').textContent=document.documentElement.lang==='en'
    ?'Open the game on the Racing server to play with friends. You can race solo in this file.'
    :'Öffne das Spiel auf dem Racing-Server, um mit Freunden zu fahren. In dieser Datei kannst du solo spielen.'
   $('partyClose').focus()
   return
  }
  $('partyKicker').textContent=partyText('ONLINE  /  PRIVAT')
  $('joinCode').value=key
  $('createParty').hidden=!!key
  $('entry').classList.toggle('invited',!!key)
  try{
   const saved=(globalThis.hopriftStorage??localStorage).getItem('apex-name')
   $('nickname').value=saved??sessionStorage.getItem('apex-name')??''
   if(saved===null&&$('nickname').value)saveName()
  }catch{}
  $('nickname').focus()
  status(key?'Einladung erhalten. Gib deinen Namen ein und tritt bei.':'Private Rennen mit 2 bis 6 Fahrern.')
 }
 $('partyOpen').onclick=()=>open()
 const key=new URLSearchParams(location.search).get('party')
 if(key)open(key.slice(0,6).toUpperCase())
 if(['http://127.0.0.1:5192','https://racing.ahsmus.com'].includes(location.origin)){
  const origin=location.hostname==='127.0.0.1'?'http://127.0.0.1:5189':'https://hoprift.ahsmus.com'
  const script=document.createElement('script')
  script.src=origin+'/hoprift-social.js'
  script.onload=()=>window.HopriftSocial.mount('apex',{
   enter(match){
    if(room||socket||hopriftMatch)leave()
    hopriftMatch=match
    const [key,token]=match.room?.split(':')??[]
    invitation=token
    open(key)
    $('nickname').value=match.name
    connect(key?'join':'create')
   },
   leave(){if(hopriftMatch)leave()}
  })
  document.head.append(script)
 }
 return {
  leave,refresh,returnToLobby,podiumControls,finish(){dialog.close()},carChanged,returnFromGarage,
  get open(){return dialog.open},get room(){return room},get me(){return me},
  stats:link.stats,
  input(data){
   if(socket!==accepted||socket?.readyState!==WebSocket.OPEN||room?.phase!=='racing')return false
   if(socket.bufferedAmount>2048)return false
   send({...data,type:'input',race:room.race})
   return true
  }
 }
}
