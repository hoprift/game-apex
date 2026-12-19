// A switch only counts once the rear axle really slides the opposite way.
// The pending multiplier is banked with Kern's clean release, never on a hit.
export function updateTransfer(c,earned){
 if(!c.driftPoints){
  if(earned&&c.switches){
   const extra=Math.round(earned*c.switches*.5)
   c.score+=extra
   earned+=extra
  }
  c.switches=c.slideSide=c.switchAt=0
 }else if(!c.air&&Math.abs(c.slip)>.43&&c.v>12){
  const side=Math.sign(c.slip)
  if(!c.slideSide)c.slideSide=side
  if(c.slideSide!==side&&c.driftPoints-c.switchAt>=36){
   c.slideSide=side
   c.switchAt=c.driftPoints
   if(c.switches<2){
    c.switches++
    c.styleCue='switch'
    c.styleAt=c.time
   }
  }
 }
 return earned
}

// Use the wall clearance and per-rival pass cooldowns already validated by
// raceStage(7). Both offline play and the authoritative server run this step.
export function driftBonus(c,kind){
 if(c.air||!c.driftPoints||Math.abs(c.slip)<=.24)return
 if(kind==='wall'){
  const amount=Math.min(8,100-c.nitro)
  if(amount<=0)return
  c.nitro+=amount
  c.wallGain=Math.round(amount)
 }else c.score+=150
 c.styleCue=kind
 c.styleAt=c.time
}
