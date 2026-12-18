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

const navy='#25314b',white='#fff5de',sky='#23c4ce',red='#df304e'
function person(x,z,h,shirt,skin,pose){
 const start=parts.length
 const vendor=pose===0
 for(const s of [-1,1]){
  const foot=s*.133
  box('Shoe',[foot,.066,.037],[.18,.13,.32],black)
  if(!vendor)box('Trousers',[foot,.458,0],[.17,.758,.198],navy)
  const hand=s<0&&pose===1?[-.385,.91,.16]:vendor?[s*.32,1.12,.385]:[s*(pose===3?.61:.433),pose===3?1.796:1.99,.18]
  const elbow=vendor?[s*.346,1.03,.095]:hand[1]<1?[-.32,1.13,.052]:[s*.438,1.618,.07]
  line('Sleeve',.09,shirt,[s*.18,1.363,0],elbow,hand)
  oval('Hand',hand,[.18,.221,.183],skin)
 }
 add('cylinder','Tunic',[0,vendor?.775:1.126,0],[.545,vendor?1.36:.646,.354],shirt)
 oval('Face',[0,1.626,.017],[.407,.444,.402],skin)
 oval('Hair',[0,1.758,-.019],[.455,.248,.42],vendor?white:black)
 box('Sunglasses',[0,1.658,.181],[.36,.083,.061],black)
 box('Smile',[0,1.541,.177],[.104,.026,.021],white)
 oval('Scarf',[0,1.452,0],[.444,.125,.402],pose===3?sky:gold)
 if(vendor){
  oval('Turban',[0,1.839,-.033],[.462,.197,.452],white,0,.14)
  oval('Beard',[0,1.504,.09],[.368,.175,.218],black)
  box('Embroidered seam',[0,.816,.163],[.043,1.26,.019],gold)
  add('cylinder','Belt',[0,1.014,0],[.56,.119,.368],red)
  add('cylinder','Tray',[0,1.193,.395],[.697,.057,.54],gold)
  for(const a of [-1,0,1])for(const b of [-1,1])oval('Orange',[a*.164,1.283,.395+b*.08],[.176,.176,.176],a===0?'#ffcb36':'#ff7514')
  oval('Orange',[0,1.394,.395],[.176,.176,.176],'#ff8b14')
 }else if(pose===1){
  oval('Baseball cap',[0,1.807,0],[.478,.232,.463],red)
  oval('Visor',[0,1.739,.19],[.403,.043,.39],red)
  box('Scarf end',[.135,1.249,.153],[.11,.402,.041],gold,0,.062)
  box('Scarf stripe',[.146,1.114,.177],[.111,.044,.017],red)
 }else if(pose===2){
  oval('Bun',[0,1.9,-.085],[.244,.228,.234],black)
 }else if(pose===3){
  oval('Sun hat',[0,1.744,0],[.644,.068,.601],gold)
  add('cylinder','Crown',[0,1.827,0],[.488,.146,.449],gold)
 }else oval('Curls',[0,1.802,-.062],[.495,.337,.465],brown)
 const move=([u,v,w])=>[x+u*h,v*h,z+w*h]
 for(const p of parts.slice(start)){
  if(p.path){p.path=p.path.map(move);p.radius*=h}
  else {p.at=move(p.at);p.size=p.size.map(t=>t*h)}
 }
}
person(0,0,1,0,'#ac5934',0)
const vendor=asset('Cairo Vendor',['#178a95',gold,white])
parts=[]
person(0,0,1,0,'#995332',1)
const spectator=asset('Cairo Spectator',['#4776da',gold,red])
parts=[]
person(-1.06,-.216,.94,0,'#ac5837',2)
person(0,.224,.80,1,'#da8444',3)
person(1.11,-.177,1,2,'#763c29',4)
const group=asset('Cairo Visitors',[red,'#963ecc',sky])
parts=[]
oval('Body',[0,.092,0],[.136,.129,.256],0,-.224)
oval('Neck',[0,.143,.087],[.105,.135,.108],1)
oval('Head',[0,.187,.105],[.101,.106,.112],2)
add('cone','Beak',[0,.182,.175],[.027,.073,.028],cream,1.68)
oval('Tail',[0,.076,-.131],[.118,.038,.157],2,.18)
for (const s of [-1,1]){
 oval('Eye',[s*.042,.198,.126],[.014,.016,.018],gold)
 oval('Wing',[s*.127,.156,0],[.291,.054,.197],0,0,s*.394)
 for(let i=0;i<5;i++)oval('Primaries',[s*(.277-i*.014),.219-i*.004,.046-i*.035],[.208-i*.011,.024,.055],2,0,s*.19)
 oval('Wing bar',[s*.178,.2,-.017],[.026,.018,.158],2,0,s*.39)
}
const pigeon=asset('Cairo Pigeon',['#96a3b8','#157675','#353657'])
const animals=[vendor,spectator,group,pigeon]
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
  notes.push(['',a.name,'Cairo · Straßenleben',entry.id,dimensions.join(' × '),tris.join(' / '),'Revision 1, +Z',''].join(' | ').trim())
 }
}
if(notes.length) fs.writeFileSync(studio+'/library/Racing-Cairo-People.md',['# Apex Rush · Cairo · Straßenleben','','| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 | Hinweis |','|---|---|---|---|---|---|',...notes,''].join('\n'),{flag:'wx'})

if(process.argv.includes('--preview')){
 const bundle=require('esbuild').buildSync({stdin:{contents:"import {preview} from './render.ts';import {ready} from './quality.ts';window.draw=async a=>{await ready;return a.flatMap(item=>['front','angle','front'].map((view,i)=>preview(item,view,300,i===2?2:0)))}",resolveDir:studio},write:false,bundle:true})
 const browser=await require('playwright').chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try {
 const page=await browser.newPage({viewport:{width:900,height:1200}})
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.evaluate(async a=>{document.body.style='margin:0;background:#c0d0dd;display:grid;grid-template-columns:repeat(3,300px)';for(const src of await window.draw(a)){const i=new Image;i.src=src;document.body.append(i);await i.decode()}},animals)
 await page.screenshot({path:'progress/cairo/people.png'})
 } finally {await browser.close()}
}



