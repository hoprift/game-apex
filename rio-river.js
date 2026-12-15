import {MathUtils} from 'three'
import {rioSlope} from './rio-map.js'

const {smoothstep,lerp}=MathUtils
export const mouth=609,source=1150
// X decreases downstream. Both the water and the terrain use this profile.
export const riverZ=x=>305+77*smoothstep(x,605,818)-124*smoothstep(x,847,996)
 +9*Math.sin((x-990)*.046)+14*smoothstep(x,1030,1130)
export const riverY=x=>rioSlope(x)-5.9+.009*(x-920)+32*smoothstep(x,1023,1034)+11*smoothstep(x,1034,1150)
export const riverWidth=x=>15+3*Math.sin(.073*x)+9*Math.exp(-(((x-1013)/20)**2))
export function channel(x,z,margin=0){
 return x>=mouth-margin&&x<=source+margin&&Math.abs(z-riverZ(x))<riverWidth(x)+margin
}

// Shape the banks after smoothing so the rapid stays steep and the transition
// back to the original terrain doesn't raise any part of the driving surface.
export function riverBed(x,z,y,dist){
 if(!channel(x,z,27))return y
 const edge=Math.max(Math.abs(z-riverZ(x))-riverWidth(x),mouth+9-x,x-source+10)
 const bank=riverY(x)+Math.max(-5,edge*.65)
 const blend=1-smoothstep(edge,7,26)
 return lerp(y,bank>y?lerp(y,bank,smoothstep(dist,14,30)):bank,blend)
}
