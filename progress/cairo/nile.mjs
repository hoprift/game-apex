import {preset} from '../../../agent-threejs-os/catalog.ts'
import {optimized,audit,dispose} from '../../../agent-threejs-os/quality.ts'
import {save,libraryDir} from '../../../agent-threejs-os/library.ts'
import {approve,writeMeta} from '../../../agent-threejs-os/src/library/store.ts'
import {writeFileSync,existsSync} from 'node:fs'
const assets=[], sand='#E1AD68',light='#F5CE8B',shade='#BA7541',dark='#724535',gold='#FFBA30',white='#FFF2C8',teal='#149897',blue='#215263',red='#D34938'
let parts
function start(name,colors=[sand,light,shade]){
 parts=[]
 assets.push({...preset('assembly'),name:'Cairo '+name,parts,colors})
}
function p(type,name,color,at,size,extra={}){
 parts.push({type,name,color,at,size,...extra})
}
function box(...args){p('box',...args)}
function ball(...args){p('sphere',...args)}
function cyl(...args){p('cylinder',...args)}
function soft(n,c,a,s,r,e){p('bevel',n,c,a,s,{segments:1,radius:r,...e})}
const pair={mirror:true},rep=(repeat,...step)=>({repeat,step})
const ink='#152C43',glass='#1E526A',chrome='#A4C4CC',azure='#157CC9'
const rope='#F9CE76',green='#4C923D',lime='#9EC544',leaf='#257044'
const line=(name,color,radius,...path)=>p('pipe',name,color,[0,0,0],[1,1,1],{path,radius})
start('Fishing Jetty')
for(const x of [-1.22,1.22]){
 box('Stringer',dark,[x,3.54,.6],[.26,.34,9])
 cyl('Pile',dark,[x,2.2,-3.66],[.34,4.4,.34],rep(3,0,0,3.4))
 cyl('Cap',white,[x,4.38,-3.66],[.37,.19,.37],rep(3,0,0,3.4))
}
box('Footway',shade,[0,3.8,-3.72],[2.98,.2,.39],rep(19,0,0,.4))
box('Ramp',sand,[0,4.44,-5.95],[2.97,.25,4.42],{pitch:.27})
box('Crossbeam',dark,[0,3.53,5.48],[8,.43,3.55])
box('Pier planks',sand,[-3.92,3.82,5.48],[.38,.2,3.72],rep(21,.39,0,0))
for(const z of [3.94,7.02]){
 cyl('Mooring pile',dark,[3.79,2.36,z],[.43,4.72,.43],pair)
 cyl('White tips',white,[3.79,4.64,z],[.46,.27,.46],pair)
 cyl('Hawser',rope,[3.79,4.22,z],[.51,.19,.51],pair)
}
for(const z of [4.1,6.91])cyl('Sunshade poles',dark,[-3.43,5.36,z],[.13,3,.13],rep(2,2.76,0,0))
box('Sunshade',teal,[-2.05,6.85,5.5],[3.58,.13,3.63])
box('Canvas stripes',white,[-3.51,6.86,5.5],[.29,.17,3.66],rep(5,.73,0,0))
box('Hem',blue,[-2.05,6.69,7.28],[3.6,.33,.15])
box('Fish boxes',shade,[-2.79,4.22,5.12],[1.06,.61,.8],rep(2,0,0,.84))
box('Box rims',light,[-2.79,4.49,5.12],[1.11,.12,.83],rep(2,0,0,.84))
cyl('Basket',gold,[-1.53,4.27,5.84],[.8,.72,.8])
cyl('Lid',dark,[-1.53,4.63,5.84],[.84,.09,.84])
line('Safety rope',rope,.058,[-1.22,4.27,-3.66],[-1.22,4, -2],[-1.22,4.27,-.26],[-1.22,4,1.5],[-1.22,4.27,3.14])
start('Fishing Skiff')
const sections=[[-3.8,.74,1.24],[-2.5,1.16,1.06],[1.75,1.16,1.04],[3,.83,1.19],[4.12,.08,1.58]]
function strake(name,color,lo,hi){
 const v=[],f=[]
 for(const [i,[z,w,y]] of sections.entries()){
  const a=i*4
  for(const [s,t] of [[-1,lo],[1,lo],[1,hi],[-1,hi]])v.push([s*w*(.64+.36*t),y*t,z])
  if(i)for(const k of [0,1,2,3]){
   const j=(k+1)%4
   f.push([a-4+k,a-4+j,a+j,a+k])
  }
 }
 f.push([0,3,2,1],[16,17,18,19])
 p('mesh',name,color,[0,0,0],[1,1,1],{mesh:{v,f}})
}
strake('Painted hull',teal,0,.77)
strake('Ivory stripe',white,.77,.91)
strake('Gunwale',red,.91,1)
box('Deck boards',shade,[0,1.06,-.32],[1.83,.08,4.52])
box('Benches',light,[0,1.18,-2],[2.22,.16,.41],rep(3,0,0,1.8))
box('Outboard',ink,[0,1.15,-3.85],[.67,.88,.71])
box('Motor cover',red,[0,1.59,-3.85],[.72,.17,.75])
cyl('Bamboo poles',dark,[.91,2.06,-2.61],[.09,2.12,.09],{...pair,...rep(2,0,0,2.23)})
box('Canvas',blue,[0,3.1,-1.5],[2.34,.14,2.86])
box('Canvas bands',white,[-.93,3.12,-1.5],[.23,.16,2.89],rep(4,.62,0,0))
box('Catch crate',gold,[.39,1.38,.64],[.83,.58,1.03])
box('Ice',white,[.39,1.68,.64],[.75,.04,.86])
ball('Tilapia',glass,[.25,1.74,.61],[.21,.16,.72],rep(2,.31,0,0))
for(const x of [-1,1]){
 line('Oar',dark,.07,[x*.38,1.33,-.74],[x*1.35,1.16,.5],[x*1.38,.91,2.22])
 box('Paddle',sand,[x*1.38,.87,2.22],[.2,.11,.73],{pitch:.15})
}
const skin='#A4613F'
box('Seat',dark,[0,1.38,-2.03],[.66,.35,.58])
cyl('Skipper',white,[0,1.87,-2.04],[.61,.78,.56])
ball('Face',skin,[0,2.44,-2],[.46,.56,.47])
cyl('Hat',gold,[0,2.65,-2],[.81,.08,.81])
cyl('Crown',sand,[0,2.75,-2],[.46,.21,.46])
for(const s of [-1,1])line('Arms',skin,.095,[s*.21,2.05,-2],[s*.38,1.76,-1.83],[s*.26,1.79,-1.48])
start('Nile Angler')
box('Shoes',dark,[.15,.09,0],[.21,.18,.38],pair)
box('Legs',blue,[.15,.55,0],[.22,.84,.24],pair)
cyl('Shirt',white,[0,1.22,0],[.62,.76,.51])
ball('Head',skin,[0,1.81,.03],[.46,.52,.45])
cyl('Sun hat',sand,[0,1.99,0],[.95,.08,.95])
cyl('Crown',gold,[0,2.1,0],[.54,.24,.54])
for(const s of [-1,1])line('Sleeves',teal,.109,[s*.23,1.44,0],[s*.36,1.14,.31],[0,1.34,.59])
line('Bamboo rod',dark,.037,[0,1.17,.23],[0,1.95,2],[0,2.43,3.55],[0,2.57,4.73])
line('Fishing line',white,.012,[0,2.57,4.73],[0,.06,4.73])
ball('Float',red,[0,.08,4.73],[.15,.16,.15])
start('Nile Fig')
cyl('Trunk',dark,[0,2.08,0],[.81,4.16,.81])
for(let i=0;i<5;i++){
 const a=i*2.4,x=2.41*Math.cos(a),z=2.41*Math.sin(a),y=4.2+i*.47
 line('Bough',dark,.22,[0,2.21,0],[x*.69,y-1.11,z*.69],[x,y,z])
 ball('Crown',[green,leaf,lime][i%3],[x,y,z],[4.84,3.42,4.85],{segments:6})
}
ball('Upper leaves',green,[0,6.6,0],[5.49,3.74,5.52],{segments:6})
start('Reed Bed')
box('Root mat',leaf,[0,-.07,0],[4.12,.24,1.43])
for(let i=0;i<9;i++){
 const x=(i-4)*.43,z=Math.sin(i*1.7)*.56,h=1.19+.45*Math.sin(i*3.7)
 cyl('Stem',leaf,[x,h*.5,z],[.066,h,.066])
 cyl('Seed head',shade,[x,h+.1,z],[.15,.32,.15])
 for(const s of [-1,1])p('cone','Blade',s<0?green:lime,[x+s*.21,h*.36,z],[.28,h*.93,.24],{roll:-s*.47})
}
let notes='# Cairo · Nile\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Nile.md'
if(existsSync(dest))throw Error('Already saved')
for(const a of assets){
 const metrics=[]
 for(const lod of [0,1,2]){
  const m=await optimized(a,lod)
  metrics.push(audit(m))
  dispose(m)
 }
 const size=metrics[0].size.join(' × '),tris=metrics.map(m=>m.triangles).join(' / ')
 console.log(a.name,size,tris,metrics[0].warnings)
 if(process.argv.includes('--save')){
  const {id}=save(a)
  writeMeta(id,{track:'cairo',tags:['racing','cairo'],source:'Apex Rush · Cairo'})
  approve(id,1,'Codex')
  notes+='| '+a.name+' | Apex Rush Cairo | '+id+' | '+size+' | '+tris+' |\n'
 }
}
if(process.argv.includes('--save'))writeFileSync(dest,notes,{flag:'wx'})
