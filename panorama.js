import {themesById,hex} from './expansion-colors.js'
import {earth} from './earth.js'
// Sky, twilight, horizon, distant hills, silhouette, deck and lighting.
const palettes={
 ...Object.fromEntries(Object.entries(themesById).map(([id,t])=>[id,[t.sky[0],t.sky[2],t.sky[4],hex(t.ground),hex(t.back),hex(t.road),hex(t.light)]])),
 sole:['#153d86','#26accf','#ffe4b1','#94a992','#295662','#374658','#ffae43'],
 moon:['#02040f','#080c24','#414867','#797f99','#464d66','#21263d','#5dfcff'],
 coast2:['#121447','#9045b8','#ff8973','#a0478e','#241b58','#34235b','#85f9ff'],
 alpine:['#081553','#247bc3','#cafaff','#71b4dd','#4266a1','#173763','#83ffff'],
 mesa:['#41215e','#f25949','#ffc463','#cb5031','#802c40','#401b39','#ffbb62'],
 port:['#060d29','#252669','#ca56a6','#493a88','#101934','#142549','#52efff'],
 dubai:['#482067','#ed6c6d','#ffdf84','#cc6081','#512953','#372045','#ffcd88'],
 sakura:['#362768','#cd6cb1','#ffd7b1','#b4598a','#6e417f','#371d47','#ff9dcd'],
 lava:['#170d31','#812237','#ff4212','#ac382a','#34132b','#281329','#ff9329'],
 hawaii:['#05306c','#00a6cf','#afffe4','#169da3','#087184','#08364f','#49ffdf'],
 savanna:['#591a48','#e34634','#ffe466','#d26830','#8c3530','#351b2b','#ffca53']
}

// One texture for the podium and the surrounding ground, redrawn only on map changes.
export function paintSurface(canvas,id){
 const c=canvas.getContext('2d'),accent=palettes[id][6]
 const base={
  sole:'#bc8456',
  coast2:'#624563',port:'#33405a',dubai:'#a37566',sakura:'#704658',
  alpine:'#85b5d5',mesa:'#aa5340',lava:'#362531',hawaii:'#ceab73',
  savanna:'#a15e37',moon:'#646a80'
 }[id]??hex(themesById[id].ground)
 let seed=873
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 c.fillStyle=base;c.fillRect(0,0,512,512)
 function line(color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
 }
 function spot(color,x,y,r,b=r,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,b,angle,0,Math.PI*2);c.fill()
 }
 if(['coast2','port','dubai','sakura'].includes(id)){
  const plank=id==='coast2'||id==='sakura'
  const size=plank?32:128
  for(let y=0;y<512;y+=size){
   line('#0005',2,0,y,512,y)
   line('#fff2',1,0,y+2,512,y+2)
   for(let x=plank?y*3%256:0;x<512;x+=plank?256:128){
    line('#0004',2,x,y,x,y+size)
    if(id==='port')for(const s of [9,119])spot('#ffffff45',x+s,y+9,3)
   }
  }
 }
 if(id==='lava'||id==='alpine'){
  const lava=id==='lava'
  for(let i=0;i<11;i++){
   let x=rand()*512,y=rand()*512
   const path=[x,y]
   for(let j=0;j<6;j++)path.push(x+=(rand()-.5)*95,y+=rand()*62)
   line(lava?'#ff3e2040':'#46719255',9,...path)
   line(lava?accent:'#e5ffff',2,...path)
  }
 }
 if(id==='moon')for(let i=0;i<45;i++){
  const r=3+rand()**3*25,x=r+rand()*(512-2*r),y=r+rand()*(512-2*r)
  spot('#cdd4f055',x,y,r)
  spot('#252b485e',x,y-r*.16,r*.92,r*.86)
 }
 if(['hawaii','savanna','mesa'].includes(id))for(let i=0;i<95;i++){
  const x=rand()*512,y=rand()*512
  line('#ffe6ae35',2,x,y,x+18,y-4,x+37,y-3,x+56,y+2)
  if(id==='savanna')line('#65361988',2,x-4,y-8,x,y,x+5,y-10)
  if(id==='mesa')spot('#68273870',x,y,rand()*8,3)
 }
 for(let i=0;i<12000;i++){
  c.fillStyle=i%2?'#ffffff19':'#0000001c'
  c.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2)
 }
 if(id==='sakura')for(let i=0;i<135;i++)spot(i%3?accent:'#ffdee9',rand()*512,rand()*512,5,2,rand()*Math.PI)
 return accent
}

