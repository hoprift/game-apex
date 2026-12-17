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
