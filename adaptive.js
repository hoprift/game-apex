import {graphicsController,graphicsContext,adaptiveBufferScale as bufferScale,adaptiveResolutionState} from '@kern/runtime'
// Sample animation callbacks before frame limiting. In particular, a 30 FPS
// cap on a 60 Hz monitor must not look like GPU overload.
export {bufferScale}
export function adaptiveResolution(renderer,pause,budget=()=>1,goal=()=>60){
 const state=adaptiveResolutionState()
 const notice=document.createElement('div')
 notice.setAttribute('role','status')
 notice.style.cssText='position:fixed;inset:0;z-index:9999;background:#071025;color:white;padding:40vh 10vw;text-align:center'
 notice.hidden=true
 document.body.append(notice)
 const {sample,reset,ratio}=graphicsController(1.65)
 function resize(){
  const maximum=ratio(1)
  renderer.setDrawingBufferSize(innerWidth,innerHeight,maximum*bufferScale(state.scale,budget()))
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
  get effectScale(){return state.scale*budget()},
  get available(){return context.available&&!document.hidden},
  resize,
  update(now,cap,mode){
   if(!this.available||mode==='paused')return
   if(state.update(sample(now,goal(),cap,mode),budget()))resize()
  }
 }
}
