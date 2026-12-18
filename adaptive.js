import {frameBudget} from '@kern/runtime'
// Sample animation callbacks before frame limiting. In particular, a 30 FPS
// cap on a 60 Hz monitor must not look like GPU overload.
export function bufferScale(scale,base){
 // Shed distant detail and effects first. Keep Low's full scaling range.
 return base<1?base*scale:Math.max(.9,scale)
}
export function adaptiveResolution(renderer,pause,budget=()=>1,goal=()=>60){
 let lost=false,scale=1,previousMode,previousCap
 const notice=document.createElement('div')
 notice.setAttribute('role','status')
 notice.style.cssText='position:fixed;inset:0;z-index:9999;background:#071025;color:white;padding:40vh 10vw;text-align:center'
 notice.hidden=true
 document.body.append(notice)
 const {sample,reset}=frameBudget()
 function resize(){
  const maximum=Math.min(devicePixelRatio,1.65)
  renderer.setDrawingBufferSize(innerWidth,innerHeight,maximum*bufferScale(scale,budget()))
 }
 renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  lost=true
  pause()
  notice.textContent=document.documentElement.lang==='en'?'Restoring graphics…':'Grafik wird wiederhergestellt…'
  notice.hidden=false
 })
 // Three restores its internal GL state before this listener runs. Preserve
 // the race, input bindings and scene graph; GPU resources re-upload on draw.
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  lost=false
  notice.hidden=true
  renderer.resetState()
  resize()
  reset()
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause()
  reset()
 })
 return {
  get effectScale(){return scale*budget()},
  get available(){return !lost&&!document.hidden},
  resize,
  update(now,cap,mode){
   if(!this.available||mode==='paused')return
   if(mode!==previousMode||cap!==previousCap){
    previousMode=mode;previousCap=cap;reset()
   }
   const next=sample(now,Math.min(goal(),cap||Infinity))
   if(Math.abs(next-scale)>.01){
    const base=budget()
    const changed=bufferScale(scale,base)!==bufferScale(next,base)
    scale=next
    if(changed)resize()
   }
  }
 }
}
