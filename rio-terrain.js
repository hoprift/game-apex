import {MathUtils} from 'three'
import {rioSlope} from './rio-map.js'
import {channel} from './rio-river.js'

const {lerp,smoothstep:step}=MathUtils
export const shoreline=z=>-79+14*Math.cos(.009*z)+2.4*Math.sin(.033*z)
export const sugarloaf=[-65,-420],urca=[-200,-235]

// Granite domes have a shallow cap, steep flanks and a longer apron.
function dome(x,z,cx,cz,rx,rz){
 const u=(x-cx)/rx,v=(z-cz)/rz
 const r=Math.sqrt(u*u+v*v)
 if(r>1.3)return 0
 return 1-.74*step(r,.18,.77)-.26*step(r,.57,1.3)
}

export function rioGround(x,z,dist){
 const inland=x-shoreline(z)
 const base=rioSlope(x)-.85
 const sand=lerp(-3,-.85,inland/40)
 const coast=inland<40?Math.max(-15,sand):base
 // Preserve flat foundations on the promenade, in the city and up the favela.
 const ridge=step(x,350,490)
 const rim=step(Math.abs(z),465,645)
 const favela=step(x,410,460)*(1-step(x,745,780))*step(z,-580,-530)*(1-step(z,-80,-45))
 const jungle=Math.max(ridge,rim)*(1-favela)
 const stone=Math.sin(.051*x+.066*z)+.58*Math.sin(.133*x-.043*z)+.45*Math.cos(.158*z)
 const foothills=(34+16*Math.sin(.029*x+.009*z)+13*Math.cos(.031*z)+4*stone)*jungle
 const range=95*dome(x,z,615,245,134,91)+87*dome(x,z,1145,0,180,210)
  +92*dome(x,z,374,-617,221,125)+103*dome(x,z,850,590,162,165)
  +117*dome(x,z,1095,-549,180,155)+90*dome(x,z,202,587,185,172)
 const forest=step(x,-105,55)*(foothills+range)
 const corcovado=dome(x,z,790,-230,111,118)
 const shoulder=step(Math.abs(x-sugarloaf[0]),16,95)
 const granite=dome(x+21*shoulder,z,...sugarloaf,103,116)
 const bluff=117*granite+stone*granite*(1-granite)*13+67*dome(x,z,...urca,94,83)
  +69*dome(x,z,-15,468,159,106)+36*dome(x,z,-245,278,75,47)
 const relief=coast+step(dist,31,86)*(forest+bluff)
 const summit=lerp(base,170,corcovado)+stone*corcovado*(1-corcovado)*16
 return corcovado>0?Math.max(relief,lerp(base,summit,step(dist,30,58))):relief
}

export function rioTint(x,z,y,slope){
 if(y<-2.55)return 0xd8ad68
 if(slope>5.3){
  const streak=Math.sin(.47*x+.055*y)+Math.sin(.19*z+.071*y)
  return streak>.8?0x8c938a:streak<-.9?0x4f6162:0x697975
 }
 if(x<0&&y<.7)return 0xffe399
 if(y<rioSlope(x)+.4&&x<410&&Math.abs(z)<565)return 0xd3be96
 if(x>460&&x<750&&z<-80&&z>-540)return 0xb78660
 return y>123?0x21775d:y>50?0x358844:0x69ae48
}

// Break up the canopy into overlapping crowns without planting in urban blocks.
export function rioGrove(add,foliage,random,x,z,y,r,slope){
 if(r<42||slope>6.2||y<1||Math.abs(x-790)<26&&Math.abs(z+230)<26)return
 if(x<0&&z<-135&&y>35)return
 if(x>0&&x<374&&z>-595&&z<478||x>445&&x<755&&z>-545&&z<-68)return
 if(random()>.19+.095*Math.sin(.041*x+.025*z))return
 const h=7+random()*11
 if(channel(x,z,10))return
 const tint=random()<.51?0x126547:0x238047
 add(foliage,tint,x,y+h*.17,z,h*1.14,h,h,h)
 if(r<138)add(foliage,random()<.58?0x58ab37:0x329e4d,x+h*.16,y+h*.46,z,h*.78,h*.65,h*.83,-h)
}
