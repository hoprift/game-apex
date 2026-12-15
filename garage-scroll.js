// Keep native scrolling for touch, trackpad and keyboard. On short screens
// the panel scrolls as a whole, otherwise only the options list moves.
export function garageScroll(panel,list){
 const rail=document.createElement('div'),thumb=document.createElement('div')
 rail.id='garageRail'
 rail.setAttribute('aria-hidden','true')
 rail.append(thumb)
 panel.append(rail)
 let host,travel,range,drag
 function position(){
  if(rail.hidden||!host)return
  rail.style.top=(host===panel?panel.scrollTop+9:list.offsetTop+3)+'px'
  thumb.style.transform='translateY('+travel*host.scrollTop/range+'px)'
 }
 function measure(){
  host=list.scrollHeight>list.clientHeight+1?list:panel
  range=host.scrollHeight-host.clientHeight
  rail.hidden=range<2||!host.clientHeight
  if(rail.hidden)return
  const height=host.clientHeight-(host===panel?18:6)
  const size=Math.max(24,height*host.clientHeight/host.scrollHeight)
  travel=height-size
  rail.style.height=height+'px'
  thumb.style.height=size+'px'
  position()
 }
 rail.onpointerdown=e=>{
  if(e.button!==0||travel<=0)return
  e.preventDefault()
  const top=rail.getBoundingClientRect().top
  const grab=e.target===thumb?e.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2
  drag=top+grab
  rail.setPointerCapture(e.pointerId)
  rail.onpointermove(e)
 }
 rail.onpointermove=e=>{
  if(drag!=null&&rail.hasPointerCapture(e.pointerId))host.scrollTop=(e.clientY-drag)*range/travel
 }
 rail.onlostpointercapture=()=>{drag=null}
 rail.onwheel=e=>{
  e.preventDefault()
  host.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1)
 }
 for(const element of [list,panel])element.addEventListener('scroll',position)
 const observer=new ResizeObserver(measure)
 for(const element of [panel,list,...list.children])observer.observe(element)
}
