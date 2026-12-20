import {themesById} from './expansion-colors.js'
import {tower} from './skyline.js'
import * as T from 'three'
import {box} from './car.js'
import {broadleaf,palm,fir} from './vegetation.js'
import {course,layout,deckGates,deckHeight,deckOffset,point,roadPoint} from './route.js'

// Deck, handrail, highlight, shoulder, sign background.
export const finishes={
 ...Object.fromEntries(Object.entries(themesById).map(([id,t])=>[id,[t.road,t.rail,t.light,t.soil,t.back]])),
 sole:[0x655454,0xb5613c,0xffcf57,0xc58a56,0x1c4852],
 coast2:[0x655179,0x231946,0xff61af,0x1d859f,0x321951],
 alpine:[0x789bb4,0x57687e,0xff492b,0xc3e5f6,0x214377],
 mesa:[0x77412e,0x663428,0xffbc47,0xbb6335,0x643220],
 port:[0x613337,0x233349,0xffb716,0x22334b,0xf6a90f],
 dubai:[0x4a4860,0xf3dcc0,0xffc456,0xd4a15b,0x006e70],
 sakura:[0x933f32,0xc12d22,0xffcf65,0x388579,0x8e1c23],
 lava:[0x2d2337,0x241d2a,0xff5d14,0xff5911,0x402737],
 hawaii:[0xa76635,0x754126,0x50ffda,0x0cc8ca,0x036361],
 savanna:[0xbd6335,0x5f3223,0xffdd94,0xbaa146,0x4d5526],
 moon:[0x202c53,0x435379,0x59fcff,0x828ba5,0x131b41]
}
const dark=0x172039,white=0xfff3d9
function shape(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
 m.position.set(x,y,z);parent.add(m);return m
}
function stone(g,c,x,y,w,h,l){
 const m=shape(g,new T.DodecahedronGeometry(1),c,x,y,0)
 m.scale.set(w,h,l);m.rotation.y=y*.41
 return m
}
function beam(parent,a,b,w,color){
 const v=b.clone().sub(a),p=a.clone().lerp(b,.5)
 const m=box(parent,color,p.x,p.y,p.z,w,w,v.length()+.07)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())
}
function position(d,x,y,upper){
 const {p,up}=roadPoint(d,x,upper)
 return p.addScaledVector(up,y)
}

