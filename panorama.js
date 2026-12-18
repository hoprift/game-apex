import {themesById,hex} from './expansion-colors.js'
import {earth} from './earth.js'

// Zenith, low sky, haze, stage lights. Expansion skies use the race colours.
const skies={
 ...Object.fromEntries(Object.entries(themesById).map(([id,t])=>[id,[t.sky[0],t.sky[2],t.sky[4],hex(t.light)]])),
 sole:['#133679','#36b9e5','#fff2c9','#ffb33e'],
 moon:['#030519','#121538','#646baa','#5dfcff'],
 coast2:['#1b104a','#953abb','#ff926e','#55faff'],
 alpine:['#153382','#4eb9ee','#e8faff','#73eeff'],
 mesa:['#572056','#f7684d','#ffcb71','#ffb833'],
 port:['#060d29','#333184','#e166ac','#52efff'],
 dubai:['#512574','#f07a72','#ffe38b','#ffbe55'],
 sakura:['#462970','#dc78ac','#ffd7b1','#ff85c6'],
 lava:['#170d31','#812237','#ff591f','#ff7424'],
 hawaii:['#094591','#00b9d1','#cdffef','#36ffce'],
 savanna:['#591a48','#ec6337','#ffe466','#ffd038']
}

export function lobbySky(id){
 const [top,mid,haze,accent]=skies[id]
 return {top,mid,haze,accent}
}

export function paintPanorama(canvas,w,h,skyHeight,id){
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 const {top,mid,haze,accent}=lobbySky(id)
 const night=['moon','port','vegas','coast2'].includes(id)
 const water=id==='atlantis'
 const height=skyHeight
 let seed=339+id.charCodeAt(0)
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function gradient(y,end,colors){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach(([at,col])=>g.addColorStop(at,col))
  c.fillStyle=g;c.fillRect(0,y,w,end-y)
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function facet(color,...coords){
  c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.fillStyle=color;c.fill()
 }
 gradient(0,height,[[0,top],[.58,mid],[1,haze]])
 gradient(height-1,h,[[0,haze],[.22,'#425068'],[1,'#0c1022']])
 const left=['moon','dubai','vegas','cairo','atlantis','sakura'].includes(id)
 const x=w*(left?.38:.63),y=height*(id==='moon'?.35:night?.4:.52)
 const r=Math.min(w*.112,height*(night?.143:.196))
 if(night||water||id==='lava'){
  for(let i=0;i<(id==='moon'?650:185);i++){
   const size=(.001+rand()**3*.005)*height
   c.fillStyle=id==='lava'?'#ffb251ad':'#e4faff9c'
   c.fillRect(rand()*w,rand()*height,size,size)
  }
 }
 if(water){
  for(let i=0;i<12;i++){
   const u=rand()*w
   facet('#b6fff819',u,0,u+w*rand()*.07,0,u-w*.09,height,u-w*.24,height)
  }
 }else if(id==='moon')earth(c,x,y,r*1.26)
 else if(id==='lava')glow(w*.24,height*.61,height*.53,'#ff6428cf')
 else{
  glow(x,y,r*3.2,night?'#ff90d888':'#ffeba1cb')
  c.save()
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  gradient(y-r,y+r,[[0,'#fffff6'],[1,id==='port'?'#9aeaff':haze]])
  if(['coast2','vegas'].includes(id))for(let i=0;i<7;i++){
   c.fillStyle=mid;c.fillRect(x-r,y+i*r*.14,r*2,r*(.016+.009*i))
  }
  c.restore()
 }
 // Long angular bands echo the faceted scenery while leaving the centre clear.
 if(!water&&id!=='moon'){
  for(let i=0;i<24;i++){
   const u=rand()*w,v=height*(.18+rand()*.59),a=height*(.11+rand()*.52),b=a*(.013+rand()*.046)
   facet(haze+'2a',u-a,v,u-.25*a,v-b,u+.12*a,v-b,u+.29*a,v-.4*b,u+a,v,u+.16*a,v+.22*b)
  }
 }
 // Keep the white HUD readable against bright daytime skies.
 gradient(0,height*.4,[[0,'#0b113966'],[1,'#0b113900']])
}
