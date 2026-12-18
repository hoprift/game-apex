import {createRequire} from 'node:module'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {schema} from '../../../agent-threejs-os/catalog.ts'
import {optimized,audit,dispose} from '../../../agent-threejs-os/quality.ts'
import {stats} from '../../../agent-threejs-os/model.ts'
import {glb} from '../../../agent-threejs-os/glb.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {save} from '../../../agent-threejs-os/library.ts'
import {approve} from '../../../agent-threejs-os/src/library/store.ts'
const studio=resolve('../agent-threejs-os')
const require=createRequire(studio+'/package.json')
process.env.FORMA_LIBRARY=studio+'/library'
let parts=[]
const add=(type,name,at,size,color=0,pitch=0,roll=0)=>parts.push({name,type,at,size,color,pitch,roll})
const oval=(...args)=>add('sphere',...args)
const box=(...args)=>add('box',...args)
const line=(name,radius,color,...path)=>parts.push({name,type:'pipe',radius,color,path,at:[0,0,0],size:[1,1,1]})
const asset=(name,colors)=>schema.parse({name,kind:'assembly',width:1,height:1,depth:1,count:4,seed:42,colors,parts})
const brown='#78442e',black='#231e2b',cream='#ffdb96',gold='#ffbe37'
oval('Torso',[0,1.43,0],[.94,1.04,2.1])
oval('Hump',[0,1.83,-.12],[.77,.94,1.28],0,.13)
oval('Croup',[0,1.51,-.66],[.82,.81,.94])
oval('Shoulder',[0,1.44,.68],[.79,.93,.88])
line('Neck',.181,0,[0,1.4,.74],[0,1.45,1.1],[0,1.68,1.35],[0,2.07,1.42],[0,2.33,1.49])
oval('Throat',[0,1.5,1.06],[.47,.47,.77],0,-.4)
oval('Head',[0,2.36,1.53],[.44,.44,.60])
oval('Muzzle',[0,2.29,1.81],[.36,.27,.39],cream,.16)
oval('Chin',[0,2.215,1.8],[.31,.18,.34],brown)
oval('Halter',[0,2.315,1.717],[.395,.35,.08],1,.18)
line('Tail',.034,brown,[0,1.66,-1.03],[0,1.32,-1.2],[.09,1,-1.24])
oval('Tail brush',[.1,.94,-1.24],[.14,.28,.14],brown)
for(const s of [-1,1]){
 const x=s*.24
 for(const d of [-1,1]){
  const z=d*.67+s*.08
  oval('Haunch',[x,1.21,z],[.36,.76,.44])
  const hock=z+(d<0?-.13:.01)
  line('Shank',.078,0,[x,1.26,z],[x,.62,hock],[x,.12,z])
  oval('Knee',[x,.62,hock],[.2,.22,.21],0)
  oval('Foot',[x,.088,z+.048],[.238,.20,.324],brown)
 }
 if(s<0)continue; const start=parts.length; oval('Ear',[.145*s,2.55,1.425],[.115,.249,.14],0,-.41,-s*.44)
 oval('Eye',[s*.185,2.404,1.595],[.072,.09,.078],black)
 oval('Nostril',[s*.09,2.33,1.94],[.037,.04,.05],brown)
 line('Bridle',.017,1,[.16*s,2.29,1.75],[.215*s,2.265,1.5],[.13*s,2.47,1.33])
 oval('Bell',[s*.21,2.24,1.52],[.072,.088,.072],gold)
 box('Saddle cloth',[.405*s,1.65,-.08],[.095,.7,1.04],1,0,s*.22)
 box('Woven border',[.506*s,1.385,-.08],[.045,.082,1.045],2,0,s*.22)
 for(let t=-2;t<=2;t++){
  box('Diamond',[.477*s,1.607,t*.19-.08],[.035,.13,.13],t%2?gold:cream,.785,s*.22)
  oval('Tassel',[.498*s,1.27,t*.224-.08],[.067,.14,.074],t%2?gold:1); for(const part of parts.slice(start))part.mirror=true
 }
}
oval('Saddle',[0,2,-.08],[.97,.78,1.21],1)
const camel=asset('Cairo Dromedary',['#ce8644','#b92439','#087d88'])
parts=[]
oval('Body',[0,.525,0],[.3,.32,.6],0,-.14)
oval('Feather tips',[0,.484,-.22],[.24,.15,.36],1,-.15)
line('Neck',.05,0,[0,.56,.17],[0,.69,.25],[0,.865,.13],[0,1,.21])
oval('Head',[0,1.012,.22],[.153,.143,.235])
add('cone','Bill',[0,1.002,.426],[.058,.293,.06],2,1.62)
for (const s of [-1,1]){
 const x=.056*s,z=.055*s
 line('Leg',.015,black,[x,.495,0],[x,.24,z-.059],[x,.019,z])
 oval('Foot',[x,.016,z+.034],[.053,.035,.149],2)
 oval('Wing',[s*.105,.536,-.058],[.134,.237,.543],1,-.19)
 oval('Iris',[s*.057,1.025,.258],[.033,.035,.035],2)
 oval('Pupil',[s*.069,1.026,.26],[.016,.021,.022],black)
 line('Crest',.014,black,[s*.059,1.046,.241],[s*.049,1.05,.154],[s*.023,.985,.046])
}
const heron=asset('Cairo Nile Heron',['#fffdf2','#7d9bb5','#ff9b24'])
const animals=[camel,heron]
const notes=[]
for (const a of animals){
 const tris=[]
 let dimensions
 for(const l of [0,1,2]){
  const m=await optimized(a,l)
  const {size,triangles}=stats(m)
  if(!l) dimensions=size
  tris.push(triangles)
  console.log(a.name,l,size,triangles,m.geometry.boundingBox.min.y,audit(m))
  dispose(m)
  await new GLTFLoader().parseAsync(await glb(a,l),'')
 }
 if(process.argv.includes('--save')){
  const entry=save(a)
  approve(entry.id,entry.revision,'Cairo')
  notes.push(['',a.name,'Cairo · Tiere',entry.id,dimensions.join(' × '),tris.join(' / '),'Revision 1, +Z',''].join(' | ').trim())
 }
}
if(notes.length) fs.writeFileSync(studio+'/library/Racing-Cairo-Animals.md',['# Apex Rush · Cairo · Tiere','','| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 | Hinweis |','|---|---|---|---|---|---|',...notes,''].join('\n'),{flag:'wx'})

if(process.argv.includes('--preview')){
 const bundle=require('esbuild').buildSync({stdin:{contents:"import {preview} from './render.ts';import {ready} from './quality.ts';window.draw=async a=>{await ready;return a.flatMap(item=>['side','angle','side'].map((view,i)=>preview(item,view,300,i===2?2:0)))}",resolveDir:studio},write:false,bundle:true})
 const browser=await require('playwright').chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try {
 const page=await browser.newPage({viewport:{width:900,height:600}})
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.evaluate(async a=>{document.body.style='margin:0;background:#c0d0dd;display:grid;grid-template-columns:repeat(3,300px)';for(const src of await window.draw(a)){const i=new Image;i.src=src;document.body.append(i);await i.decode()}},animals)
 await page.screenshot({path:'progress/cairo/animals.png'})
 } finally {await browser.close()}
}

