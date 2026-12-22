import {partyTicket,partyEndpoint,parsePartyMessage,sendPartyPacket} from './vendor/hoprift-sdk/transport.js'
import {partyConnection} from './vendor/hoprift-sdk/connection.js'
import {game as session} from './hoprift-session.js'
import {networkLink,retryDelay} from '@kern/runtime'
import {prepareRace,preloadRace} from './course-loader.js'
import {chooseTrack} from './course-picker.js'
import {courses} from './route.js'
import {models} from './fleet.js'
import {championship} from './championship.js'
import {trackBallot} from './track-ballot.js'
import {t as partyText} from './language.js'
import './party-live.css'
const $=id=>document.getElementById(id)
const dialog=$('party')
export function initParty(game){
 let editing=false,preparing
 const link=networkLink()
 const transport=partyConnection({attempts:7,delay:retryDelay})
 let socket,me,room,code,activeRace
 const readyButton=document.createElement('button')
 readyButton.id='partyReady'
 $('partyTools').prepend(readyButton)
 const queueButton=document.createElement('button')
 queueButton.id='partyQueue'
 queueButton.onclick=()=>send({type:room.queued?'cancelQueue':'queue'})
 const soloQueue=document.createElement('button')
 soloQueue.id='findRace'
 soloQueue.textContent=partyText('Rennen suchen')
 soloQueue.onclick=()=>{
  if(room||socket)return
  open()
  connect({name:(session.player?.name||'Fahrer '+Math.floor(1000+Math.random()*9000)).slice(0,16),queue:true})
 }
 if(session.supports('multiplayer'))$('start').after(soloQueue)
 const mine=()=>room?.players.find(p=>p.id===me)
 const ballot=trackBallot(send)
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
  ballot.update(room,me)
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
  sendPartyPacket(socket,data,link.encode)
 }
 function show(){
  const staged=!!room&&activeRace==null
  dockEmotes(staged)
  dialog.classList.toggle('lineup',staged)
  document.body.classList.toggle('inParty',staged)
  game.lineup(staged?room:null,me)
  if(!dialog.open)dialog.showModal()
  if(!room)$('partyClose').ariaLabel=partyText('Schließen')
  $('room').hidden=!room
 }
 function exitGarage(){
  if(!editing)return
  editing=false
  game.exitGarage()
 }
 function leave(message){
  ballot.update(null)
  session.party.close(message)
  cup.reset()
  exitGarage()
  forget()
  socket=room=code=me=activeRace=preparing=null
  dockEmotes(false)
  transport.close()
  document.body.classList.remove('inParty')
  dialog.classList.remove('lineup')
  game.lineup(null)
  dialog.close()
  game.home()
  if(message){open();status(message)}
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
  $('partyKicker').textContent=partyText(room.queued||room.publicMatch?'ÖFFENTLICH':'PRIVAT')+'  /  '+room.players.length+' '+partyText('VON')+' 6'
  $('partyKicker').append(panelPing)
  if(busy&&activeRace!=null)$('partyTitle').textContent=courses.find(c=>c.id===room.track).name+' · '+room.players.filter(p=>p.ready).length+' / '+room.players.length+' '+partyText('Bereit')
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
  readyButton.disabled=!!room.queued
  showReady(readyButton)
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
   room.players.length===1?'Warte auf weitere Fahrer …':
   total?(done?'Die Rangliste ist aktualisiert.':host()?'Über „Meisterschaft“ kannst du den Rennplan ändern.':'Der Host startet die Meisterschaft.'):
   host()?'Du bist Host. Strecke und Runden bestimmst du.':'Der Host startet das Rennen.')
  if(lobby)cup.lobby(room,me,host()&&!room.queued)
  if(room.queued){
   status('Suche läuft …')
   $('partyStart').disabled=$('partyCollisions').disabled=$('partyAction').disabled=true
  }
  if(lobby&&!total&&(room.queued||host()&&room.players.length<6)){
   queueButton.textContent=partyText(room.queued?'Suche abbrechen':'Rennen suchen')
   queueButton.disabled=!room.queued&&(room.players.some(p=>p.disconnected)||(session.party.match?.size??0)>room.players.length)
   $('partyStatus').append(queueButton)
  }
 }
 async function receive(m){
  if(m.type==='emote'){
   if(room?.phase==='lobby'&&activeRace==null&&!editing)game.emote(m.move,m.id)
   return
  }
  if(m.type==='pong')return showPing(link.pong(performance.now()-m.at,m.controls))
  if(m.type==='error'){
   if(!room)return leave(m.message)
   transport.accepted()
   status(m.message)
   return
  }
  if(m.type==='matched'){code=m.code;return}
  if(m.type==='welcome'){session.party.match?.joined?.(m.token);me=m.id;code=m.code;transport.accepted();return}
  if(m.type==='room'){
   if(!room||m.players.some(p=>!room.players.some(old=>old.id===p.id)))game.joined()
   else if(m.players.length<room.players.length)game.left()
   if(m.phase==='lobby'&&m.track!==room?.track)preloadRace(m.track)
   room=m
   if(m.phase!=='lobby')ballot.update(null)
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
     let failed
     try{await prepareRace(m.track)}catch(error){
      console.warn('Course unavailable',error)
      failed=true
     }
     if(preparing!==m||room?.phase!=='loading'||room.race!==m.race)return
     if(failed)return leave('Strecke konnte nicht geladen werden. Bitte versuche es erneut oder lade die Seite neu.')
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
   if(m.type==='go'){
    dialog.close()
    game.go(m.delay-Math.min(300,link.stats().rtt/2))
   }
   if(m.type==='frame')game.frame(m)
  }
 }
 // The SDK hands off the current seat only on pagehide.
 let generation=0,secret,access,started,accepted
 function forget(){
  generation++
  transport.cancelRetry()
  secret=started=accepted=null
  send({type:'leave'})
 }
 async function dial(initial){
  const current=++generation
  link.reset()
  accepted=null

  const again=()=>{
   if(current!==generation)return

   const expired=()=>leave('Verbindung zum Party-Server verloren. Bitte erneut verbinden.')
   if(!secret)return expired()
   showPing(null)
   status('Verbindung wird aufgebaut …')
   transport.reconnect(()=>dial(null),expired)
  }
  try{
   const {status:ticketStatus,ticket}=await partyTicket(access)
   if(current!==generation)return
   if(ticketStatus===401&&initial){
    access=prompt('Zugangscode für diesen Server')
    if(access)return dial(initial)
    return leave('Zugangscode erforderlich.')
   }
   if(!ticket)throw Error('Ticket')
   socket=transport.connect(partyEndpoint(),{
    protocol:ticket,timeout:4000,idle:12000,ping:pingServer,
    open:()=>send(initial??{type:'resume',code,token:secret}),
    message(e,s){
     const m=parsePartyMessage(link,e)
     if(m.type==='welcome'){
      accepted=s
      if(!initial)game.resume(m.seq)
      secret=m.token
      if(initial?.type==='create'&&m.invite)session.party.match?.ready(m.code+':'+m.invite)
     }
     if(m.type==='go')started=m.race
     if(m.type==='clock'){
      if(started!==m.race){started=m.race;receive({...m,type:'go'})}
      return
     }
     receive(m)
     if(!initial&&m.type==='room'&&m.phase==='loading'&&!preparing&&!mine()?.ready)
      send({type:'ready',race:m.race})
    },
    disconnect(reason){
     socket=null
     if(reason===1008)secret=null
     again()
    }
   })
  }catch{again()}
 }

 function connect(match){
  const [key,invite]=match.room?.split(':')??[]
  game.audio()
  transport.close();socket=null
  showPing(null)
  status('Verbindung wird aufgebaut …')
  if(key && match.resumeToken){
   code=key
   secret=match.resumeToken
   return dial(null)
  }
  dial({type:key?'join':'create',name:match.name,queue:match.queue,code:key,invite,...game.config()})
 }
 function setup(track=room.track,laps=room.laps,plan=room.series,action=room.action){
  if(host()&&room.phase==='lobby')send({type:'setup',action,collisions:$('partyCollisions').checked,track,laps,series:plan.length?plan:undefined})
 }
 $('partyCollisions').onchange=()=>setup()
 $('partyAction').onclick=()=>setup(room.track,room.laps,room.series,!room.action)
 function renderSettings(){
  ballot.update(room,me)
  const index=courses.findIndex(c=>c.id===room.track)
  const total=room.series.length
  $('partyTrack').parentElement.hidden=total>0||ballot.active
  $('partyLaps').parentElement.hidden=total>0
  $('seriesPreview').hidden=!total||ballot.active
  if(total){
   const final=room.completed===total
   $('seriesPreview').querySelector('small').textContent=final?partyText('Meisterschaft beendet'):partyText('Rennen')+' '+(room.completed+1)+' '+partyText('von')+' '+total
   $('seriesPreview').querySelector('b').textContent=final?partyText('Endstand ansehen'):courses[index].name+' · '+room.laps+' '+partyText(room.laps===1?'Runde':'Runden')
   return
  }
  const locked=room.queued||!host()||room.phase!=='lobby'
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
 function open(){
  game.cancelSelection()
  show()
  $('partyTitle').textContent=partyText('Party-Modus')
  $('partyKicker').textContent=partyText('ONLINE  /  PRIVAT')
 }
 session.party.mount({
  busy:()=>!!(room||socket),
  leave,
  enter(match){
   open()
   connect(match)
  }
 })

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
