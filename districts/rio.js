import {carnaval} from './rio-carnaval.js'
import buildCity from './rio-city.js'
import details from './rio-details.js'
import flora from './rio-flora.js'
import {birds} from './rio-birds.js'
import {rioCoast} from '../rio-coast.js'
import {point,extraWidth} from '../route.js'
import {channel} from '../rio-river.js'
import {rainforest} from './rio-rainforest.js'
import {cascade} from './rio-cascade.js'

// Rock outcrops and bromeliads continue the forest down to the road.
function serra({put,heightAt,clear,place}){
 let seed=412
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(const [a,b] of [[1040,1510],[2740,3940]])for(let d=a;d<b;d+=3+rand()*5){
  for(const s of [-1,1]){
   const offset=17+rand()*22+(s>0?extraWidth(d):0)
   const {p:{x,z},angle}=point(d,s*offset)
   const size=2+rand()*6
   if(channel(x,z,3)||!clear(x,z,size*.7))continue
   const y=heightAt(x,z)
   if(rand()<.38){
    if(!place?.('Rio Channel Boulder',x,y-size*.65,z,angle,size/4.3,size/3.9,size/4.4))put(0x748178,x,y,z,size*1.25,size*1.35,size,angle,'tree')
   }else{
    const color=rand()<.55?0x217446:0x5ca735,bloom=rand()<.25
    if(bloom&&place?.('Rio Channel Bloom Shrub',x,y+.55-size*.38,z,angle,size/3.8,(size*.6+1.9)/3.72,size/3.8))continue
    put(color,x,y+.55,z,size,size*.78,size*1.2,angle,'tree')
    if(bloom)for(let k=-1;k<=1;k++){
     put(0x248250,x+k*.85,y+size*.3,z,.81,3.8,.85,angle,'tree',-k*.63)
     put(k?0xff6532:0xffc42c,x+k*.95,y+size*.3+1.55,z,.47,.86,.54,angle,'tree',-k*.39)
    }
   }
  }
 }
}
export default function rio(ctx){
 const addresses=[]
 const city=buildCity({...ctx,addresses}),coast=rioCoast(ctx),parade=carnaval(ctx)
 const streets=details({...ctx,addresses})
 serra(ctx)
 flora(ctx)
 rainforest(ctx)
 const fly=birds(ctx),flow=cascade(ctx)
 return (time,d)=>{city(time,d);coast(time);parade(time,d);streets(time,d);fly(time,d);flow(time)}
}

