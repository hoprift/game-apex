import {registerHooks} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {prepareForma} from './forma-assets.js'
import {soleScenery} from './sole-forma.js'
const original=execFileSync('git',['show','5e5d28b:sole-forma.js'],{encoding:'utf8'})
const h=registerHooks({load(url,ctx,next){if(url.endsWith('/sole-forma.js?before'))return {source:original,format:'module',shortCircuit:true}; return next(url,ctx)}})
const before=await import('./sole-forma.js?before')
h.deregister()
await prepareForma('sole',async url=>new Response(await readFile(url)))
function make(create){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,440)
 const {place,finish}=create(scene)
 for(let i=0;i<2000;i++)place('Sole Piazza Lamp',i%2?7:-7,0,-(i>>1),0,1,1,1,i%3?0x00ff00:0xff0000)
 const draw=finish()
 return digest=>{
  const hash=createHash('sha256')
  let bytes=0
  for(let f=0;f<600;f++){
   camera.position.z=-f/10
   const old=scene.children.map(m=>m.instanceMatrix.version)
   draw(camera)
   for(const [i,m] of scene.children.entries())for(const attr of [m.instanceMatrix,m.instanceColor]){
    if(!attr||!m.count)continue
    if(old[i]!==m.instanceMatrix.version)bytes+=4*(attr.updateRanges[0]?.count??attr.array.length)
    if(digest)hash.update(attr.array.subarray(0,m.count*attr.itemSize))
   }
  }
  return {bytes,hash:hash.digest('hex')}
 }
}
console.log(process.version)
const runs=[make(before.soleScenery),make(soleScenery)]
for(const run of runs)console.log(run(true))
const times=[[],[]]
for(let i=0;i<9;i++)for(const j of [i%2,1-i%2]){
 const start=performance.now()
 runs[j](false)
 times[j].push(performance.now()-start)
}
console.log(times.map(t=>t.sort((a,b)=>a-b)[4]))
