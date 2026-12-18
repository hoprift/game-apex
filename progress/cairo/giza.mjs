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
start('Desert Pavilion')
const wine='#A4313A'
for(const side of [-1,1]){
 for(let i=0;i<5;i++){
  const color=i%4===0?blue:i%2===0?wine:white
  box('Striped canvas',color,[(i-2)*2.18,3.8,side*1.95],[2.19,.14,4.16],{pitch:side*.31})
  box('Valance',color,[(i-2)*2.18,2.95,side*3.93],[2.19,.49,.12])
  if(!i)box('Gold hem',gold,[0,2.75,side*3.93],[10.9,.09,.16])
 }
 cyl('Post',dark,[5,1.66,side*3.63],[.18,3.32,.18],pair)
 box('Low seat',wine,[4.27,.41,side*1.37],[1.11,.47,2.64],pair)
 box('Cushion',teal,[4.54,.87,side*1.37],[.51,.59,1.1],pair)
}
box('Ground cloth',wine,[0,.09,0],[10,.18,7.65])
box('Back drape',blue,[0,1.65,-3.69],[10,3.22,.14])
box('Woven bands',gold,[-4.7,1.6,-3.59],[.19,2.97,.1],rep(12,.85,0,0))
cyl('Ridge pole',dark,[5,2.25,0],[.22,4.5,.22],pair)
cyl('Tea tray',gold,[0,.55,0],[2.12,.13,2.12])
cyl('Stand',dark,[0,.34,0],[1,.47,1])
start('Lotus Gate')
box('Foundation',shade,[0,.35,0],[15,.7,4.4])
cyl('Base',sand,[5,.94,0],[3.6,.62,3.6],pair)
cyl('Column courses',light,[5,1.94,0],[2.47,1.47,2.47],{...pair,...rep(6,0,1.46,0)})
for(const y of [1.46,8.85,9.37]){
 cyl('Painted band',blue,[5,y,0],[2.55,.29,2.55],pair)
 cyl('Gold edge',gold,[5,y+.2,0],[2.56,.12,2.56],pair)
}
for(const side of [-1,1]){
 p('lathe','Lotus capital',teal,[side*5,9.8,0],[1,1,1],{profile:[[0,0],[1.2,0],[1.48,.66],[2.04,1.21],[2.04,1.42],[0,1.42]]})
 for(const z of [-1.22,1.22]){
  box('Cartouche',shade,[side*5,5.4,z],[.55,4.94,.1])
  box('Glyphs',gold,[side*5,3.46,z*1.05],[.35,.27,.11],rep(7,0,.62,0))
 }
}
box('Lintel',sand,[0,12,0],[15,1.64,3.6])
box('Cornice',light,[0,13,0],[15.53,.48,4.07])
for(const z of [-1.82,1.82]){
 box('Wing',blue,[2.78,12,z],[4.72,.59,.16],pair)
 box('Feathers',teal,[1.09,12,z*1.04],[.18,.78,.14],{...pair,...rep(8,.56,0,0)})
 cyl('Sun disk',red,[0,12,z],[1.49,.31,1.49],{pitch:Math.PI/2})
}
start('Ruined Wall')
for(let row=0;row<4;row++)for(let j=0;j<[6,5,3,1][row];j++){
 soft('Weathered block',[sand,light,shade][(row+j*2)%3],[-5.5+2.2*j+row*.36,.57+row*1.14,0],[2.21,1.15,2.02],.13)
}
soft('Fallen slab',sand,[3.2,.72,1.97],[2.3,1.4,1.94],.14,{yaw:.41,roll:.16})
soft('Fragment',light,[5.2,.31,2.51],[1.52,.68,1.11],.12,{yaw:-.64})
start('Rope Barrier')
cyl('Stanchions',dark,[-3,.71,0],[.17,1.42,.17],rep(3,3,0,0))
ball('Finials',gold,[-3,1.43,0],[.28,.28,.28],rep(3,3,0,0))
for(let i=0;i<4;i++)box('Cord',wine,[-2.25+i*1.5,1,0],[1.57,.1,.1],{roll:i%2?.28:-.28})
start('Desert Rover')
soft('Body',sand,[0,.96,0],[2.36,1.04,4.95],.18)
soft('Glazing',glass,[0,1.79,-.56],[2.17,1.11,3.74],.14)
box('Pillars',sand,[1.08,1.82,-2.31],[.09,1,.14],{...pair,...rep(4,0,0,1.18)})
box('Roof',white,[0,2.35,-.56],[2.29,.19,3.89])
box('Roof rack',dark,[0,2.54,-1],[2.13,.19,2.23])
soft('Luggage',wine,[.48,2.91,-1],[.89,.61,1.98],.1,pair)
box('Straps',gold,[0,2.92,-1.7],[1.92,.65,.13],rep(2,0,0,1.4))
box('Hood stripe',red,[0,1.49,1.84],[.56,.04,1.21])
box('Bumper',ink,[0,.61,2.47],[2.42,.27,.25])
box('Grille',dark,[0,1.1,2.48],[1.11,.49,.1])
cyl('Headlights',white,[.86,1.12,2.47],[.42,.18,.42],{...pair,pitch:Math.PI/2})
cyl('Spare',ink,[0,1.35,-2.57],[1.21,.41,1.21],{pitch:Math.PI/2})
for(const z of [-1.55,1.55]){
 cyl('Tyres',ink,[1.09,.55,z],[1.1,.46,1.1],{...pair,roll:Math.PI/2})
 cyl('Rim',light,[1.33,.55,z],[.59,.05,.59],{...pair,roll:Math.PI/2})
}
start('Sunrise Balloon')
box('Basket',dark,[0,.85,0],[2.9,1.7,2.9])
box('Rim',gold,[0,1.58,0],[3.14,.29,3.14])
for(const z of [-1.31,1.31])cyl('Ropes',ink,[1.31,3.42,z],[.1,3.84,.1],pair)
const profile=[[2.1,5],[2.7,7],[6.9,12],[9.1,16],[9.4,19],[8.6,22],[6.6,24],[3.6,25.6],[.26,26]]
for(let i=0;i<16;i++){
 const v=[],f=[]
 for(const [j,[r,y]] of profile.entries()){
  for(const k of [0,1]){
   const a=(i+k)*Math.PI/8
   v.push([r*Math.cos(a),y,r*Math.sin(a)])
  }
  if(j)f.push([2*j-2,2*j,2*j+1,2*j-1])
 }
 p('mesh','Silk panel',[red,gold,blue,white][i%4],[0,0,0],[1,1,1],{mesh:{v,f}})
}
cyl('Burner throat',wine,[0,5,0],[4.43,.67,4.43])
cyl('Crown',red,[0,25.94,0],[1.15,.22,1.15])
let notes='# Cairo · Giza\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Giza.md'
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
