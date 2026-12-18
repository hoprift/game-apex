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
function taper(n,c,a,w,h,d,top,deep=top){
 const ring=(x,y,z)=>[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]]
 p('mesh',n,c,a,[1,1,1],{mesh:{v:[...ring(w/2,0,d/2),...ring(top/2,h,deep/2)],f:[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]}})
}
start('Giza Pyramid')
for(let i=0;i<30;i++){
 const w=100-i*3.125
 taper('Limestone course '+(i+1),[0,'#EFBF77',0,'#E7B270','#DFA666'][i%5],[0,i*2,0],w,2,w,w-2.67)
}
taper('Casing',1,[0,60,0],6.25,2.4,6.25,2.5)
taper('Pyramidion',gold,[0,62.4,0],2.5,1.6,2.5,.025)
box('Entrance',dark,[0,4,46.6],[3.3,4,1.2],{pitch:-.66})
start('Great Sphinx')
soft('Plinth',2,[0,.9,0],[18,1.8,46],.8)
soft('Lion torso',0,[0,5,-4],[13,7.8,30],2.7)
soft('Haunches',0,[5.2,5,-12],[6.4,7.9,14],2.8,pair)
soft('Hind leg',1,[6.7,2.8,-6],[3.9,3.4,14],1.2,pair)
soft('Foreleg',0,[4.4,3.2,13],[4.6,3.9,17],1.1,pair)
soft('Toes',1,[2.8,2.9,20],[1.13,2.6,4.7],.5,{...pair,...rep(4,1.13,0,0)})
soft('Shoulders',0,[0,7,6],[13.2,9.6,11],2.6)
soft('Breast',1,[0,8,9],[7.6,8.5,6],1.7)
box('Dream stele',2,[0,3.8,13],[3,4.1,.95])
box('Stele inscription',dark,[0,4,13.5],[1.8,2.4,.08])
soft('Nemes crown',0,[0,17.1,6.9],[12,9.7,9],2.4)
soft('Nemes folds',0,[5.1,14.4,8],[4.1,10.6,6.5],1,{...pair,roll:.25})
box('Nemes incisions',2,[5.84,11,11.27],[3.63,.19,.15],{...pair,...rep(7,-.246,.96,0)})
soft('Face',1,[0,16.5,10.6],[7.1,8.3,6.6],1.75)
soft('Brow band',2,[0,20,10],[9.1,1,7.6],.38)
ball('Cobra',0,[0,20.6,13.7],[1.2,2.65,1.2])
ball('Ear',1,[3.79,16.3,10.8],[1.26,2.4,1.41],pair)
soft('Brow',shade,[1.65,18,13.88],[2.5,.51,.5],.18,{...pair,roll:.12})
ball('Eye recess',dark,[1.53,17.35,13.91],[2,.54,.24],pair)
ball('Eye',sand,[1.52,17.31,13.99],[1.24,.35,.29],pair)
soft('Nose bridge',0,[0,16.75,14.1],[1.1,2.3,1.18],.27)
soft('Lips',2,[0,14.97,13.9],[2.89,.59,.63],.28)
soft('Chin',1,[0,13.7,13.35],[3.6,1.82,1.21],.52)
start('Nile Houseboat',[white,teal,blue])
taper('Hull',2,[0,0,0],5.3,1.58,18,6.85,22.9)
box('Rubbing strake',red,[0,1.56,0],[7,.21,23])
box('Deck',0,[0,1.76,0],[6.91,.24,22.92])
box('Cabin',0,[0,3.16,-.6],[5.41,2.7,16])
box('Louver windows',2,[2.72,3.38,-7.2],[.14,1.65,1.46],{...pair,...rep(8,0,0,1.91)})
box('Shutter',1,[2.76,3.38,-8],[.13,1.8,.26],{...pair,...rep(8,0,0,1.91)})
box('Salon glass',2,[-1.74,3.4,7.44],[1.44,1.56,.14],rep(3,1.74,0,0))
box('Promenade',1,[0,4.52,-.65],[6.95,.35,17.4])
for(const y of [1.88,4.68]){
 box('Rail upright',dark,[3.32,y+.47,-8.7],[.11,.96,.12],{...pair,...rep(11,0,0,1.65)})
 box('Handrail',gold,[3.32,y+.92,-.45],[.16,.14,16.71],pair)
}
box('Canopy posts',dark,[2.72,5.88,-7],[.16,2.61,.16],{...pair,...rep(5,0,0,2.6)})
box('Shade sail',0,[0,7.14,-1.8],[6.5,.18,12.64])
box('Awning stripes',red,[0,7.14,-7.48],[6.54,.27,.68],rep(9,0,0,1.39))
box('Seats',1,[1.97,5,-2],[1.21,.8,8.5],pair)
box('Pilot house',0,[0,5.72,5.9],[4.51,2.16,3.3])
box('Windshield',2,[0,6.07,5.9],[4.63,.88,3.45])
box('Pilot roof',1,[0,6.86,5.9],[5.25,.25,3.95])
cyl('Mast',dark,[0,6.85,7],[.1,3.28,.1])
for(const [i,c] of [blue,white,red].entries())box('Flag',c,[0,7.77+.27*i,6.25],[.07,.27,1.5])
start('Citadel Mosque',[white,teal,sand])
box('Prayer hall',0,[0,5.4,0],[24,10.8,21])
box('Cornice',2,[0,10.74,0],[25,.65,22])
cyl('Drum',2,[0,12,0],[15,3.6,15])
ball('Central dome',1,[0,13,0],[15.4,15.4,15.4])
cyl('Finial',gold,[0,21,0],[.31,3.8,.31])
ball('Orb',gold,[0,21.6,0],[1.31,1.31,1.31])
for(const z of [-7,7]){
 cyl('Corner drum',0,[8.6,11.36,z],[6,1.2,6],pair)
 ball('Corner dome',1,[8.6,11.89,z],[6.13,5.94,6.13],pair)
}
cyl('Minaret',0,[13.12,14,-8],[2.65,28,2.65],pair)
cyl('Minaret balcony',2,[13.12,16,-8],[4,.96,4],{...pair,...rep(3,0,5.3,0)})
cyl('Minaret lantern',2,[13.12,28.27,-8],[1.96,4,1.96],pair)
p('cone','Needle',1,[13.12,33.3,-8],[2.33,6.93,2.33],pair)
ball('Tip',gold,[13.12,36.64,-8],[.6,.6,.6],pair)
box('Arcade',blue,[-10,3.6,10.55],[2.86,6.6,.3],rep(6,4,0,0))
cyl('Arched lintel',blue,[-10,6.88,10.55],[2.86,.3,2.86],{pitch:Math.PI/2,...rep(6,4,0,0)})
box('Side niches',blue,[12,4,-7.65],[.28,5.72,1.94],{...pair,...rep(6,0,0,3.06)})
box('Entrance',2,[0,5,11],[5.81,10,2.31])
box('Door',dark,[0,3,12.16],[3.73,6,.22])
cyl('Portal',dark,[0,6,12.16],[3.73,.22,3.73],{pitch:Math.PI/2})
for(const tall of [true,false]){
 start(tall?'Downtown':'Terrace',[tall?'#E7B681':'#D68758',white,tall?teal:red])
 const w=tall?15.6:12.6,h=tall?19:10,d=tall?11:9
 box('Stucco',0,[0,h/2,-.54],[w,h,d])
 box('Roof parapet',1,[0,h,-.54],[w+.4,.68,d+.45])
 box('Penthouse',0,[-2,h+1.4,-1],[5,2.8,4])
 box('Penthouse cap',1,[-2,h+2.85,-1],[5.3,.3,4.3])
 cyl('Water tank',blue,[3,h+1.15,-3],[2.5,2.2,2.5])
 for(let y=5;y<h;y+=3){
  box('Windows',blue,[-w*.38,y,d/2-.53],[1.56,2,.19],rep(6,w*.152,0,0))
  box('Side shutters',blue,[w/2,y,-d*.4],[.16,1.9,1.2],{...pair,...rep(4,0,0,d*.23)})
  box('Rear windows',blue,[-w*.38,y,-d/2-.54],[1.53,1.87,.17],rep(6,w*.152,0,0))
  box('Balcony',1,[w*.29,y-1,d/2+.03],[w*.355,.28,1.5],pair)
  box('Balustrade',2,[w*.29,y-.56,d/2+.76],[w*.355,.78,.14],pair)
 }
 box('Shops',dark,[-w*.36,1.42,d/2-.52],[w*.21,2.85,.19],rep(4,w*.24,0,0))
 box('Canopies',2,[-w*.36,3.15,d/2+.21],[w*.22,.24,1.89],{pitch:.27,...rep(4,w*.24,0,0)})
}
start('Tower',[sand,white,blue])
cyl('Podium',0,[0,1.9,0],[14,3.8,14])
cyl('Core',2,[0,33,0],[7.5,64,7.5])
for(let i=0;i<5;i++){
 for(const s of [-1,1])box('Lotus lattice',1,[0,10+i*12,3.88],[.38,12.88,.5],{roll:s*.32,repeat:12,radial:true})
}
cyl('Floor rings',0,[0,4,0],[8.95,.51,8.95],rep(6,0,12,0))
p('lathe','Crown',1,[0,64,0],[1,1,1],{profile:[[0,0],[4,0],[6.88,2],[6.88,3],[5.9,3],[5.9,5],[6.9,5],[6.9,5.6],[5,6.8],[0,6.8]]})
cyl('Observation deck',2,[0,68,0],[12.15,2,12.15])
cyl('Antenna',red,[0,75,0],[.44,10,.44])
start('Obelisk')
box('Pedestal',2,[0,.64,0],[3,1.28,3])
taper('Monolith',0,[0,1.28,0],2.25,14.4,2.25,1.37)
taper('Tip',gold,[0,15.68,0],1.37,1.32,1.37,.02)
for(const s of [-1,1]){
 box('Cartouche',2,[0,8.46,.913*s],[.76,10,.095],{pitch:-.0305*s})
 box('Glyph',1,[0,4,1.097*s],[.49,.32,.11],rep(7,0,1.42,-.0434*s))
 box('Reed',1,[.19,4.74,1.072*s],[.16,.71,.12],{...pair,...rep(6,0,1.42,-.0434*s)})
}
let notes='# Cairo · Architecture\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Architecture.md'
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

