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

start('Spice Stall',[red,white,teal])
box('Counter',dark,[0,.51,.73],[4.58,1.02,1.17])
box('Trim',gold,[0,.88,1.32],[4.6,.1,.06])
box('Panel',2,[-1.79,.47,1.32],[.75,.54,.07],rep(5,.895,0,0))
box('Diamond',gold,[-1.79,.47,1.37],[.29,.29,.055],{roll:.785,...rep(5,.895,0,0)})
box('Timber',dark,[2.24,1.45,-1.15],[.14,2.9,.14],{...pair,...rep(2,0,0,2.2)})
box('Back shelves',shade,[0,1.14,-1.17],[4.5,2.28,.27])
box('Shelves',light,[0,1.13,-.94],[4.5,.1,.62],rep(2,0,.62,0))
for(const [i,c] of [teal,red].entries()){
 cyl('Spice tins',c,[-1.95,1.39+i*.62,-.91],[.41,.4,.41],rep(8,.55,0,0))
 cyl('Lids',gold,[-1.95,1.6+i*.62,-.91],[.45,.07,.45],rep(8,.55,0,0))
}
for(const s of [-1,1]){
 box('Tent canvas',0,[0,3.21,.73*s],[5,.09,1.65],{pitch:s*.42})
 box('Stripes',1,[-2,3.22,.73*s],[.44,.105,1.65],{pitch:s*.42,...rep(5,1,0,0)})
 box('Trim',0,[0,2.72,1.465*s],[5,.36,.08])
 box('Stripes',1,[-2,2.72,1.465*s],[.44,.36,.093],rep(5,1,0,0))
}
cyl('Bowls',light,[-1.8,1.156,.8],[.66,.3,.66],rep(6,.72,0,0))
for(const [i,c] of ['#BF2F24','#F79416','#9F3268','#77A440','#FAC21A','#E74A1D'].entries())
 p('cone','Ground spices',c,[-1.8+i*.72,1.51,.8],[.65,.43,.65])
start('Carpet Shop',[sand,red,teal])
box('Adobe',0,[0,4.75,-.53],[6.76,9.5,4.78])
box('Coping',white,[0,9.68,-.53],[7,.44,4.94])
box('Roof trim',shade,[0,9.28,-.53],[6.94,.27,4.88])
box('Store',dark,[0,1.63,1.88],[5.91,3.26,.15])
box('Door',blue,[0,1.42,1.97],[1.68,2.84,.12])
box('Lintel',shade,[0,3.43,2.35],[6.93,.29,1.27])
box('Canopy',2,[0,3.35,2.94],[6.95,.36,.13])
box('Fringe',gold,[-3.18,3.15,2.97],[.12,.25,.08],rep(17,.3975,0,0))
for(const y of [5.18,7.99]){
 box('Dark glass',blue,[1.65,y,1.9],[1.65,1.7,.14],pair)
 cyl('Arch',blue,[1.65,y+.79,1.9],[1.65,.14,1.65],{pitch:Math.PI/2,...pair})
 box('Mashrabiya',shade,[.92,y+.34,2],[.09,2.26,.14],{...pair,...rep(6,.291,0,0)})
 box('Lintel',light,[1.65,y-.91,2.03],[2.13,.22,.59],pair)
 box('Side niches',blue,[3.4,y,-1.86],[.1,1.71,.86],{...pair,...rep(3,0,0,1.29)})
}
box('Balcony',light,[0,4.13,2.37],[6.71,.21,1.16])
box('Balusters',dark,[-3.18,4.67,2.83],[.11,1.01,.12],rep(20,.335,0,0))
box('Rail',shade,[0,5.17,2.82],[6.66,.14,.21])
for(const [x,y,z,c] of [[-1.72,4.47,2.95,1],[1.72,4.47,2.95,2],[-1.87,1.57,1.98,2],[1.87,1.57,1.98,1]]){
 box('Carpet',c,[x,y,z],[1.56,1.81,.074])
 box('Hem',gold,[x,y-.74,z+.04],[1.49,.088,.028],rep(2,0,1.48,0))
 box('Medallion',white,[x,y,z+.04],[.86,.86,.036],{roll:.785})
 box('Star',dark,[x,y,z+.067],[.48,.48,.034],{roll:.785})
 box('Tassels',white,[x-.69,y-.97,z],[.063,.17,.06],rep(11,.138,0,0))
}
cyl('Rolls',1,[2.64,.63,2.49],[.34,1.26,.34],{...pair,...rep(2,.36,0,0)})
start('Cafe',[red,gold,teal])
cyl('Pole',dark,[1.84,1.48,0],[.09,2.96,.09],pair)
cyl('Table',white,[1.84,.9,0],[1.39,.14,1.39],pair)
cyl('Foot',blue,[1.84,.08,0],[.63,.16,.63],pair)
cyl('Stem',blue,[1.84,.46,0],[.162,.84,.162],pair)
for(const [x,col] of [[-1.84,0],[1.84,2]]){
 p('cone','Parasol',col,[x,2.98,0],[3.32,.72,3.32])
 cyl('Border',1,[x,2.59,0],[3.32,.14,3.32])
 ball('Tip',1,[x,3.35,0],[.19,.19,.19])
}
for(const z of [-1,1]){
 box('Seat',2,[1.84,.52,z*1.15],[.72,.15,.66],pair)
 box('Back',shade,[1.84,.82,z*1.46],[.72,.8,.1],pair)
 box('Slats',light,[1.56,1,z*1.46],[.07,.38,.14],{...pair,...rep(4,.185,0,0)})
 for(const x of [1.57,2.11])box('Legs',dark,[x,.25,z*1.15-.24],[.085,.5,.085],{...pair,...rep(2,0,0,.48)})
 cyl('Tea glass',red,[1.84,1.09,z*.45],[.18,.24,.18],pair)
}
start('Lantern',[blue,gold,'#FFE680'])
cyl('Base',0,[0,.13,0],[.72,.26,.72])
cyl('Foot',0,[0,.45,0],[.42,.64,.42])
cyl('Pole',0,[0,1.74,0],[.177,2.5,.177])
cyl('Brass trim',1,[0,.78,0],[.36,.1,.36],rep(2,0,1.94,0))
cyl('Tray',0,[0,2.88,0],[.73,.14,.73])
cyl('Glass',2,[0,3.24,0],[.63,.65,.63])
box('Frame',0,[0,3.24,.317],[.056,.66,.054],{repeat:6,radial:true})
cyl('Filigree',1,[0,3.06,0],[.69,.062,.69],rep(2,0,.37,0))
p('cone','Cap',0,[0,3.74,0],[.87,.41,.87])
ball('Finial',1,[0,3.94,0],[.17,.17,.17])
let notes='# Cairo · Bazaar\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Bazaar.md'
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



