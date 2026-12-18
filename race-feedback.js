// Choose the clearest corner around distance zero once per course.
export function placeFlag(samples){
 const [x,y]=samples[0]
 let best,clearance=-1
 for(const dy of [-1,1])for(const dx of [1,-1]){
  const cx=x+dx*20,cy=y+dy*36
  if(cx<23||cx>377||cy<18||cy>212)continue
  const gap=Math.min(...samples.map(([u,v])=>(cx-u)**2+(cy-v)**2))
  if(gap>clearance){
   clearance=gap
   best={x,y,cx,cy}
  }
 }
 return best
}

function drawFlag(ctx,{x,y,cx,cy}){
 ctx.beginPath()
 ctx.moveTo(x,y)
 ctx.lineTo(x,cy+Math.sign(cy-y)*15)
 ctx.lineWidth=8;ctx.strokeStyle='#07162c';ctx.stroke()
 ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke()
 ctx.fillStyle='#07162c'
 ctx.fillRect(cx-23,cy-18,46,36)
 ctx.fillStyle='#fff'
 for(let row=0;row<3;row++)for(let col=row%2;col<4;col+=2){
  ctx.fillRect(cx-20+col*10,cy-15+row*10,10,10)
 }
}

// Record exactly the segments painted on the map, including separate branches.
export function mapRoute(project){
 const segments=[]
 function trace(path){
  let last
  return {
   moveTo(x,y){
    path.moveTo(x,y)
    last=[x,y]
   },
   lineTo(x,y){
    path.lineTo(x,y)
    if(last){
     const [a,b]=last,dx=x-a,dy=y-b
     const squared=dx*dx+dy*dy
     if(squared)segments.push({a,b,dx,dy,squared})
    }
    last=[x,y]
   }
  }
 }
 function marker(position){
  const [x,y]=project(position)
  let best=Infinity,mx=x,my=y
  for(const {a,b,dx,dy,squared} of segments){
   const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/squared))
   const u=a+t*dx,v=b+t*dy
   const distance=(x-u)**2+(y-v)**2
   if(distance<best){
    best=distance
    mx=u;my=v
   }
  }
  return [mx,my]
 }
 return {trace,marker}
}

// Let close racers overlap. Draw the local player last so it stays visible.
export function drawMarkers(ctx,mapXY,bots,player,flag){
 const [px,py]=mapXY(player.position)
 if(flag)drawFlag(ctx,flag)
 for(const b of bots){
  if(b.gone)continue
  const [x,y]=mapXY(b.mesh.position)
  ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2)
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
