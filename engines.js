import {mix} from './motor-mix.js'
const files=import.meta.glob('./samples/gt/*.wav',{query:'?inline',import:'default',eager:true})

// The GT loops are stereo 16-bit PCM WAV files.
function decode(ac,url){
 const raw=atob(url.slice(url.indexOf(',')+1))
 const data=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
 const buffer=ac.createBuffer(2,data.getUint32(40,true)/4,data.getUint32(24,true))
 for(let channel=0;channel<2;channel++){
  const pcm=buffer.getChannelData(channel)
  for(let i=0;i<pcm.length;i++)pcm[i]=data.getInt16(44+4*i+2*channel,true)/32768
 }
 return buffer
}
export function engineBank(ac,out){
 const pack=[[],[]]
 const start=ac.currentTime+.03
 for(const [path,url] of Object.entries(files)){
  const [,layer,rpm]=path.match(/(on|off)_(\d+)\.wav$/)
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=decode(ac,url);src.loop=true
  gain.gain.value=0;src.connect(gain).connect(out)
  const cycles=Math.round(src.buffer.duration*Number(rpm)/120)
  const base=cycles*120/src.buffer.duration
  src.playbackRate.value=785/base
  pack[layer==='on'?0:1].push({src,gain,rpm:Number(rpm),base})
 }
 for(const list of pack){
  list.sort((a,b)=>a.rpm-b.rpm)
  for(const l of list)l.src.start(start)
 }
 const voices=pack.flat()
 function update(rev,load,volume){
  const now=ac.currentTime
  for(const l of voices)l.level=0
  const rpm=mix(pack,rev,load,volume,(l,gain)=>l.level=gain)
  for(const l of voices){
   l.src.playbackRate.setTargetAtTime(rpm/l.base,now,.057)
   l.gain.gain.setTargetAtTime(l.level,now,.038)
  }
 }
 update.rival=i=>{
  const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
  src.buffer=pack[0].find(l=>l.rpm===4100).src.buffer
  src.loop=true;gain.gain.value=0
  src.connect(gain).connect(pan).connect(out);src.start(0,src.buffer.duration*(i+.5)/5)
  return (level,speed,lr=0)=>{
   gain.gain.setTargetAtTime(level*.55,ac.currentTime,.06)
   pan.pan.setTargetAtTime(lr,ac.currentTime,.06)
   src.playbackRate.setTargetAtTime(speed,ac.currentTime,.08)
  }
 }
 return update
}
