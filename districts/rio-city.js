import * as T from 'three'
import {blocks,point,islandWidth} from '../route.js'
import {tower} from './rio-towers.js'
import {football} from './rio-football.js'
import {cristo,stadium} from './rio-landmarks.js'

const ivory=0xfff4da,glass=0x256277,ink=0x19354c,gold=0xffc225
const paints=[0xe4734d,0xeca842,0xdb6440,0x22aea9,0xc96a4a,0xffdb8a,0xf1737d,0x85bed3,0xd58455,0xe68c65,0x9ccb66]
const signs=[-1,1]

function house(put,x,y,z,i,close,place){
 const tint=paints[i%paints.length],floors=1+i%3,h=3.35*floors,w=8+i%2
 // The complete house has two floors and its own roof tank. Keep the
 // other storey counts modular so that doors stay at pedestrian scale.
 if(floors===2&&place?.('Favela Hillside House',x,y,z,0,w/8)){
  put(tint,x,y-1.6,z,w,3.2,9)
  return
 }
 put(tint,x,y+h/2-1.6,z,w,h+3.2,9)
 put(0xdac6a0,x,y+h,z,w+.5,.25,9.5)
 if(!close){
  put(ink,x,y+h-1.5,z,w+.04,1.02,9.04)
  if(i%4===0&&!place?.('Favela Roof Cistern',x-2,y+h+.1,z))put(0x23588a,x-2,y+h+.67,z,2,1.32,2,0,'cylinder')
  return
 }
 for(const s of signs){
  for(let f=0;f<floors;f++){
   const Y=y+f*3.35+1.75
   for(const k of [-2.4,2.4])put(ink,x+k,Y,z+s*4.52,1.52,1.43,.12)
   put(glass,x+s*(w/2+.01),Y,z,.12,1.6,4.7)
   if(f)put(ivory,x,Y-1.57,z+s*4.74,w,.16,1.1)
  }
  if(place?.('Rio Canopy Door',x,y,z+s*4.84,s<0?Math.PI:0))continue
  put(0x7d4835,x,y+1.23,z+s*4.54,1.25,2.55,.18)
  put(ivory,x,y+2.63,z+s*4.82,1.94,.16,.9)
 }
 if(i%3!==1&&!place?.('Favela Roof Cistern',x-2,y+h+.1,z-2,0,1.25,1.25,1.25)){
  put(0x225d93,x-2,y+h+.9,z-2,2.1,1.65,2.1,0,'cylinder')
  put(0x0b4168,x-2,y+h+1.8,z-2,2.32,.2,2.32,0,'cylinder')
 }
 if(i%2){
  if(place?.(i%4===1?'Favela Laundry':'Rio Festival Line',x,y+h+.1,z+2,0,1.4,.8,1))return
  for(const s of signs)put(ink,x+3.4*s,y+h+1.13,z+2,.07,2.25,.07)
  put(ink,x,y+h+2.14,z+2,6.8,.05,.05)
  for(let j=0;j<4;j++)put([gold,ivory,0x3889a5,0xe54847][j],x-2.28+j*1.41,y+h+1.57,z+2,1.22,1.16,.06)
 }else{
  put(paints[(i+2)%paints.length],x+1.65,y+h+1.5,z+1,4,3.1,5)
  put(ivory,x+1.65,y+h+3.07,z+1,4.4,.22,5.4)
 }
}

// Standalone previews use the very same profiles as the instanced streets.
export function rioProp(name){
 if(name==='football')return football()
 const group=new T.Group()
 if(name==='stadium')group.add(stadium())
 if(name==='cristo')group.add(cristo())
 const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(.5),tank=new T.CylinderGeometry(.5,.5,1,10)
 function put(color,x,y,z,w,h,d,yaw,kind){
  const m=new T.Mesh(kind==='cylinder'?tank:kind==='tree'?leaf:cube,new T.MeshLambertMaterial({color}))
  m.position.set(x,y,z);m.rotation.y=yaw||0;m.scale.set(w,h,d);group.add(m)
 }
 if(/^tower[2-8]?$/.test(name))tower(put,0,0,0,7,true,Number(name.slice(5)||1)-1)
 if(name==='favela')for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)house(put,i*10.4+j,j*2.7,-11*j,3*j+i+2,true)
 group.userData.update=()=>{}
 return group
}

