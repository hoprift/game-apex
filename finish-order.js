import {advanceBots} from './driving.js'

// Keep the replay's decelerating models separate from the AI that is still racing.
export function finishField(bots,elapsed,goal){
 const remaining=bots.map(bot=>({...bot,power:null}))
 // The player has left the track and can no longer block a trailing car.
 const parked={distance:goal+150,x:100,lift:0,v:0}
 const step=1/120
 let frame=0,done=false
 // Spread the extra simulation across the finish sequence and replay.
 return (budget=Infinity)=>{
  const stop=Math.min(frame+budget,120*300)
  while(!done&&frame<stop){
   done=remaining.every(b=>b.finish)
   if(!done){
    frame++
    advanceBots(remaining,parked,elapsed+step*frame,step,goal)
   }
  }
  return remaining
 }
}

export function finishTimeLabel(seconds){
 if(!Number.isFinite(seconds))return '—'
 const ms=Math.round(seconds*1000)
 return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}

export function partyOrder(room,id,options){
 return room.players.filter(p=>p.place).sort((a,b)=>a.place-b.place).map(p=>({
  place:p.place,name:p.name,car:p.id===id?options:p.car,mine:p.id===id,
  time:p.time,earned:room.points?.[p.place-1],points:p.points
 }))
}

// Keep the server's stable order within ties, even for drivers who left the room.
export function championshipOrder(room,id){
 if(!room?.series?.length||room.completed!==room.series.length||!room.standings?.length)return null
 const rows=[...room.standings].sort((a,b)=>b.points-a.points)
 return rows.map(p=>({
  ...p,mine:p.id===id,place:1+rows.filter(other=>other.points>p.points).length,
  car:p.car??room.players.find(driver=>driver.id===p.id)?.car
 }))
}
