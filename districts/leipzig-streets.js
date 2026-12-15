import * as T from 'three'
import {point,halfWidth,narrowing,blocks,islandWidth} from '../route.js'

const stone=0xefd6a8,ivory=0xffefcf,ink=0x132d47,glass=0x265574,brass=0xffbf36
const tile=0xb04330,copper=0x23756c,blue=0x0873ae,sides=[-1,1]
const {sin,cos,PI}=Math

function frame(put,d){
 const {p,angle}=point(d)
 const local=(color,x,y,z,w,h,l,kind='box',turn=0,roll=0)=>{
  put(color,p.x+x*cos(angle)+z*sin(angle),p.y+y,p.z+z*cos(angle)-x*sin(angle),w,h,l,angle+turn,kind,roll)
 }
 return local
}
function vault(scene,put,sign,place){
 // The glass barrel roof and the shop windows climb with the old town.
 const panels=[],colors=[]
 const start=1952,end=2096
 const arch=(d,k)=>{
  const t=k*PI/12
  const p=point(d,13*cos(t)).p
  p.y+=10.5+7*sin(t)
  return p
 }
 function pane(a,b,c,d,paint){
  const color=new T.Color(paint)
  for(const p of [a,b,c,a,c,d]){
   panels.push(p.x,p.y,p.z)
   colors.push(color.r,color.g,color.b)
  }
 }
 function beam(a,b,w,color){
  const v=b.clone().sub(a),m=a.clone().lerp(b,.5)
  put(color,m.x,m.y,m.z,v.length()+.045,w,w,Math.atan2(-v.z,v.x),'box',Math.atan2(v.y,Math.hypot(v.x,v.z)))
 }
 for(let d=start,i=0;d<=end;d+=8,i++){
  const b=frame(put,d)
  for(let k=0;k<12;k++){
   const a=arch(d,k),u=arch(d,k+1)
   beam(a,u,.32,ink)
   if(d<end){
    const v=arch(d+8,k)
    pane(a,u,arch(d+8,k+1),v,(k+i)%2?0xa9dce1:0x84bfd3)
    beam(a,v,.17,0x405e60)
   }
  }
  for(const s of sides){
   const {p,angle}=point(d,s*12.98)
   b(stone,s*18,6,0,9.3,25,10)
   if(!place('Passage Shopfront',p.x,p.y-.5,p.z,angle-s*PI/2)){
    b(ink,s*13.28,5,0,.32,11,9)
    b(copper,s*13.05,6.45,0,.55,.65,9)
    b(brass,s*12.98,5.92,0,.62,.18,9)
    b(ivory,s*12.55,5,0,.73,11,.95,'cylinder')
    for(const y of [.5,5.6,10.45])b(stone,s*12.55,y,0,1.34,.73,1.34)
    for(const z of [-2,2]){
     b(glass,s*13,8.35,z,.51,2.4,2.8)
     b(i%3===0?0xd28346:0xf2b65b,s*12.99,2.57,z,.47,3.8,3.35)
     b(ink,s*12.68,2.57,z,.21,4.1,.12)
     b(ink,s*12.68,3.82,z,.21,.17,3.35)
     b(i%2?tile:blue,s*12.6,1.43,z,.31,1.22,1.92)
    }
   }
   if(i%3===0){
    if(!place('Passage Wall Lantern',p.x-s*.98*cos(angle),p.y+4.4,p.z+s*.98*sin(angle),angle-s*PI/2)){
     b(ink,s*11.83,6.1,0,1.8,.18,.2)
     b(brass,s*11.17,5.35,0,.82,1.47,.82,'cylinder')
     b(ivory,s*11.17,5.35,0,.91,.95,.91,'cylinder')
    }
   }
  }
  if(i%3===0){
   const {p,angle}=point(d)
   if(place('Passage Chandelier',p.x,p.y+12.3,p.z,angle))continue
   b(ink,0,14.9,0,.18,5.2,.18)
   b(brass,0,12.46,0,3.3,.28,3.3,'cylinder')
   for(let j=0;j<8;j++){
    const a=PI*j/4
    b(ivory,1.4*cos(a),12.9,1.4*sin(a),.34,.8,.34,'cylinder')
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(panels,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const roof=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.57,depthWrite:false}))
 roof.name='Mädler-Passage · Glasdach'
 scene.add(roof)
 const b=frame(put,start)
 const entry=point(start-1)
 const portal=place('Maedler Passage Entrance',entry.p.x,entry.p.y,entry.p.z,entry.angle)
 if(!portal){
  for(const s of sides){
   b(stone,s*17,10,1,10,26,10)
   b(copper,s*17,26,1,11,7,12,'roof')
   b(brass,s*17,30,1,1.4,1.4,1.4,'tree')
   for(const y of [5,10,18,22])b(ivory,s*17,y,1,11,.6,11)
   for(const x of [15,19])b(glass,s*x,14,6.2,2,5,.5)
  }
  b(ink,0,12,4,27,3.2,1.2)
  b(brass,0,13.7,4,27,.28,1.4)
 }
 const {p,angle}=point(start)
 const front=portal?4.95:4.7
 sign('MÄDLER-PASSAGE',p.x+front*sin(angle),p.y+12,p.z+front*cos(angle),22,3,angle,'#143439')
}

export default function streets({scene,put,sign,tree,clear,place=()=>false}){
 vault(scene,put,sign,place)
 // Rhythm of Saxon gables, dormers and colonnades on the opposite side of the square.
 for(const [a,end,s] of [[145,320,-1],[340,690,-1],[1590,1750,-1],[1780,1930,-1],[1780,1930,1]]){
  for(let d=a,i=0;d<=end;d+=17,i++){
   const offset=halfWidth-narrowing(d)+islandWidth(d)+10
   const {p,angle}=point(d,s*offset)
   if(p.x<0&&a===145||p.x>491&&p.x<558)continue
   const b=frame(put,d),h=[19,23,17,21][i%4],wall=[0xf1c189,0xf2dfa0,0xd78f77,0xb4cbc2,0xf7debb][i%5]
   if(!place('Saxon Arcade House',p.x,p.y-.25,p.z,angle-s*PI/2,1,(h+6.5)/25.8,1,new T.Color(wall).lerp(new T.Color(0xffffff),.58))){
    b(wall,s*offset,h/2-5,0,10,h+10,16.9)
    b(i%3?tile:ink,s*offset,h+3,0,11,7,17.4,'roof')
    const front=s*(offset-5.15)
    b(ink,front,2.1,0,.36,4.5,15.6)
    for(const y of [4.6,h])b(ivory,front,y,0,.84,.59,17)
    for(const z of [-6,-2,2,6]){
     b(stone,front,2,z,.49,4,.37)
     for(let y=7;y<h-1;y+=4){
      b(ivory,front,y,z,.32,2.95,2.4)
      b(glass,front-s*.2,y,z,.28,2.55,1.93)
      b(0xceae8a,front-s*.36,y-1.42,z,.39,.2,2.7)
     }
    }
    b(i%2?tile:copper,front-s*.75,4,0,2.2,.38,15.8)
    for(const z of [-6,0,6]){
     b(stone,front+s*.9,h+1,z,2.5,2.55,3.4)
     b(ink,front+s*.9,h+2.9,z,3.2,2,4.1,'roof')
     b(glass,front-s*.43,h+1,z,.2,1.68,1.42)
    }
   }
   if(i%3===0&&d<700)tree(p.x-s*5*cos(angle),p.z+s*5*sin(angle),7.4)
  }
 }
 // Transverse flags above the street, with a drooping cable and a clear centre.
 for(const d of [23,87,152,282,483,686,1758,1918,4170,4230,4290]){
  const b=frame(put,d)
  const {p,angle}=point(d)
  if(place('Saxon Street Bunting',p.x,p.y-.5,p.z,angle))continue
  for(const s of sides)b(ink,14*s,4.5,0,.2,10,.2)
  for(let i=-13;i<=13;i++){
   const y=8.2+i*i*.008
   b(ink,i,y,0,1.06,.08,.09)
   if(Math.abs(i)>3)b([blue,ivory,brass][Math.abs(i)%3],i,y-.55,0,.85,1.1,.09,'box',.09*i)
  }
 }
 // Continuous pavement outside the corner and painted crosswalks on the city grid.
 for(const d of [128,297,490,663,1727,2121,4215]){
  const b=frame(put,d)
  const {p,angle}=point(d)
  if(place('Leipzig Zebra Crossing',p.x,p.y+.014,p.z,angle,3.55))continue
  for(let i=-8;i<=8;i++)b(0xced3ca,i*1.04,.023,0,.55,.018,3.8)
 }
 const market=blocks()[0]
 for(let i=-3;i<=3;i++){
  const d=market.center+i*7,b=frame(put,d)
  b(0x387369,-islandWidth(d)-6,8.7,0,16.3,.6,8.4)
  const {p,angle}=point(d,6)
  if(place('Saxon Market Awning',p.x,3.1,p.z,angle+PI/2))continue
  for(let j=0;j<6;j++){
   b(j%2?tile:ivory,6,3.8,j-2.5,7,.35,.98)
   b(j%2?tile:ivory,9.4,3.42,j-2.5,.13,.61,.98)
  }
 }
 // Exhibition entrance: rows of trees along both ramps, booths, a suspended light grid.
 for(let d=710;d<1140;d+=14){
  for(const s of sides){
   const {p}=point(d,s*17.6)
   if(clear(p.x,p.z,1.4)&&Math.abs(p.x-525)>14)tree(p.x,p.z,10+Math.sin(d)*1.7)
  }
 }
 for(const d of [852,876,900,924,948,972,996,1020,1044]){
  const b=frame(put,d),height=20
  const {p,angle}=point(d)
  if(place('Messe Light Portal',p.x,p.y-.5,p.z,angle))continue
  for(const s of sides){
   b(ink,s*14,height/2-12,0,.88,height+24,1.2)
   b(0x1680ac,s*13.5,9,0,.32,17,.57)
   b(brass,s*12.9,height-2.7,0,.38,8,.35,'box',0,-s*.55)
  }
  b(ink,0,height,0,29,.7,1.47)
  b(d%48===0?brass:0x74f4fb,0,height-.42,0,26,.17,1.51)
 }
}