export function junction(scene,props,anchor,ribbon,model){
 const {fork,span,side:s,offset,low,name}=layout,z=course.zone
 const [floor,rail,light,soil,back]=finishes[course.id]
 const timber=[2,6,8,14,16].includes(z),natural=[1,7,9].includes(z)
 const lane=4.75*s
 const top=(t,x=lane)=>anchor(fork+t,x,props,true)
 const base=(t,x)=>anchor(fork+t,x)
 const line=(x,y,k,c)=>ribbon(fork,span,x,x,y,k,c,true)
 const stripe=(x,w,c)=>ribbon(fork,span,x-w/2,x+w/2,.045,.045,c,true)
 const outside=t=>s*(10.3+Math.max(0,s*deckOffset(fork+t)))
 // Replace the unused half of the carriageway with a verge, canal or lava bed.
 ribbon(fork,span,0,9.55*s,.031,.031,soil,false,'loose')
 ribbon(fork,span,0,9.5*s,.019,.019,floor,true,natural?'loose':'deck')
 ribbon(fork,span,0,9.5*s,-.39,-.39,rail,true)
 ribbon(fork,span,0,0,0,.52,rail)
 ribbon(fork,span,0,0,.49,.59,light)
 if(offset>0){
  ribbon(fork,span,9.5*s,d=>9.5*s+deckOffset(d),.03,.03,soil,false,'loose')
 }
 for(const x of [0,9.5*s]){
  line(x,-.4,.15,rail)
  if(!timber&&!natural){
   line(x,.15,.65,rail)
   line(x,.58,.72,light)
   stripe(x===0?.34*s:9.16*s,.14,white)
  }
  if(timber||z===1||z===9){
   line(x,.83,.97,rail)
   line(x,.33,.41,z===8?white:rail)
  }
 }
 if(natural)for(const edge of [0,9.5*s])line(edge,-1.7,-.3,z===1?0x71879f:z===7?0x402a3c:0x954328)
 if(z===9||z===1)for(const x of [-1.12,1.12])stripe(lane+x,.53,z===1?0x557992:0x9d4c2b)
 if(z===10)for(const x of [-2.7,2.7])stripe(lane+x,.12,light)

 // Roadside boards on natural routes, suspended signs on urban routes.
 const high=[0,4,5,10,13,15,17].includes(z)
 for(const dir of [-1,1]){
  const t=high?-19:-13,center=high?dir*4.85:dir*10.4
  const g=base(t,center),y=high?6.7:3.6,w=high?9.25:7.6
  const panel=document.createElement('canvas')
  panel.width=640;panel.height=144
  const c=panel.getContext('2d')
  c.fillStyle='#'+back.toString(16).padStart(6,'0');c.fillRect(0,0,640,144)
  c.fillStyle=c.strokeStyle=z===4?'#152334':'#fff9e9'
  c.lineWidth=5;c.strokeRect(7,7,626,130)
  c.font='900 62px Arial';c.textAlign='center'
  c.fillText(dir===s?name:low,320-dir*43,94,474)
  c.save();c.translate(320+dir*251,72);c.scale(dir,1)
  c.beginPath();c.moveTo(-26,28);c.lineTo(27,-25);c.lineTo(-14,-25);c.moveTo(27,-25);c.lineTo(27,16)
  c.lineWidth=13;c.stroke();c.restore()
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.PlaneGeometry(w,w*.225),new T.MeshBasicMaterial({map}))
  board.position.y=y;board.position.z=.2
  anchor(fork+t,center,scene).add(board)
  box(g,rail,0,y,0,w+.14,w*.225+.15,.29)
  if(z!==10||!model?.(g,'Orbit Fork Cantilever',0,0,0,dir>0?0:Math.PI)){
   box(g,rail,high?5.1*dir:0,y/2,0,.32,y,.32)
   if(high)box(g,z===10?light:rail,0,y+1.15,0,10.4,.25,.48)
  }
  if(z===6)box(g,dark,0,y+1.1,0,8.5,.32,1.4)
  if(z===1||z===7)stone(g,rail,0,.3,1.7,1.3,1.6)
  if(z===8||z===0)palm(base(-7,dir*13),shape,8)
  if(z===9)broadleaf(base(-8,dir*15),shape,6,'acacia')
  if(z===4)for(let k=0;k<3;k++)box(base(-5,dir*14),[0x207998,0xb14a3d,0x274369][k],0,1.45+k*2.9,0,5,2.8,9)
  for(const a of [-1,1]){
   const arrow=base(-5,4.7*dir)
   box(arrow,white,a*.48,.063,0,.25,.055,1.85).rotation.y=a*.6
  }
 }

 // Follow the actual deck down to ground level. Only true overpasses use piers.
 for(let t=2;t<span;t+=4){
  const d=fork+t,h=deckHeight(d),dx=deckOffset(d),g=top(t)
  const bed=base(t,dx+lane)
  const straight=new T.Group()
  straight.position.copy(bed.position);straight.rotation.y=point(d).angle;props.add(straight)
  const outer=outside(t)
  const plank=z===8&&model?.(g,'Breakers Plank Deck',0,-1.59)
  if(timber&&!plank){
   for(let j=0;j<4;j++)box(g,(t+j)%3===0?floor:z===6?0xbc5840:z===2?0xa66038:0xd08b4c,0,.037,j-1.5,9.42,.044,.92)
  }
  if((timber&&!plank)||natural){
   for(const a of [-1,1]){
    box(g,rail,a*4.67,.43,0,.23,1.33,.25)
    box(g,z===1?0xff4728:light,a*4.67,1.08,0,.28,.18,.3)
   }
  }
  if(natural){
   // Continuous earth and rock beneath the bypass, with a second ridge on the uphill side.
   const bank=z===1?0x71879f:z===7?0x402a3c:0x954328
   box(straight,bank,0,h*.5-3.1,0,9.25,h+3.6,5.5)
   if(Math.abs(dx)>3.5){
    const relief=base(t,dx-s*1.1)
    stone(relief,bank,0,h*.29-1,2.2,h*.57+1.35,3.8)
    if(z===1)stone(relief,0xeaf9ff,0,h*.81-.3,2.2,1.3,3.7)
    if(z===7&&t%12===2)box(relief,light,2,2,0,.2,5,.31).rotation.z=.15
   }
   const ridge=base(t,outer+5*s)
   const peak=z===1?10+5*Math.sin(t*.09):z===7?6+3*Math.sin(t*.23):1.6
   const snowy=z===1&&model?.(ridge,'Glacier Bypass Ridge',0,-3.5,0,0,.49,(h+peak*.78+4.75)/13.63,.65)
   if(!snowy)stone(ridge,bank,0,h*.45-1,5.75,h*.62+peak+2,6.7)
   if(z===1){
    if(!snowy)stone(ridge,0xf1fbff,0,h+peak*.78,5.7,2.5,6.3)
    if(t%16===2){
     const tree=base(t,13)
     if(!model?.(tree,'Glacier Snow Fir',0,-.4))fir(tree,shape,true)
    }
    if(t%8===2)box(g,light,4.6,1.9,0,.1,3.8,.1)
   }
   if(z===7){
    const vent=base(t,-4.5)
    box(vent,t%8===2?0xffb321:0xff7a19,0,.09,0,7,.04,.57).rotation.y=.25*Math.sin(t)
    for(const a of [-1,1]){
     if(model?.(g,'Caldera Rift Edge',5.38*a,-1.37,0,a>0?0:Math.PI))continue
     const r=stone(g,0x2b2034,5.24*a,.18,.83,1.5+.62*Math.sin(t),2.6)
     box(g,light,a*4.62,.49,0,.13,r.scale.y*.78,.24)
    }
   }
   if(z===9){
    if(t%20===2)broadleaf(base(t,14),shape,4+Math.sin(t),'acacia')
    if(t%16===2){
     const tree=top(t,-14.5)
     if(!model?.(tree,'Savanna Acacia Overlook',0,-12)){
      stone(tree,0x985032,0,-6,4.7,6.8,5.6)
      broadleaf(tree,shape,4,'acacia')
     }
    }
    for(let k=0;k<5;k++)shape(base(t,-1.7),new T.ConeGeometry(.29,1.35,5),0xd6ac38,-k*.68,.55,k*.58)
   }
  }
  if(z===3){
   box(straight,0xb5613c,0,h-1,0,9.6,1.8,5.7)
   if(t%12===2)box(straight,0xe5b781,0,h/2-5,0,8,h+8,2.1)
  }
  if(z===0){
   // Stacked hotel floors with continuous balcony bands.
   const bay=h>4&&model?.(straight,'Coast Bypass Hotel Bay',0,-1.1,0,0,.95,(h+1)/7.11,.79)
   if(!bay)box(straight,0x37325e,0,h/2-2.5,0,9.45,h+3.25,4.9)
   for(let k=1;!bay&&k<h-.8;k+=3){
    box(straight,0x37bdd9,0,k-.85,0,9.55,1.48,3.6)
    box(straight,0xffe6ce,0,k,0,9.86,.24,4.65)
   }
   if(t%12===2)box(g,0xffdbec,0,.051,0,.13,.028,5)
   if(t%24===2){
    palm(base(t,-13),shape,7.5)
    const i=(t-2)/24
    const hotel=base(t,outer+8+i%3),height=h+8+((i*17)%25)
    const type=['Coast Ribbon Apartments','Coast Drum Hotel','Coast Triple Terrace',null,'Coast Coral Fins'][i%5]
    // Keep the original underground footing below each level tower.
    hotel.rotation.set(0,point(d).angle,0)
    if(type&&model?.(hotel,type,0,-1,0,0,.85,(height+2)/[36.87,43.26,54.31,1,30.86][i%5],.9)){
     box(hotel,0x37325e,0,-38,0,10.5,75,10)
    }else tower(hotel,i,height,true,11)
    if(!model?.(g,'Coast Promenade Light',-4.45,0,0,0,1,.95,1)){
     box(g,0xfff3d9,-4.45,1.75,0,.21,3.5,.24)
     box(g,light,-4.45,3.4,0,.41,.74,.43)
    }
   }
  }
  if(z===4){
   const paint=[0x287a98,0xcb4d3a,0xce843b,0x28857b]
   const paired=h>=5.9&&model?.(straight,'Dock Bypass Cargo Pier',0,h-6.42,0,0,.98,.963,.94)
   for(let k=paired?5.9:0;k<h-.4;k+=2.95){
    const color=paint[(Math.floor(t/12)+Math.round(k/2.95))%4]
    box(straight,color,0,h-k-1.98,0,9.38,2.89,4.38)
    for(let j=0;j<4;j++)box(straight,rail,0,h-k-2,j-1.5,9.46,2.82,.12)
   }
   for(let j=0;j<4;j++)box(g,0xb94f35,0,.04,j-1.5,9.4,.06,.82)
   if(t%64===2){
    const crane=base(t,outer+3)
    if(!model?.(crane,'Dock Cantilever Crane',-11,-46)){
     box(crane,light,0,-12,0,1.4,68,1.8)
     box(crane,light,-11,22,0,32,1.4,1.6)
     for(let k=0;k<7;k++)box(crane,light,-k*4,24,0,.34,4.8,.42).rotation.z=k%2?.95:-.95
     box(crane,light,-11,25,0,32,.42,1.2)
     box(crane,0x196588,-2,20,0,4,2.7,3)
    }
   }
  }
  if(z===2||z===5){
   if(t%20===2){
    const pier=base(t,0)
    pier.rotation.set(0,point(d).angle,0)
    box(pier,rail,0,h/2-1,0,.77,h+1,.95)
    box(pier,rail,lane+dx,h-.86,0,10,1.05,1.2)
    if(z===5)for(const a of [-1,1])box(pier,rail,1.45*a,h-2.9,0,.58,5.2,.95).rotation.z=-a*.64
   }
   if(z===2&&t%36===2){
    for(const dir of [-1,1]){
     const bluff=base(t,dir*(dir===1?20:27))
     if(model?.(bluff,'Mesa Layered Bluff',0,-4.5))continue
     for(let k=0;k<5;k++)shape(bluff,new T.CylinderGeometry(7-k*.7,8-k*.7,5,7),k%2?0xd07940:0xa4462c,0,k*4-2,0)
    }
   }
   if(z===5&&t%28===2){
    for(const dir of [-1,1]){
     const i=(t-2)/28+(dir>0?3:0)
     tower(base(t,dir*(22+3*(i%3))),i,20+((i*19)%47),false,12+i%4)
     palm(base(t,dir*12.7),shape,7)
    }
    box(g,light,0,.063,0,.18,.04,5)
   }
  }
  if(z===8||z===6){
   for(const a of [-1,1])box(straight,rail,a*4.18,h/2-2,0,.55,h+4,.56)
   if(t%12===2){
    if(z===8){
     palm(base(t,-14),shape,6.5+Math.sin(t))
     const pole=top(t,9.42)
     box(pole,white,0,2.3,0,.15,4.6,.15)
     box(pole,t%24===2?0xfe3d55:light,0,3.95,1.1,.08,1.18,2.2)
     box(base(t,4),0xc7ffff,0,.088,0,5,.04,.32).rotation.y=.4
    }else{
     for(const [x,h] of [[14.4,5],[dx-15,6]]){
      const tree=base(t,x)
      if(!model?.(tree,'Sakura Blossom Tree',0,-.3,0,t,.9,h/5,.9))broadleaf(tree,shape,h,'sakura')
     }
     for(const a of [-1,1]){
      if(model?.(g,'Sakura Bridge Lantern',a*4.55,-.16))continue
      box(g,dark,a*4.55,1.75,0,.19,3.6,.2)
      shape(g,new T.SphereGeometry(.46,8,6),0xffbd63,a*4.55,3.1,0).scale.y=1.28
      box(g,dark,a*4.55,3.67,0,1,.16,1)
     }
    }
   }
  }
  if(z===10&&t%16===2){
   if(!model?.(g,'Orbit Bypass Loop',0,-5.85))shape(g,new T.TorusGeometry(7.5,.15,6,40),t%32===2?light:0xb385ff,0,2,0)
   if(t%48===2){
    const array=base(t,-17)
    box(array,0xd4d8eb,0,3,0,.46,7,.46)
    for(let j=0;j<6;j++)box(array,0x3c4791,0,6,j*2.1,8,.35,2).rotation.z=.34
   }
  }
 }
 if(z===2){
  // Timber trusses on both sides, following the curvature instead of spanning corners.
  for(const x of [.1,9.4])for(let t=0;t<span;t+=8){
   const a=fork+t,b=Math.min(a+8,fork+span)
   if(model?.(top(t+(b-a)/2,x),'Mesa Bypass Timber Truss',0,.02,0,Math.PI/2,(b-a+.3)/8.51,.97,1))continue
   const pin=(d,h)=>position(d,x,h,true)
   beam(props,pin(a,3.9),pin(b,3.9),.29,rail)
   beam(props,pin(a,.2),pin(a,3.9),.32,rail)
   beam(props,pin(a,.2),pin(b,3.9),.24,rail)
  }
 }
 if(z===6)for(const t of [9,122,238]){
  const gate=top(t)
  if(model?.(gate,'Sakura Covered Fork Gate',0,-.15))continue
  for(const a of [-1,1])box(gate,rail,a*4.65,3,0,.52,6,.58)
  box(gate,rail,0,5.4,0,11,.55,.72)
  box(gate,dark,0,6.2,0,12.4,.5,1.44)
 }
 // Obstacles are measured in the same lane coordinates as the driving simulation.
 for(const [t,x] of deckGates){
  const g=top(t,0)
  for(const a of [-1,1]){
   const edge=x+a*3.1,end=a===s?s*9.5:0,w=Math.abs(edge-end),mid=(edge+end)/2
   if(z===4&&w>.1&&model?.(g,'Dock Lane Stop',mid,0,0,a>0?0:Math.PI,w/4.58,1,1))continue
   if(natural){
    stone(g,z===1?0xb5e0f9:z===7?0x4b2837:0x90472c,mid,.35,w*.52,1.4,w*.45)
   }else if(z===8||z===2){
    for(let k=0;k<Math.ceil(w);k++)shape(g,new T.CylinderGeometry(.41,.44,1.25,8),rail,edge+a*(k+.46),.62,0)
   }else{
    box(g,z===4?0xec8226:rail,mid,.58,0,w,1.16,.85)
    box(g,light,mid,1.17,0,w,.18,.92)
   }
   box(g,rail,edge,1.44,0,.17,2.9,.18)
   box(g,light,edge,2.36,0,.27,1.17,.29)
   if(z===1||z===9||z===8)box(g,z===1?0xff4526:light,edge+a*.52,2.65,0,1,.65,.1)
  }
 }
}
