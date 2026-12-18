// A sequence acknowledges receipt of a control change. Only the server tick
// tells us which local physics steps the snapshot has already simulated.
export function predictionWindow(){
 const pending=[]
 let tick=0
 function reset(at=0){
  pending.length=0
  tick=at
 }
 function advance(input){
  if(pending.length>=48)return false
  pending.push(input)
  tick++
  return true
 }
 function reconcile(serverTick,predict){
  // Inputs are contiguous. Never relabel a recent turn as an earlier tick.
  const covered=serverTick-(tick-pending.length)
  if(covered<0)pending.length=0
  else pending.splice(0,covered)
  if(pending.length>24)pending.length=24
  for(const sample of pending)predict(sample)
  tick=serverTick+pending.length
 }
 return {get tick(){return tick},reset,advance,reconcile}
}

// A held control expires on the server after 36 ticks (300 ms). Refresh it
// every 100 ms. Digital edges bypass the normal analog sampling interval.
export function controlCadence(){
 let last,at=-Infinity
 function due(input,now,fire){
  if(!last||fire)return true
  const gap=now-at
  if(gap>=100)return true
  if(gap<14)return false
  if(input.hand!==last.hand||input.nitro!==last.nitro||
     Math.sign(input.axis)!==Math.sign(last.axis)||
     !!input.gas!==!!last.gas||!!input.brake!==!!last.brake)return true
  return gap>=32&&(input.axis!==last.axis||input.gas!==last.gas||input.brake!==last.brake)
 }
 return {due,sent(input,now){last=input;at=now},reset(){last=undefined;at=-Infinity}}
}
