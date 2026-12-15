import {MathUtils} from 'three'
import {point,stations} from './route.js'

const {lerp,smoothstep}=MathUtils

// Keep the urban lots level with the road while preserving the foundations
// of the older towers on the next block.
export function coastGround(){
 const lights=[112,325].map(d=>{
  const {p,angle}=point(stations(d))
  return {x:p.x+65*Math.cos(angle),z:p.z-65*Math.sin(angle),y:p.y}
 })
 return (x,z,r,road,y)=>{
  if(r<17)return y
  const drive=smoothstep(x,340,360)*(1-smoothstep(x,570,590))*smoothstep(z,-185,-175)*(1-smoothstep(z,-155,-145))
  const fuel=smoothstep(x,335,350)*(1-smoothstep(x,430,445))*smoothstep(z,340,350)*(1-smoothstep(z,370,380))
  if(drive||fuel)return lerp(y,road-.5,Math.max(drive,fuel)*smoothstep(r,17,23))

  // A sandy crescent opens up on the outside of the last sweeping turn.
  if(x<205&&z>90){
   const shore=r+5*Math.sin(.036*x+.019*z)+2*Math.cos(.08*z)
   const beach=lerp(-.35,-4,smoothstep(shore,45,73))-smoothstep(shore,73,104)*8
   const outside=smoothstep(.74*z-x,58,98)
   return lerp(y,beach,outside*smoothstep(r,24,42)*smoothstep(z,90,170)*(1-smoothstep(x,155,205)))
  }
  // The existing lighthouse props sit on small tidal islands.
  for(const light of lights){
   const dx=x-light.x,dz=z-light.z
   if(Math.abs(dx)>20||Math.abs(dz)>20)continue
   const radius=Math.hypot(dx,dz)+1.4*Math.sin(dx*.4+dz*.23)
   y=Math.max(y,light.y+.4-7*smoothstep(radius,5,18))
  }
  return y
 }
}

export function coastTint(x,z,y,r,slope){
 if(y<1.1||x<205&&z>170&&x<.74*z-90&&r>24&&y<2.5)return 0xffd695
 if(slope>6)return 0x8c7793
 return 0x47ad76
}

export function coastVerge(d,side,j,water){
 if(water)return j<2?0xf9dfba:0xffcb83
 if(d<310||d>1290&&d<1680||d>2650&&d<2800||d>3150)
  return [0x625e7f,0xffdbbf,0xe4b7aa,0xe4b7aa,0xffdbbf,0x92778d][j]
 return side<0&&d>=2800?0xffd695:0x47ad76
}
