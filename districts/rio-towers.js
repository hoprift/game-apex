const ivory=0xfff4da,glass=0x256277,ink=0x19354c,gold=0xffc225,signs=[-1,1]
function varanda(put,x,y,z,i,close,place){
 const tint=[ivory,0xf2cec1,0xc9f0e2,0xe4ddbb,0x8bc4ce][i%5]
 const floors=7+i%14,h=4*floors,w=16+i%4
 const pane=[0x287a98,glass,0x3e91a4,0x528698][i%4]
 put(pane,x,y+h/2-1.5,z,w,h+3,18)
 put(tint,x,y+h,z,w+1,.65,19)
 put(ivory,x+1,y+h+1.8,z+2,w*.56,3.6,10)
 put(tint,x,y+h*.5,z,4,h,18.3)
 put(tint,x,y+h*.5,z,w+.3,h,3)
 for(let f=1;f<floors;f+=close?1:2)put(tint,x,y+4*f,z,w+1.4,close?.8:2,18.7)
 if(!close)return
 for(const s of signs){
  for(const k of [-7,-3.6,3.6,7])put(tint,x+s*w/2,y+h/2,z+k,.34,h,.36)
  put(ink,x+s*w/2,y+2,z,.49,4,11)
  put(i%2?0x13bdad:gold,x+s*w/2,y+4,z,4,.34,13)
  put(tint,x+s*(w/2-1),y+h/2,z,1,h,18.6)
  // Recessed entrances alternate with projecting, stacked balconies.
  for(const k of [-4,0,4])put(ivory,x+s*(w/2+.4),y+2,z+k,.18,4,.16)
  if(i%3!==0){
   const offset=i%2?4:-4
   for(let f=1;f<floors;f++){
    if(place?.('Rio Varanda Bay',x+s*(w/2+1),y+4*f-.2,z+offset,s*Math.PI/2,1,.92,1))continue
    put(ivory,x+s*(w/2+1),y+4*f,z+offset,2.4,.4,7.8)
    put(i%2?0x49b8b2:0xe37f65,x+s*(w/2+2.06),y+4*f+.68,z+offset,.23,.96,7.7)
   }
  }
  if(i%3===0){
   put(tint,x+s*(w/2+.35),y+h/2,z+5.4,1,h,4)
   for(let j=0;j<7;j++)put(j%2?ivory:gold,x+s*(w/2+1.91),y+3.68,z+j*1.8-5.4,.23,.5,1.8)
  }
 }
 if(i%3===0)put(ink,x,y+h+6,z,.21,7,.21)
}


