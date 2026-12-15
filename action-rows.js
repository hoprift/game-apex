import {length,citySplit,forked,dirt,divided,jumps} from './route.js'
import {obstacles} from './obstacles.js'
import {pads} from './pads.js'

export function actionRows(){
 const rows=[]
 for(let d=125;d<length-85;d+=10){
  if([d-8,d,d+8].some(s=>citySplit(s)||forked(s)||dirt(s)||divided(s)))continue
  if(jumps.some(j=>d>j-12&&d<j+170)||obstacles.some(o=>Math.abs(o.d-d)<24)||pads.some(([p])=>Math.abs(p-d)<12))continue
  rows.push(d)
  d+=260
 }
 return rows
}
