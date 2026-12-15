import {MathUtils} from 'three'

const {smoothstep,lerp}=MathUtils
export const waterLevel=-2.05
const oval=(x,z,u,v,a,b)=>b*(Math.hypot((x-u)/a,(z-v)/b)-1)

// Negative values are inside the basin. HeightAt also accounts for the two
// embankments carrying the elevated racing lanes through the floodplain.
export function waterDistance(x,z){
 const lake=oval(x,z,645,110,162,100)
 const floodplain=Math.min(oval(x,z,-184,-155,132,221),oval(x,z,-65,53,112,103))
 return Math.min(lake,floodplain)+3.6*Math.sin(.049*x+.027*z)+2.4*Math.cos(.034*x-.086*z)
}

export function safariHeight(x,z,dist,road){
 const bank=waterDistance(x,z)
 const ripple=2.8*Math.cos(.045*x-.025*z)+1.4*Math.sin(.082*z+.038*x)
 const ridge=4*Math.sin(.017*x+.009*z)+2*Math.cos(.022*z)
 const slopes=56*(1-smoothstep(oval(x,z,338,-92,235,114),-45,80))
  +58*(1-smoothstep(oval(x,z,615,625,285,123),-55,93))
  +37*(1-smoothstep(oval(x,z,1040,-310,113,238),-50,106))
  +21*(1-smoothstep(oval(x,z,87,-540,260,89),-10,81))
 const rim=smoothstep(Math.max(Math.abs(x-470)/800,Math.abs(z)/700),.82,1.48)
 const upland=12+ridge+ripple+slopes+rim*(62+19*Math.sin(x*.027)+12*Math.cos(z*.036))
 const land=lerp(-10,1.2,smoothstep(bank,-22,7))+smoothstep(bank,6,69)*upland
 return lerp(road-.85,land,smoothstep(dist,13,bank<0?27:69))
}

export function safariTint(x,z,height,slope){
 if(height<1.6&&waterDistance(x,z)<16)return 0xf0c77e
 if(slope>3.9){
  const bed=Math.floor((height+.55*Math.sin(x*.054)+.64*Math.cos(z*.043))*.24)
  return [0x965b41,0xab6d4c,0x89503c,0xc1895d][Math.abs(bed)%4]
 }
 const scrub=Math.sin(.039*x+.017*z)+.46*Math.cos(.087*z)+Math.sin(.034*z-.025*x)
 if(height>42)return scrub<0?0x989143:0x9b7a46
 if(waterDistance(x,z)<28)return scrub<0?0x95a04e:0xbdad59
 return scrub>1.3?0xbc9e43:scrub<-.9?0xdfb363:0xd9a54c
}