export default function buildCity({scene,heightAt,put,clear,addresses=[],place}){
 if(!place?.('Rio Open Arena',260,-.06,155,0,1,1,83/97)){
  const arena=stadium()
  arena.position.set(260,0,155)
  scene.add(arena)
 }
 put(0xc8bc9c,260,-.78,155,202,1.4,174,0,'cylinder')
 put(0x428f7f,260,-.13,155,146,.37,122,0,'cylinder')
 stadiumSquare(put,heightAt,clear,place)
 const summit=heightAt(790,-230)
 if(!place?.('Corcovado Cristo',790,summit-2.1,-230,-1.17,2.1,2.1,2.1)){
  const statue=cristo()
  statue.position.set(790,summit,-230)
  statue.rotation.y=-1.17
  statue.scale.setScalar(2.1)
  scene.add(statue)
 }
 const pitch=football(true)
 pitch.position.set(548,heightAt(558,-424)+.55,-424)
 pitch.rotation.y=Math.PI
 scene.add(pitch)
 put(0x966049,548,pitch.position.y-5,-424,20,5,12)
 plazas(put,place)
 // City avenues meet at the arena. Leave the north approach and plaza open.
 let seed=2753
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const styles=new Map()
 for(let x=36;x<344;x+=27)for(let z=-510;z<307;z+=27){
  if(Math.abs(x-260)<117&&Math.abs(z-155)<103||!clear(x,z,15))continue
  if(x===117||x===225||z===-267||z===-24||z===192)continue
  const y=heightAt(x,z)
  if(y>3)continue
  const index=Math.floor(rand()*400)
  // Vary the silhouettes along both avenues, even across a vacant lot.
  const neighbors=[styles.get(x-27+','+z),styles.get(x+','+(z-27)),styles.get(x+','+(z-54)),styles.get(x-54+','+z)]
  let style=Math.floor(index/50)
  while(neighbors.includes(style))style=(style+1)%8
  styles.set(x+','+z,style)
  addresses.push({x,y,z,house:false,style})
  tower(put,x,y,z,index,!clear(x,z,55),style,place)
  put(0xc4bda9,x,y-.56,z,25,1.32,25)
 }
 // Hillside blocks leave stair alleys between groups of irregular terraces.
 for(let col=0;col<24;col++)for(let row=0;row<36;row++){
  const x=468+col*11.6+rand(),z=-521+row*12.2+rand()*1.7
  if(col%6===3||row%7===5||Math.abs(x-548)<17&&Math.abs(z+424)<16||!clear(x,z,7.4))continue
  const y=heightAt(x,z)
  if(Math.abs(heightAt(x+5,z)-heightAt(x-5,z))>4)continue
  const index=Math.floor(rand()*400)
  addresses.push({x,y,z,h:3.35*(1+index%3),house:true})
  house(put,x,y,z,index,!clear(x,z,45),place)
 }
 // The alleys cut across the contour lines, so individual treads follow
 // the sampled slope instead of tilting whole staircases through the hill.
 for(let row=5;row<36;row+=7){
  const z=-520+row*12.2
  for(let x=466;x<=737;x+=1.2){
   if(!clear(x,z,3.4))continue
   const y=heightAt(x,z)
   if(Math.abs(heightAt(x+1.2,z)-y)>.48)continue
   // A five-tread flight only fits a consistent incline. Check each
   // original footprint before replacing this run, including its lamp.
   if(place&&x+4.8<=737){
    const rise=heightAt(x+4.8,z)-y
    if(Math.abs(rise)>=.84&&Math.abs(rise)<=1.4&&[1,2,3,4].every(k=>{
     const u=x+k*1.2,v=heightAt(u,z)
     return clear(u,z,3.4)&&Math.abs(v-y-rise*k/4)<.12&&Math.abs(heightAt(u+1.2,z)-v)<=.48
    })){
     const scale=Math.abs(rise)/1.12
     if(place('Rio Hillside Steps',x+2.4,y+Math.min(0,rise)+.26-1.48*scale,z,-Math.sign(rise)*Math.PI/2,1,scale)){
      x+=4.8
      continue
     }
    }
   }
   put(0xcfaa89,x,y-.48,z,1.22,1.48,5)
   if(Math.round(x)%12===0){
    put(ink,x,y+1,z+2.25,.12,1.7,.12)
    put(ivory,x,y+1.89,z+2.25,.43,.27,.43)
   }
  }
 }
 return t=>pitch.userData.update(t)
}

// Align the ticket gates and raised promenade with the oval of the stands.
function stadiumSquare(put,heightAt,clear,place){
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,s=Math.sin(a),c=Math.cos(a)
  function local(tint,u,y,r,width,h,d,kind){
   put(tint,260+s*r+c*u,y,155+c*(r-14)-s*u,width,h,d,a,kind)
  }
  const asset=(name,r,y=0,u=0)=>place?.(name,260+s*r+c*u,y,155+c*(r-14)-s*u,a)
  local(0xd9c7ac,0,-.55,96,13.8,1,18)
  local(0x866653,0,-.45,104,14,1.08,1.7)
  if(i%6===0){
   if(!asset('Rio Stadium Ticket Gate',91,-.1)){
    local(ink,0,2.4,89,13,5,6)
    local(gold,0,5.25,92,16,.65,9)
    for(let j=-6;j<=6;j+=3)local(ivory,j,2.45,92,.42,5,.54)
   }
   for(let j=0;j<20;j++){
    const u=j%5*2-4,r=94+Math.floor(j/5)*2
    if(j%5===0&&asset('Rio Ticket Queue',r,-.05)){j+=4;continue}
    local(ink,u,.32,r,.46,.74,.34)
    local([gold,ivory,0x0d944d,0x2783ae][(j+i)%4],u,1,r,.63,.77,.44)
    local(j%2?0x9a5837:0xd8915e,u,1.55,r,.5,.5,.5,'tree')
   }
  }else if(i%2===0){
   if(asset('Rio Arena Brazil Flag',99,-.1,1.98))continue
   local(ivory,0,7.4,99,.24,15,.24)
   local(0x10844f,2.3,13,99,4.6,3,.15)
   local(gold,2.3,13,99,3.8,2.6,.24,'tree')
   local(ink,2.3,13,99,1.48,1.48,.33,'tree')
  }else{
   if(asset('Rio Stadium Hedge Planter',99,-.05))continue
   local(0x967257,0,.39,99,7,.87,2.5)
   local(0x339752,0,1.13,99,7.4,1.58,2.8,'tree')
  }
 }
 // The eastern hillside opens to two terraced groves beyond the stadium.
 for(let i=0;i<4;i++)for(let j=0;j<10;j++){
  const x=374+13*i+3*Math.sin(j),z=78+16*j+4*Math.sin(i)
  if(!clear(x,z,5)||Math.abs(z-155)<9)continue
  const y=heightAt(x,z),h=6+2*Math.cos(i+j)
  if(place?.('Rio Arena Grove Tree',x,y-.45,z,j,1,(h+5.45)/11,1))continue
  put(0x754533,x,y+h*.4,z,.75,h*1.38,.75)
  put(0x207456,x,y+h,z,10,7,10,j,'tree')
  put(i%2?0x6bb641:0x47ab52,x+1,y+h+2,z,8,6,8,i,'tree')
 }
}

