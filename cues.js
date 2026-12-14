// UI stays audible when the driving mix fades out in menus and replays.
export function createCues(ac,output){
 const active=new Set()
 function play(source,start,duration,level,attack=.005,pan=0){
  const env=ac.createGain(),panner=ac.createStereoPanner()
  panner.pan.value=pan
  source.connect(env).connect(panner).connect(output)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(level,start+attack)
  env.gain.exponentialRampToValueAtTime(level*.002,start+duration)
  active.add(source)
  source.onended=()=>active.delete(source)
  source.start(start)
  source.stop(start+duration)
 }
 function note(t,hz,duration,level,end=hz,type='sine'){
  const o=ac.createOscillator()
  o.type=type
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+duration*.55)
  play(o,t,duration,level)
 }
 function chime(notes,step,level,duration){
  const now=ac.currentTime
  notes.forEach((hz,i)=>{
   const t=now+i*step
   note(t,hz,duration,level)
   note(t,hz*2.005,duration*.55,level*.24)
  })
 }
 // A wash of distant applause with scattered foreground claps in stereo.
 let applause
 function crowd(t){
  if(!applause){
   applause=ac.createBuffer(2,Math.ceil(ac.sampleRate*2.3),ac.sampleRate)
   for(let channel=0;channel<2;channel++){
    const data=applause.getChannelData(channel)
    let low=0,high=0,clap=0
    for(let i=0;i<data.length;i++){
     const s=i/ac.sampleRate
     if(Math.random()<42/ac.sampleRate)clap=.12+Math.random()*.32
     clap*=1-70/ac.sampleRate
     high+=(Math.random()*2-1-high)*18000/ac.sampleRate
     low+=(high-low)*3500/ac.sampleRate
     data[i]=(high-low)*(.21+clap)*Math.min(1,s*10,(2.3-s)/1.7)
    }
   }
  }
  const src=ac.createBufferSource()
  src.buffer=applause
  play(src,t,2.3,.52,.85)
  // Overlapping rising and falling voices.
  for(let i=0;i<24;i++){
   const o=ac.createOscillator(),start=t+Math.random()*.85
   const hz=280+Math.random()*470
   o.type='triangle'
   o.frequency.setValueAtTime(hz*.65,start)
   o.frequency.linearRampToValueAtTime(hz,start+.19)
   o.frequency.linearRampToValueAtTime(hz*.78,start+.78)
   play(o,start,1.35,.025,.25,Math.random()*2-1)
  }
 }
 return {
  mute(){
   for(const source of active)source.stop()
  },
  click(){note(ac.currentTime,960,.065,.046,620,'triangle')},
  join(){chime([659,988,1319],.075,.085,.44)},
  leave(){chime([659,440],.085,.06,.32)},
  count(n){
   const hz=n?523:1046
   note(ac.currentTime,hz,n?.185:.52,.14,hz,'triangle')
  },
  finish(){
   const t=ac.currentTime
   note(t,175,.55,.26,48)
   chime([523,659,784,1046],.085,.15,.86)
   crowd(t)
  },
  celebrate(rank){
   chime(rank===1?[392,494,587,784]:rank<=3?[392,587]:[392],.105,.085,.67)
  }
 }
}
