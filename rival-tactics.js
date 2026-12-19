// Choose a line from the same pre-tick snapshot Kern uses. The physics step
// still limits lateral velocity, braking, acceleration and contact impulses.
const dt=1/120
const gap=(d,lap)=>d-Math.round(d/lap)*lap

export function planDuel(row,bot,field,player,lap,goal){
 const [d,x,speed,style,,start,bend,ahead,,plan,lo,hi]=row
 const aggressive=style===0,technician=style===1,risk=style===2,tactician=style===3,drifter=style===4
 const clear=!row[21]&&row[28]&&!row[27]&&!row[13]
 const apex=-Math.sign(Math.abs(bend)>.004?bend:ahead)
 if(d-start<90||!clear||speed<22){bot.slideTicks=0;return}

 // Hold the slide through a sustained bend and earn one short exit burst.
 // Don't bank charge across junctions, hazards, jumps or a failed drift.
 if(drifter){
  if(Math.abs(bend)>.009&&speed>31){
   bot.slideTicks=(bot.slideTicks||0)+1
   row[18]+=(apex*.37-row[18])*.05
  }else{
   if(bot.slideTicks>=60&&Math.abs(row[18])>.17&&Math.abs(bend)<.009)
    row[16]=Math.max(row[16],.48)
   bot.slideTicks=0
  }
 }

 // Estimate free corridors to either side. An occupied lane or a car
 // alongside always has priority over the faster inside line.
 let nearest=40,rival,left=lo+.65,right=hi-.65
 for(let i=0;i<=field.length;i++){
  const other=field[i]??player
  if(other===bot||other.finish||other.gone||other.power)continue
  const delta=gap((other.d??other.distance)-d,lap)
  if(Math.abs(delta)<6)return
  if(delta<0||delta>=nearest)continue
  nearest=delta;rival=other
 }
 if(!rival)return
 const target=rival.x,velocity=rival.speed??rival.v
 const space=risk?2.9:technician?3.7:3.25
 const a=target-space,b=target+space
 for(let i=0;i<=field.length;i++){
  const other=field[i]??player
  if(other===bot||other.finish||other.gone)continue
  const delta=gap((other.d??other.distance)-d,lap)
  if(delta< -10||delta>nearest+9)continue
  if(Math.abs(other.x-a)<2.65)left=Infinity
  if(Math.abs(other.x-b)<2.65)right=-Infinity
 }
 const canLeft=a>=left&&a<=hi-.65,canRight=b<=right&&b>=lo+.65
 if(!canLeft&&!canRight)return
 const inside=aggressive&&apex&&nearest>16
 const chooseLeft=inside?apex<0:x===target?target>0:x<target
 const lane=canLeft&&(!canRight||chooseLeft)?a:b
 // Avoid cutting through the rival's path when already closing rapidly.
 const closing=Math.max(0,speed-velocity)
 if((nearest-5)*5<closing*Math.abs(lane-x))return
 if(!technician||nearest<24){
  row[21]=1
  row[22]=lane
 }

 // Use part of the existing tank to pass another bot. Kern already handles
 // attacks on the player and the final straight. Reserve a sprint for later.
 const bank=tactician?1.8:risk?0:.55
 if(goal-d>430&&row[15]>bank+dt&&row[16]<=0&&Math.abs(bend)<.004&&
    Math.abs(ahead)<.006&&plan>speed-1&&Math.abs(x-target)>2.5&&nearest<28&&
    rival!==player){
  row[15]-=dt
  row[16]=dt
 }
}
