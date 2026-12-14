
import {engineBank} from './engines.js'
import {biome,length,tunnel} from './route.js'

export function createAudio(ac,limiter){
 const out=ac.createGain()
 out.gain.value=0;out.connect(limiter)
 const echo=ac.createDelay(.3),wet=ac.createGain()
 echo.delayTime.value=.124;wet.gain.value=0
 out.connect(echo).connect(wet).connect(limiter)
 const smooth=(param,value,time=.05)=>param.setTargetAtTime(value,ac.currentTime,time)
 function source(node,filter){
  const gain=ac.createGain(),pan=ac.createStereoPanner()
  gain.gain.value=0
  if(filter)node.connect(filter).connect(gain)
  else node.connect(gain)
  gain.connect(pan).connect(out);node.start()
  return (level,hz,lr=0)=>{
   smooth(gain.gain,level,.018);smooth(pan.pan,lr)
   smooth((filter||node).frequency,hz,.032)
  }
 }
 function tone(type){
  const o=ac.createOscillator()
  o.type=type
  return source(o)
 }
 const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function noise(q){
  const o=ac.createBufferSource(),filter=ac.createBiquadFilter()
  filter.type='bandpass';filter.Q.value=q;o.buffer=buf;o.loop=true
  return source(o,filter)
 }
 const engine=engineBank(ac,out)
 const rivals=Array.from({length:5},(_,i)=>engine.rival(i))
 const wind=noise(.7)
 const tires=noise(6),rubber=tone('sine'),impact=noise(1.2),birds=tone('sine')
 let previousLanding=0,previousHit=0,previousGear=1
 // Two brief, muted mechanical knocks as the clutch disengages and catches.
 function shiftSound(){
  for(const [delay,hz,level] of [[0,600,.034],[.061,285,.065]]){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),env=ac.createGain()
   src.buffer=buf;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.6
   src.connect(filter).connect(env).connect(out)
   const start=ac.currentTime+delay
   env.gain.setValueAtTime(level,start)
   env.gain.exponentialRampToValueAtTime(.0001,start+.065)
   src.start(start,Math.random()*3,.07)
  }
 }
 function pulse(start,end,level,duration){
  const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime
  o.type='triangle';o.connect(gain);gain.connect(out)
  o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.006)
  gain.gain.exponentialRampToValueAtTime(.001,t+duration)
  o.start();o.stop(t+duration)
 }
 return {
  update(car,bots,gas,mode,on){
   const {v,slip,distance,hit}=car,t=ac.currentTime
   smooth(wet.gain,mode==='race'&&tunnel(distance)&&on?.33:0)
   if(mode==='coast')mode='race'

   if(mode==='garage'){
    engine(0,0,0)
    rivals.forEach(rival=>rival(0,1))
    wind(0,1500);tires(0,1600);rubber(0,1000);impact(0,580);birds(0,2300)
    smooth(out.gain,0)
    return
   }
   smooth(out.gain,on&&['race','count'].includes(mode)?.86:0)
   const {gear,air,landing}=car
   if(landing>previousLanding)pulse(142,42,.35,.19)
   if(hit>previousHit)pulse(205,46,.42,.18)
   previousLanding=landing;previousHit=hit
   if(mode==='race'&&gear!==previousGear)shiftSound()
   previousGear=gear
   const low=gear===-1?0:[0,0,17,30,44,59][gear],high=gear===-1?12:[0,17,30,44,59,75][gear]
   const rev=Math.max(0,Math.min(1,(v-low)/(high-low)))
   const throttle=gas&&mode==='race'&&car.shift<.075
   const staging=mode==='count'&&gas
   engine(staging?.34:Math.min(1,(gear<=1?rev:.56+rev*.44)+Math.abs(slip)*.11),throttle||car.boost||staging?1:0,
    !on||!['race','count'].includes(mode)?0:car.shift>.075?.24:throttle?.62:.5)
   bots.forEach((b,i)=>{
    const dz=((b.d-distance)%length+length*1.5)%length-length*.5
    const dx=b.x-car.x
    const vol=.125*Math.max(0,1-Math.hypot(dx,dz)/45)**2
    const doppler=1+Math.tanh(dz/5)*(v-b.speed)/340
    rivals[i](vol,(.53+i*.038+Math.abs(b.speed)*.012)*doppler,Math.tanh(dx/5))
   })
   const zone=biome(distance)
   const chirp=t%5.3
   birds((zone===3||zone===0)&&chirp<.48?.022*Math.sin(chirp*20)**2:0,2350+390*Math.sin(chirp*20),-.65)
   wind(car.boost?.105:Math.max(0,v-55)*.00075,1500+v*5)
   const slide=air?0:Math.abs(slip)
   tires(slide*.14,1650+Math.sin(t*32)*170)
   rubber(slide*.012,990+slide*240+Math.sin(t*53)*41)
   impact(Math.max(0,hit-.55)*4,580)
  }
 }
}