// All towers occupy one 24 m lot. Distant variants retain roof profiles
// and major divisions without the individual slats or balcony railings.
export function tower(put,x,y,z,i,close,style,place){
 if(style===0)return varanda(put,x,y,z,i,close,place)
 const step=close?1:2
 function block(color,u,v,w,width,height,depth,yaw=0,kind='box',tilt=0){
  put(color,x+u,y+v,z+w,width,height,depth,yaw,kind,tilt)
 }
 const ring=(color,v,width,height,depth)=>block(color,0,v,0,width,height,depth,0,'cylinder')
 const pick=colors=>colors[i%colors.length]
 const line=pick([ivory,0xd1e4dc,0xf5cba5,0xdde8f7])
 const ocean=pick([0x287a98,0x208586,0x365782,0x299eab,0x397298])
 const floors=10+i%9,H=4*floors
 // Complete models include their own lobby, skybridges and roof ornaments.
 const profiles=[
  ['Rio Panorama Spire',H+21,85.45],['Rio Deco Palace',H*.65+26,59.51],
  ['Rio Twin Link',H+22,70],['Rio Hanging Gardens',9.68+4*(8+i%6),45.64],
  ['Rio Coral Fins',H+10.5,66.5],['Rio Brick Lofts',12.7+4*(6+i%6),44.94],
  ['Rio Sail Tower',H+35.4,83.56]
 ]
 const [name,height,base]=profiles[style-1]
 if(place?.(name,x,y,z,0,1,height/base,1))return
 // Lobby above a continuous plinth.
 block(ink,0,1.3,0,19,8.6,18)
 block(line,0,5.7,0,22,.86,21)
 if(close)for(const s of signs){
  for(const k of [-7,-2.5,2.5,7]){
   block(line,s*9.58,2.5,k,.48,5.5,.57)
   block(line,k,2.5,s*9.12,.57,5.5,.48)
  }
  block(ocean,s*10.4,3.8,0,2.52,.42,7)
 }
 if(style===1){
  // Rounded blue glass, recessed observation deck and a crown of fins.
  ring(ocean,H/2+6,19,H,17)
  for(let f=1;f<floors;f+=step)ring(f%4?line:ivory,6+4*f,f%4?19.5:21,.47,18)
  for(let k=0;k<10;k++){
   const a=k*Math.PI/5
   block(line,Math.sin(a)*9.46,H/2+6,Math.cos(a)*8.46,.38,H,.38,a)
  }
  ring(line,H+6,21,1.4,19)
  ring(ink,H+8,15,4,13)
  ring(ivory,H+10.2,21,.75,19)
  ring(ocean,H+11.5,9,2,8)
  block(ink,0,H+16,0,.24,10,.24)
 }else if(style===2){
  // Stepped Art Deco hotel, bronze mullions and twin roof crowns.
  const stone=pick([0xffc480,0xf5a194,0xeccf98,0xfde8ca])
  const h=H*.65
  for(let k=0;k<4;k++){
   const w=20-4*k,v=k===0?6:6+h+5*(k-1),rise=k?5:h
   block(stone,0,v+rise/2,0,w,rise,w)
   block(ivory,0,v+rise,0,w+.8,.7,w+.8)
   for(const s of signs)for(let j=-w/2+2;j<=w/2-2;j+=close?4:8){
    block(0x384554,j,v+rise/2,s*w/2,2,rise-.85,.27)
    block(0x384554,s*w/2,v+rise/2,j,.27,rise-.85,2)
   }
  }
  for(const s of signs){
   block(gold,s*2.7,h+23,0,1,6,1)
   block(0xbf673a,0,h/2+6,s*10.42,2,h+2,.98)
   block(0xbf673a,s*10.42,h/2+6,0,.98,h+2,2)
  }
  if(close)for(let f=8;f<h+5;f+=3.4)block(stone,0,f,0,20.36,1.25,20.36)
 }else if(style===3){
  // Two offset shafts with a pair of glazed skybridges.
  for(const s of signs){
   const rise=H+(s>0?14:0)
   block(s>0?ocean:0x344163,s*6.2,6+rise/2,s*1.1,8.6,rise,15.4)
   block(line,s*10.5,6+rise/2,s*1.1,.81,rise,4.2)
   block(line,s*6.2,6+rise,s*1.1,9.4,.85,16.3)
   block(ink,s*6.2,7+rise,s*1.1,6,2,9)
   for(let f=4;f<rise;f+=step*4)block(0x9acae3,s*6.2,6+f,s*1.1,8.91,.37,15.8)
  }
  for(const f of [.4,.8]){
   block(ink,0,H*f+6,0,6,4.2,8)
   for(const s of signs)block(0xfaa443,0,H*f+6+s*2,0,6,.45,8.5)
  }
 }else if(style===4){
  // Tiered tropical apartments. Planter strips turn a different corner
  // on each level and the top floor leaves room for a small pergola.
  const rise=8+i%6
  for(let n=0;n<4;n++){
   const side=n%2?1:-1,w=19-2*n,v=6+n*rise
   block(0x426861,0,v+rise/2,0,w,rise,w)
   block(0xdfaa76,side*w/2,v+rise/2,0,.55,rise,w*.51)
   for(let j=0;j<rise;j+=4*step)block(line,0,v+j,0,w+2.6,.68,w+2.6)
   block(line,0,v+rise,0,w+2.6,.62,w+2.6)
   block(0x478643,(w/2+.24)*side,v+rise+.63,0,1.43,1.07,w)
   block(0x72ad48,0,v+rise+.63,-(w/2+.24)*side,w,1.07,1.43)
   if(close)for(const s of signs)block(0x337541,s*w*.42,v+rise+1,-(w/2+.28)*side,2.5,2.5,2.5,0,'tree')
  }
  for(const s of signs)block(0x905e41,s*4,7.6+4*rise,0,.53,3.4,8)
  for(let k=-4;k<=4;k+=2)block(line,0,9.5+4*rise,k,11,.36,.95)
 }else if(style===5){
  // Deep, brightly painted vertical sun screens against a dark curtain wall.
  const paint=pick([0xf0634f,0xe4922b,0x23aab3,0xdb687e,0x50ac89])
  block(ink,0,6+H/2,0,16,H,16)
  for(let f=4;f<H;f+=4*step)block(ocean,0,6+f,0,16.5,.61,16.5)
  for(const s of signs)for(let k=-7;k<=7;k+=step*2){
   block(paint,s*9,6+H/2,k,3,H,.52,.33)
   block(line,k,6+H/2,s*9,.52,H,3,-.33)
  }
  block(line,0,H+6,0,22,1.53,22)
  block(paint,0,H+8,0,17,3,11)
  for(let k=-2;k<=2;k++)block(ink,k*3.2,H+10,0,2.6,1,6)
 }else if(style===6){
  const brick=pick([0xb85439,0xd88755,0xa54841,0xb97156]),h=4*(6+i%6)
  block(brick,0,6+h/2,0,19,h,18)
  for(let f=8;f<6+h;f+=4*step){
   block(ink,0,f,0,19.22,2.48,18.22)
   if(close)for(const s of signs){
    block(ivory,s*10.31,f-1.2,0,2,.22,6.6)
    block(ink,s*11.21,f-.61,0,.17,.97,6.6)
   }
  }
  for(const s of signs)for(let k=-8;k<=8;k+=4){
   block(brick,k,6+h/2,s*9,.95,h,.7)
   block(brick,s*9.5,6+h/2,k,.7,h,.95)
  }
  block(ink,0,6+h,0,21,.82,20)
  block(brick,-4,8+h,0,8,4,12)
  for(const s of signs)block(0x8e452c,5,9.2+h,s*5,1.2,7,1.4)
 }else{
  // Discrete setbacks form a sweeping sail around the slender service core.
  const height=H+16
  block(ivory,6,6+height/2,-6,5,height,7)
  const count=height/4
  for(let f=0;f<count;f++){
   const u=f/count,w=18-14*u*u
   block(ocean,8-w/2,8+4*f,0,w,4,16)
   block(line,8-w/2,6+4*f,0,w+1,.48,17)
   block(0xbdeff2,8-w,8+4*f,0,1.25,4,16.8)
  }
  block(ink,6,height+12,-6,.43,14,.43)
  block(gold,6,height+19,-6,.61,.8,.61)
 }
}
