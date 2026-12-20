import {materialReaction} from '@kern/runtime'
import {course,dirt,inSector} from './route.js'
import {beach,submerged} from './specials.js'

export function roadFinish(car){
 const {distance:d,x,time}=car
 const sand=beach(d,x)
 if((course.zone===9&&inSector(d))||(sand&&submerged(d,x,time)))return 'wet'
 if(course.zone===1&&inSector(d)&&!dirt(d))return 'ice'
 return sand||dirt(d)&&x< -1.6?'sand':'asphalt'
}

// Sound and tyre spray share the same slide profile without per-frame allocation.
const slides=new Map()
export function slideSurface(finish){
 if(!slides.has(finish))slides.set(finish,materialReaction(finish,'slide').surface)
 return slides.get(finish)
}
