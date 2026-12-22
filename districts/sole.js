export {buildSole} from '../sole.js'
import {soleActor} from '../sole-forma.js'
// The cable car traverses the valley from the outskirts to the sanctuary.
// Keep the boarding platforms and the two intermediate pylons clear of trees.
const stations=[[236,21,53,1],[949,55,159,-1]]
export const reserve=(x,z)=>stations.some(([a,b])=>Math.abs(x-a)<24&&Math.abs(z-b)<16)||
 Math.hypot(x-556.85,z-36.3)<12||Math.hypot(x-806.4,z-48.2)<12

export default function sole({scene,put,heightAt}){
 const cream=0xffe6af,stone=0xb67e58,brick=0xc25132,glass=0x205170,teal=0x186362
 for(const [x,z,height,dir] of stations){
  // The cabin reverses 7.13 metres from the end of the cable.
  const floor=height-8.5+dir*1.06-(dir<0?2.16:.2)
  const base=heightAt(x,z)-4
  const center=x+dir*6
  // Fit both platform and roof to the cabin, extending only the foundation below.
  const scale=(height+3.5-floor)/(21.46-10.2),bottom=floor-10.2*scale
  if(!soleActor(scene,'Sole Valley Station',center,bottom,z,dir<0?Math.PI:0,1,scale,1)){
   put(stone,center,(floor+base)/2,z,15,floor-base,13)
   put(cream,center,floor-.2,z,17,.4,14)
   put(brick,center,height+3,z,18,1,16)
   put(cream,center,height+2.35,z,17,.4,15)
   put(teal,x-dir*1.6,height-3.5,z,1,12,14)
   for(const s of [-1,1]){
    for(let j=0;j<4;j++)put(cream,x+dir*j*4.4,height-3.6,z+s*6.2,.52,12.4,.52)
    put(glass,center,height-3.25,z+s*6.2,15,.9,.18)
    for(let y=floor-3;y>base+4;y-=5){
     put(cream,center,y-1.6,z+s*6.5,15.4,.35,.55)
     for(let i=0;i<4;i++)put(glass,x+dir*(.8+3.46*i),y,z+s*6.51,2.1,2.5,.18)
    }
   }
  }else if(bottom>base)put(stone,center,(bottom+base)/2,z,15,bottom-base,13)
  // Elevator shaft facing the arrival plaza, outside the cable alignment.
  if(soleActor(scene,'Sole Plaza Lift',center,base,z-8.6,Math.PI,1,(height-base+.3)/18.3,1))continue
  put(teal,center,(base+height)/2,z-8,5,height-base,3)
  put(cream,center,height,z-8,5.6,.6,3.8)
  put(glass,center,(base+height)/2,z-9.6,3.1,height-base,.25)
 }
}
