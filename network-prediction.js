export {predictionWindow} from '@kern/runtime'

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
