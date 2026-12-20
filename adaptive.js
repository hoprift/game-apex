import {graphicsController,graphicsContext} from '@kern/runtime'
// Sample animation callbacks before frame limiting. In particular, a 30 FPS
// cap on a 60 Hz monitor must not look like GPU overload.
export function bufferScale(scale,base){
 // Shed distant detail and effects first. Keep Low's full scaling range.
 return base<1?base*scale:Math.max(.9,scale)
}
export function adaptiveResolution(renderer,pause,budget=()=>1,goal=()=>60){
 let scale=1
 const notice=document.createElement('div')
 notice.setAttribute('role','status')
 notice.style.cssText='position:fixed;inset:0;z-index:9999;background:#071025;color:white;padding:40vh 10vw;text-align:center'
 notice.hidden=true
 document.body.append(notice)
 const {sample,reset,ratio}=graphicsController(1.65)
 function resize(){
  const maximum=ratio(1)
  renderer.setDrawingBufferSize(innerWidth,innerHeight,maximum*bufferScale(scale,budget()))
 }
 const context=graphicsContext(renderer.domElement,()=>{
  pause()
  notice.textContent=document.documentElement.lang==='en'?'Restoring graphics…':'Grafik wird wiederhergestellt…'
  notice.hidden=false
 },()=>{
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
  get available(){return context.available&&!document.hidden},
  resize,
  update(now,cap,mode){
   if(!this.available||mode==='paused')return
   const next=sample(now,goal(),cap,mode)
   if(Math.abs(next-scale)>.01){
    const base=budget()
    const changed=bufferScale(scale,base)!==bufferScale(next,base)
    scale=next
    if(changed)resize()
   }
  }
 }
}
