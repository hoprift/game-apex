// Sample animation callbacks before frame limiting. In particular, a 30 FPS
// cap on a 60 Hz monitor must not look like GPU overload.
export function adaptiveResolution(renderer,pause,budget=()=>1){
 let lost=false,last=0,frames=0,span=0,headroom=0,scale=1,previousMode,previousCap
 const notice=document.createElement('div')
 notice.setAttribute('role','status')
 notice.style.cssText='position:fixed;inset:0;z-index:9999;background:#071025;color:white;padding:40vh 10vw;text-align:center'
 notice.hidden=true
 document.body.append(notice)
 function reset(){
  last=frames=span=headroom=0
 }
 function resize(){
  const maximum=Math.min(devicePixelRatio,1.65)
  renderer.setDrawingBufferSize(innerWidth,innerHeight,maximum*scale*budget())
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
   const elapsed=now-last
   last=now
   if(elapsed<=0||elapsed>250)return
   span+=elapsed
   frames++
   if(span<1800)return
   const fps=1000*frames/span
   const target=Math.min(60,cap||60)
   span=frames=0
   headroom=fps>=target*.97?headroom+1:0
   const next=fps<target*.84?Math.max(.6,scale-.1):
    headroom>=3?Math.min(1,scale+.05):scale
   if(Math.abs(next-scale)>.01){
    scale=next
    resize()
    reset()
   }
  }
 }
}
