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
start('Metro')
soft('Carriage',white,[0,2.1,0],[3.32,3.54,16],.35)
box('Blue skirt',azure,[0,.82,0],[3.38,.74,15.92])
box('Gold lining',gold,[0,1.28,0],[3.39,.11,15.91])
box('Windows',glass,[1.66,2.56,-6.8],[.08,1.21,1.33],{...pair,...rep(9,0,0,1.7)})
for(const z of [-5.1,5.1]){
 box('Sliding doors',azure,[1.71,2.06,z],[.11,2.98,1.69],pair)
 box('Door panes',ink,[1.78,2.57,z],[.055,1.23,1.42],pair)
 box('Seam',chrome,[1.82,2.07,z],[.04,2.9,.05],pair)
 box('Bogie',ink,[0,.25,z],[2.12,.5,2.75])
 box('Vent',chrome,[0,4,z],[2,.31,3])
}
for(const z of [-8,8]){
 box('Cab window',ink,[0,2.55,z],[2.86,1.47,.07])
 box('Headlamp',gold,[1,1.54,z],[.5,.28,.14],pair)
}
start('Viaduct')
box('Spine',shade,[0,.54,0],[3.6,1.08,24])
box('Deck',light,[0,1.22,0],[5.3,.55,24])
box('Lip',teal,[2.52,1.62,0],[.25,.4,24],pair)
box('Rail',ink,[.86,1.59,0],[.17,.2,24],pair)
box('Ties',dark,[0,1.52,-11.5],[2.72,.1,.36],rep(24,0,0,1))
start('Metro Pier')
box('Column',sand,[0,9,0],[1.68,18,1.72])
box('Recess',shade,[.84,9,0],[.1,16,.91],pair)
box('Brace',light,[1.01,17.35,0],[.68,3.15,1.75],{...pair,roll:-.65})
box('Capital',teal,[0,19,0],[4.4,2,2.12])
start('Taxi')
soft('Cab',white,[0,.66,0],[1.99,.84,4.55],.22)
soft('Glazing',glass,[0,1.14,-.27],[1.8,.85,2.96],.26)
soft('Roof',white,[0,1.54,-.27],[1.71,.16,2.48],.07)
box('Pillar',white,[.9,1.27,-.32],[.04,.56,.11],pair)
box('Checker band',ink,[.991,.85,-1.8],[.04,.14,.18],{...pair,...rep(11,0,0,.36)})
box('Roof sign',gold,[0,1.73,0],[.68,.22,.29])
box('Lamp',gold,[.61,.71,2.26],[.46,.21,.08],pair)
box('Brake light',red,[.65,.71,-2.26],[.46,.24,.08],pair)
box('Grille',ink,[0,.65,2.28],[.72,.26,.05])
for(const z of [-1.46,1.46]){
 cyl('Tyre',ink,[.92,.35,z],[.7,.3,.7],{...pair,roll:Math.PI/2})
 cyl('Hub',chrome,[1.09,.35,z],[.39,.03,.39],{...pair,roll:Math.PI/2})
}
let notes='# Cairo · Transit\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Transit.md'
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