// A screen-sized painted panorama keeps the horizon fixed as the lineup grows.
export function paintPanorama(canvas,w,h,skyHeight,id,surface){
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 let seed=339
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function fill(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  fill(g,x-r,y-r,2*r,2*r)
 }
 function palm(x,y,size,lean){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(lean)
  c.fillStyle='#101233'
  c.beginPath();c.moveTo(-.036,0);c.quadraticCurveTo(-.06,-.55,0,-1)
  c.lineTo(.027,-1);c.quadraticCurveTo(-.015,-.55,.04,0);c.fill()
  c.translate(.01,-.99)
  for(const s of [-1,1])for(let i=0;i<6;i++){
   c.save();c.scale(s,1);c.rotate(i*.42-1.42+rand()*.2)
   const a=.43+rand()*.31
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(a*.57,-.22,a,.12)
   for(let j=11;j>0;j--){
    const t=j/12,b=.12*t*t-.29*t*(1-t)
    c.lineTo(t*a,b+.065*(1-t));c.lineTo(t*a-.014,b-.02)
   }
   c.fill();c.restore()
  }
  c.restore()
 }
 const deck=Math.max(1,skyHeight*.505)
 // Work in a fixed vertical range so landmarks scale with the available sky.
 const scale=deck/500,W=w/scale
 c.save();c.scale(scale,scale)
 function poly(color,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.fillStyle=color;c.fill()
 }
 function oval(color,x,y,a,b=a){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
 }
 function gradient(width,y,end,...colors){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  fill(g,0,y,width,end-y)
 }
 const [top,mid,horizon,far,near,floor,accent]=palettes[id]
 const urban=['coast2','port','dubai'].includes(id)
 const night=id==='port'||id==='coast2'
 const dry=id==='mesa'||id==='savanna'
 const sun=W*(id==='lava'||id==='sakura'?.32:.68)
 const r=Math.min(W*.14,id==='port'?65:122)
 gradient(W,0,425,top,mid,horizon)
 if(id==='moon'){
  for(let i=0;i<650;i++)oval('#ffffffbd',rand()*W,rand()*390,rand()*1.6)
  earth(c,sun,205,r)
 }else{
 glow(sun,288,r*2.6,horizon+'cc')
 if(night)for(let i=0;i<280;i++)oval('#ffffff99',rand()*W,rand()*300,rand()*1.7)
 for(let i=0;i<55;i++){
  const x=rand()*W,y=110+rand()*280
  for(let j=0;j<4;j++)oval('#fff1dd20',x+rand()*90,y+rand()*21,rand()*124,rand()*5)
 }
 if(id!=='lava'){
  c.save();c.beginPath();c.arc(sun,288,r,0,Math.PI*2);c.clip()
  gradient(W,288-r,288+r,'#ffffef',id==='port'?'#9aeaff':horizon)
  if(id==='coast2')for(let i=0;i<8;i++)fill(mid,sun-r,288+i*r*.13,r*2,2+i*1.6)
  c.restore()
 }
 }
 for(let layer=0;layer<3;layer++){
  const color=[far,near,floor][layer]
  const height=(id==='alpine'?225:id==='hawaii'?152:83)*(1-layer*.26)
  const ridge=[0,426]
  for(let x=0;x<W+32;x+=32){
   const y=420-height*(.63+.29*Math.sin(x/118+layer*4)+rand()*.28)
   ridge.push(x,y)
  }
  poly(color,...ridge,W,426)
 }
 if(urban){
  for(let x=0;x<W;){
   const a=14+rand()*35,b=25+rand()**2*125,y=425-b
   fill(near,x,y,a,b)
   if(rand()<.4)fill(near,x+a*.55,y-24,2,25)
   fill(rand()<.5?accent:horizon,x,y,a,2)
   for(let j=y+8;j<425;j+=9)for(let k=x+4;k<x+a-3;k+=7)
    if(rand()<.38)fill(rand()<.5?accent:horizon,k,j,3,4)
   x+=a+rand()*5
  }
 }
 if(id==='dubai'){
  const x=W*.29
  fill(near,x-2,52,4,370)
  for(let i=0;i<10;i++){
   const a=6+i*5,y=109+31*i
   fill(near,x-a,y,2*a,425-y)
   fill(accent,x+a-4,y,4,34)
   for(let j=0;j<4;j++)fill(horizon,x-a,y+j*8,2*a,1.5)
  }
  const s=W*.8
  c.fillStyle=near;c.beginPath();c.moveTo(s,202);c.quadraticCurveTo(s+117,306,s+76,425);c.lineTo(s,425);c.fill()
  fill(accent,s,186,6,239)
  poly(accent,s,208,s+77,413,s+69,413)
 }
 if(id==='port')for(const [x,a] of [[W*.22,1],[W*.81,.72]]){
  c.save();c.translate(x,425);c.scale(a,a)
  for(const s of [-1,1])poly(near,s*83,0,s*62,0,s*12,-155,s*30,-155)
  fill(near,-105,-165,315,14);fill(near,-19,-245,20,90)
  poly(near,-15,-245,205,-165,192,-165,-15,-240,-94,-165,-101,-165)
  fill(accent,-105,-166,315,3);fill(near,140,-155,3,82);fill('#ff7846',104,-79,74,30)
  glow(-10,-245,25,'#ff3157');oval('#fffade',-10,-245,4);c.restore()
 }
 if(id==='alpine'||id==='sakura'||id==='lava'){
  const x=W*(id==='alpine'?.27:.65),y=id==='alpine'?80:136
  const a=id==='lava'?73:12
  poly(near,x-485,425,x-181,y+155,x-a,y,x+a,y,x+170,y+144,x+487,425)
  if(id==='lava'){
   glow(x,y,300,'#ff4600')
   oval('#fff492',x,y,78,8)
   for(let i=0;i<12;i++){
    let u=x+(rand()-.5)*140
    for(let v=y;v<425;v+=25){
     const next=u+(u<x?-1:1)*rand()*24
     poly(i%2?accent:horizon,u,v,u+6,v,next+4,v+26,next,v+26)
     u=next
    }
   }
  }else{
   poly('#fff8fa',x-147,y+124,x-a,y,x+a,y,x+151,y+127,x+69,y+87,x+81,y+118,x+14,y+78,x-33,y+141,x-39,y+84)
   poly('#bcd5ef',x-a,y,x+14,y+78,x-33,y+141,x-39,y+84,x-147,y+124)
  }
 }
 if(id==='mesa')for(const [x,a,b] of [[W*.19,102,244],[W*.36,42,180],[W*.86,88,212]]){
  const y=425-b
  poly(near,x-a*2,425,x-a,y+109,x-a*.88,y+19,x-a*.64,y+17,x-a*.6,y,x+a*.7,y,x+a,y+132,x+a*2,425)
  poly('#ed7240',x+a*.7,y,x+a,y+132,x+a*2,425,x+a*.6,425,x+a*.34,y+32,x+a*.34,y)
  for(let j=0;j<6;j++)fill('#ff996535',x-a*.68,y+43+j*14,a*1.5,rand()*8)
 }
 gradient(W,425,500,dry?far:horizon,near,floor)
 for(let i=0;i<1050;i++){
  const x=rand()*W,y=425+rand()*75
  fill(Math.abs(x-sun)<r*rand()?'#fffbd885':accent+'40',x,y,rand()*48,rand()*3)
 }
 for(const side of [-1,1]){
  c.save();c.translate(side===1?0:W,500);c.scale(side*Math.min(1,W/1000),1)
  const span=Math.max(W,1000)
  if(['coast2','hawaii','dubai'].includes(id)){
   palm(span*.025,0,346,.14);palm(span*.115,0,209,-.035)
  }
  if(id==='alpine')for(let i=0;i<22;i++){
   const x=rand()*span*.26,a=(.32+rand()*.7)*(1-x/span*3)
   for(let j=0;j<4;j++){
    const b=a*(35+j*15),y=-a*(299-j*55)
    poly('#0c2747',x,y,x-b,y+a*140,x+b,y+a*140)
   }
  }
  if(id==='mesa')for(const [x,b] of [[span*.06,189],[span*.15,95]]){
   fill(floor,x,-b,18,b)
   for(const s of [-1,1]){
    const y=-b*(s>0?.66:.51)
    fill(floor,x+3+s*31,y,12,53);fill(floor,x+9+Math.min(0,s*31),y+41,35,12)
   }
  }
  if(id==='savanna')for(const [x,b] of [[span*.1,265],[span*.26,144]]){
   poly(floor,x-16,0,x+7,-b*.61,x-70,-b,x+21,-b*.69,x+105,-b,x+28,-b*.58,x+14,0)
   for(let i=0;i<57;i++)oval(floor,x+(rand()-.45)*b*1.31,-b+rand()*55,24+rand()*60,15+rand()*19)
  }
  if(id==='sakura'){
   poly(floor,0,0,42,-196,0,-332,90,-230,252,-320,92,-176,54,0)
   for(let i=0;i<230;i++){
    const x=rand()*330,y=-305+rand()*130-x*.25
    oval(['#9d356b','#ed6298','#ffacca','#ffe1ec'][Math.floor(i/58)],x,y-i*.37,rand()*37+6)
   }
  }
  c.restore()
 }
 if(id==='sakura'){
  const x=W*.29
  for(const s of [-1,1])fill('#bb2146',x+s*67-9,301,18,181)
  fill('#bb2146',x-105,336,210,12);fill('#eb3848',x-113,293,226,16)
  poly(floor,x-137,276,x,288,x+137,276,x+120,298,x-120,298)
 }
 if(['lava','alpine','sakura'].includes(id))for(let i=0;i<155;i++)
  oval(id==='lava'?'#ffbf57':id==='alpine'?'#ffffffaa':'#ffb4db',rand()*W,rand()*500,rand()*5,2)
 c.restore()
 c.save()
 c.translate(w/2,deck)
 c.scale(h/620,h/2100)
 fill(c.createPattern(surface,'repeat'),-310*w/h,0,620*w/h,2100)
 c.restore()
 gradient(w,deck,h,floor+'bb',floor+'68','#080916c9','#080916fa')
 glow(w*.2,deck,h*.4,accent+'32');glow(w*.81,deck,h*.43,horizon+'40')
}

