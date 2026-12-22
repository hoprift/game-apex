import {prepareCourse} from './forma-assets.js'
import {loadDistrict} from './districts/registry.js'
import {loadReference} from './medal-targets.js'

const wait=ms=>new Promise(done=>setTimeout(done,ms))
async function retry(load,timeout){
 for(let attempt=1;;attempt++){
  try{
   return await Promise.race([load(),wait(timeout).then(()=>{throw Error('Timeout')})])
  }catch(error){
   if(attempt===3)throw error
   await wait(attempt*500)
  }
 }
}

// Keep loaded code, share running downloads and let a failed one start again.
export function chunkLoader(timeout=15000){
 const loaded=new Set(),pending=new Map()
 return (key,load)=>{
  if(loaded.has(key))return
  if(!pending.has(key))pending.set(key,retry(load,timeout).then(()=>{loaded.add(key)}).finally(()=>pending.delete(key)))
  return pending.get(key)
 }
}
const chunk=chunkLoader()

export let raceWorld
// Returns nothing once the race can start immediately. Rejects if its code cannot be loaded.
export function prepareRace(id){
 const tasks=[
  chunk('world',async()=>{raceWorld=await import('./race-world.js')}),
  chunk('district/'+id,()=>loadDistrict(id)),
  chunk('reference/'+id,()=>loadReference(id)),
  prepareCourse(id)
 ].filter(Boolean)
 if(tasks.length)return Promise.all(tasks)
}
// Fetch ahead without reporting errors. Starting the race tries again.
export function preloadRace(id){
 prepareRace(id)?.catch(error=>console.warn('Course preload',error))
}
export let createAudio
export function prepareAudio(){
 return chunk('audio',async()=>{({createAudio}=await import('./audio.js'))})
}
