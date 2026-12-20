import {createGameRuntime} from './forma-game.js'
import {decodeRacing,encodeRacing} from './racing-codec.js'
// Keep URL creation lazy, including in file:// builds with embedded JSON.
// Add one literal URL per migrated course so Vite fingerprints each file separately.
const packages=new Map(import.meta.solePreview ? [
 ['sole',()=>new URL('./forma-sync/sole.json',import.meta.url)],
 ['specials',()=>new URL('./forma-sync/specials.json',import.meta.url)]
] : [
 ['fleet',()=>new URL('./forma-sync/fleet.json',import.meta.url)],
 ['lobby',()=>new URL('./forma-sync/lobby.json',import.meta.url)],
 ['workshop',()=>new URL('./forma-sync/workshop.json',import.meta.url)],
 ['specials',()=>new URL('./forma-sync/specials.json',import.meta.url)],
 ['lava',()=>new URL('./forma-sync/lava.json',import.meta.url)],
 ['hawaii',()=>new URL('./forma-sync/hawaii.json',import.meta.url)],
 ['savanna',()=>new URL('./forma-sync/savanna.json',import.meta.url)],
 ['moon',()=>new URL('./forma-sync/moon.json',import.meta.url)],
 ['vegas',()=>new URL('./forma-sync/vegas.json',import.meta.url)],
 ['jungle',()=>new URL('./forma-sync/jungle.json',import.meta.url)],
 ['atlantis',()=>new URL('./forma-sync/atlantis.json',import.meta.url)],
 ['pirate',()=>new URL('./forma-sync/pirate.json',import.meta.url)],
 ['factory',()=>new URL('./forma-sync/factory.json',import.meta.url)],
 ['medieval',()=>new URL('./forma-sync/medieval.json',import.meta.url)],
 ['port',()=>new URL('./forma-sync/port.json',import.meta.url)],
 ['dubai',()=>new URL('./forma-sync/dubai.json',import.meta.url)],
 ['sakura',()=>new URL('./forma-sync/sakura.json',import.meta.url)],
 ['coast2',()=>new URL('./forma-sync/coast2.json',import.meta.url)],
 ['alpine',()=>new URL('./forma-sync/alpine.json',import.meta.url)],
 ['mesa',()=>new URL('./forma-sync/mesa.json',import.meta.url)],
 ['cairo',()=>new URL('./forma-sync/cairo.json',import.meta.url)],
 ['rio',()=>new URL('./forma-sync/rio.json',import.meta.url)],
 ['leipzig',()=>new URL('./forma-sync/leipzig.json',import.meta.url)],
 ['santorini',()=>new URL('./forma-sync/santorini.json',import.meta.url)],
 ['sole',()=>new URL('./forma-sync/sole.json',import.meta.url)]
])
const enabled=new URLSearchParams(globalThis.location?.search).get('forma')!=='0'
// Core packages stay available while the player switches courses.
const packageBudget=24*1024*1024
export const formaRuntime=createGameRuntime({budget:packageBudget})
const numeric=a=>Array.isArray(a)||ArrayBuffer.isView(a)
export const formaAssets=formaRuntime.get

function validLevel({position,color,index}={}){
 return numeric(position)&&position.length>0&&position.length%3===0&&position.every(Number.isFinite)&&
  numeric(color)&&color.length===position.length&&color.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&
  numeric(index)&&index.length%3===0&&(!index.length?position.length%9===0:
   index.every(i=>Number.isInteger(i)&&i>=0&&i<position.length/3))
}

function validModel(asset){
 return Array.isArray(asset?.lods)&&asset.lods.length===3&&asset.lods.every(level=>level&&validLevel(level))
}
function validPart(asset){
 return validModel(asset)&&Array.isArray(asset.offset)&&asset.offset.length===3&&asset.offset.every(Number.isFinite)
}

async function readPackage(url,request){
 if((url.hash||url.pathname).endsWith('.bin')){
  if(url.hash.startsWith('#forma-')){
   const raw=atob(document.getElementById(url.hash.slice(1)).textContent)
   return decodeRacing(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
  }
  const response=await request(url,{signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error('HTTP '+response.status)
  return decodeRacing(await response.arrayBuffer())
 }
 if(url.hash.startsWith('#forma-'))return JSON.parse(document.getElementById(url.hash.slice(1)).textContent)
 const response=await request(url,{signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error('HTTP '+response.status)
 return response.json()
}

// Track data uses an LRU budget. Failures are retried on the next selection.
export function prepareForma(id,request=fetch){
 const url=packages.get(id)
 if(!enabled||!url)return
 return formaRuntime.prepare(id,async()=>{
  const data=await readPackage(url(),request)
  const assets=Object.create(null)
  for(const [name,asset] of Object.entries(data)){
   if(id==='lobby'&&asset?.lods?.length===1&&validLevel(asset.lods[0]))assets[name]=asset
   else if(asset?.joints?validPart(asset)&&Object.values(asset.joints).every(validPart):validModel(asset))assets[name]=asset
  }
  const first=Object.values(assets)[0]
  if(!first)throw Error('No valid models')
  const buffer=first.lods[0].position.buffer
  if(buffer)return {value:assets,bytes:buffer.byteLength}
  const bytes=JSON.stringify(assets).length*2
  // Large development JSON packs use the same compact storage as release builds.
  if(bytes>packageBudget){
   const packed=encodeRacing(assets)
   return {value:decodeRacing(packed.buffer),bytes:packed.byteLength}
  }
  return {value:assets,bytes}
 },{
  keep:['fleet','lobby','specials','workshop'].includes(id),
  onError:error=>console.warn('[Forma] '+id+' package unavailable',error)
 })
}

// Only race entry points need the shared props. Keep the menu and isolated previews lazy.
export function prepareCourse(id,request=fetch){
 if(!packages.has(id)||id==='specials')return
 const track=prepareForma(id,request),shared=prepareForma('specials',request)
 if(track&&shared)return Promise.all([track,shared])
 return track||shared
}
