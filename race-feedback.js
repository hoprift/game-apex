// The minimap texture is reduced to 95–280 CSS pixels on screen. Offset
// overlapping markers as a group, keeping the player's true location fixed.
export function drawMarkers(ctx,mapXY,bots,player){
 const [px,py]=mapXY(player.position)
 const used=[[px,py]]
 const field=bots.filter(b=>!b.gone)
 for(const b of field){
  const [x,y]=mapXY(b.mesh.position)
  let dx=x,dy=y
  for(let i=0;i<16&&used.some(([a,c])=>(a-dx)**2+(c-dy)**2<24**2);i++){
   const angle=i*Math.PI/4
   const radius=i<8?29:44
   dx=Math.max(13,Math.min(387,x+radius*Math.cos(angle)))
   dy=Math.max(13,Math.min(217,y+radius*Math.sin(angle)))
  }
  used.push([dx,dy])
  if(dx!==x||dy!==y){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(dx,dy)
   ctx.lineWidth=3;ctx.strokeStyle='#07162c';ctx.stroke()
  }
  ctx.beginPath();ctx.arc(dx,dy,10,0,Math.PI*2)
  ctx.fillStyle='#ffda47';ctx.fill()
  ctx.lineWidth=4;ctx.strokeStyle='#07162c';ctx.stroke()
 }
 ctx.beginPath()
 ctx.moveTo(px,py-18);ctx.lineTo(px+17,py);ctx.lineTo(px,py+18);ctx.lineTo(px-17,py);ctx.closePath()
 ctx.fillStyle='#ff1a68';ctx.fill()
 ctx.lineWidth=8;ctx.strokeStyle='#07162c';ctx.stroke()
 ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke()
}

const awards={
 launch:['PERFEKTER START','PERFECT START','STARTBOOST','LAUNCH BOOST'],
 drift:['PERFEKTER DRIFT','PERFECT DRIFT','DRIFT-TURBO','DRIFT BOOST'],
 perfectLanding:['PERFEKTE LANDUNG','PERFECT LANDING','NITRO +16 %','NITRO +16%'],
 line:['IDEALLINIE','PERFECT LINE','NITRO +14 %','NITRO +14%']
}

export function perfectAction(event,value){
 if(!Object.hasOwn(awards,event)||event==='drift'&&!value)return
 const panel=document.getElementById('perfectAction')
 const i=document.documentElement.lang==='en'?1:0
 const reward=document.createElement('small')
 reward.textContent=awards[event][i+2]
 panel.replaceChildren('★  '+awards[event][i],reward)
 panel.hidden=false
 for(const animation of panel.getAnimations())animation.cancel()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const animation=panel.animate([
  {opacity:0,translate:reduced?'none':'0 14px'},
  {opacity:1,translate:'none',offset:.12},
  {opacity:1,translate:'none',offset:.76},
  {opacity:0,translate:reduced?'none':'0 -9px'}
 ],1350)
 animation.onfinish=()=>{panel.hidden=true}
}