// Keep the two open lane surfaces free. The raised side of each portal
// occupies the island or stands beyond its corresponding outer shoulder.
function plazas(put,place){
 function asset(name,d,x,y=0,yaw=0){
  const {p,angle}=point(d,x)
  return place?.(name,p.x,p.y+y,p.z,angle+yaw)
 }
 const [lookout,arena]=blocks()
 function local(d,x,color,y,w,h,l,kind,tilt){
  const {p,angle}=point(d,x)
  put(color,p.x,p.y+y,p.z,w,h,l,angle,kind,tilt)
 }
 for(let i=-3;i<=3;i++){
  const d=lookout.center+8*i,r=islandWidth(d)
  const h=14+2*Math.cos(i)
  if(!asset('Rio Lookout Rock Portal',d,r+6,-7.5)){
   for(const x of [r-6,r+18.5]){
    local(d,x,0x697978,3,11.8,24,16,'tree',i*.05)
    local(d,x,0x2a8548,14,9,5,12,'tree')
   }
   local(d,r+6,0x7f8882,h,27,8,16,'tree')
   local(d,r+6,0x2e9644,h+3,22,4,12,'tree')
  }
  if(asset('Rio Lookout Floral Hedge',d,-r+1.4,-.1,-Math.PI/2))continue
  local(d,-r+1,0x186c4b,.85,1.8,1.72,8.5,'tree')
  for(const s of [-1,1])local(d+s*2,-r+2,0xfd6556,1.26,1.12,1.12,2,'tree')
 }
 // Gold football on a plinth facing the approach to the stadium.
 const d=arena.center-39
 if(!asset('Rio Arena Golden Football',d,0)){
  local(d,0,ink,1.6,10,3.2,10,'cylinder')
  local(d,0,gold,3.28,11,.4,11,'cylinder')
  local(d,0,gold,7.64,9.4,9.4,9.4,'tree')
  for(let j=0;j<5;j++){
   const a=j*Math.PI*.4
   local(d+4*Math.sin(a),4*Math.cos(a),ink,7.64,2,2,2,'tree')
  }
 }
 for(let j=-4;j<=4;j++){
  const D=arena.center+7*j,r=islandWidth(D)
  for(const x of [-r+3,-r-15]){
   if(asset('Rio Arena Fan Palm',D,x,-.35))continue
   local(D,x,0x946445,3,1,10,1,'cylinder')
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3
    const {p,angle}=point(D,x)
    put(k%2?0x2a8743:0x5bad3d,p.x+1.86*Math.cos(a),p.y+8,p.z-1.86*Math.sin(a),5.4,.62,1.9,a,'tree',-.28)
   }
  }
  if(!asset('Rio Arena Shade Canopy',D,r+6)){
   local(D,r-3,ink,4.2,.46,8,.46)
   local(D,r+15,ink,3.3,.46,10,.46)
   local(D,r+6,ivory,8.4,19,.78,7.4)
   for(const x of [r-3,r+15])local(D,x,gold,8.16,.65,.95,7.5)
  }
  const seats=asset('Rio Arena Blue Bleachers',D,r+17.7,-.15,-Math.PI/2)
  for(let n=0;n<3;n++){
   if(!seats)local(D,r+16.3+n*1.4,0x176bb8,n*.55,1.44,2+n,7.44)
   for(let k=-2;k<=2;k++){
    const x=r+(seats?16.17:16.3)+n*1.4,y=(seats?1.77:1.6)+n*1.05
    local(D+k*1.25,x,(n+k+j)%3?gold:0x29b765,y,.7,1,.62)
    local(D+k*1.25,x,(n+j)%2?0x945139:0xe9a475,y+.72,.54,.56,.52,'tree')
   }
  }
 }
}



