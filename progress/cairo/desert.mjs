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
const ochre='#CB7742',ivory='#FFF1CA',clay='#B95D3B'
start('Nubian House')
soft('Mud brick facade',ivory,[0,3.8,0],[12,7.6,8.8],.28)
box('Painted base',teal,[0,1.66,0],[12.08,3.04,8.88])
box('Coping',gold,[0,7.46,0],[12.3,.36,9.03])
box('Parapet',white,[0,7.91,0],[11.98,.62,8.78])
ball('Dome',ivory,[-2.8,7.92,0],[5.83,5.75,5.83])
cyl('Dome collar',teal,[-2.8,8.27,0],[5.96,.34,5.96])
ball('Finial',gold,[-2.8,10.62,0],[.42,.61,.42])
box('Stair tower',ochre,[4.1,6.32,-1.7],[3.3,5.75,4.14])
box('Roof edge',ivory,[4.1,9.29,-1.7],[3.6,.32,4.45])
box('Lattice',blue,[3.23,8.63,.39],[.34,.73,.11],rep(4,.57,0,0))
for(const z of [-4.47,4.47]){
 box('Door frame',gold,[0,2.38,z],[2.43,4.14,.18])
 cyl('Horseshoe arch',gold,[0,4.41,z],[2.44,.2,2.44],{pitch:Math.PI/2})
 box('Door',blue,[0,2.37,z*1.03],[1.94,4.1,.19])
 cyl('Door top',blue,[0,4.39,z*1.03],[1.95,.22,1.95],{pitch:Math.PI/2})
 box('Shutters',blue,[3.54,4.11,z],[2.12,2.47,.28],pair)
 box('Slats',azure,[3.54,3.26,z*1.04],[1.88,.18,.1],{...pair,...rep(5,0,.4,0)})
 box('Sills',red,[3.54,2.81,z],[2.42,.27,.68],pair)
 box('Lozenges',clay,[-5,6.49,z],[.76,.76,.14],{roll:.785,...rep(9,1.25,0,0)})
 box('Inset',gold,[-5,6.49,z*1.02],[.39,.39,.1],{roll:.785,...rep(9,1.25,0,0)})
}
for(const x of [-6.06,6.06]){
 box('Side windows',blue,[x,4,-2.46],[.18,2,1.63],rep(3,0,0,2.46))
 box('Side awning',red,[x,5.2,-2.46],[.91,.24,2.08],rep(3,0,0,2.46))
}
start('Dovecote')
p('lathe','Earthen tower',ochre,[0,0,0],[1,1,1],{profile:[[0,0],[4,0],[3.44,6],[3.04,11],[2.48,14],[1.6,16],[.73,16.9],[0,17]]})
for(const [i,y] of [5,7.3,9.6,11.9,14.2].entries()){
 const r=[3.51,3.35,3.16,2.87,2.39][i]
 cyl('Pigeon hole',dark,[0,y,r],[.74,.32,.74],{pitch:Math.PI/2,radial:true,repeat:10})
 cyl('Perch',sand,[0,y-.49,r+.27],[.13,1.43,.13],{pitch:Math.PI/2,radial:true,repeat:10})
}
cyl('Lime stripe',ivory,[0,3.57,0],[7.54,.48,7.54])
cyl('Painted band',teal,[0,4.03,0],[7.44,.44,7.44])
box('Entry',dark,[0,1.51,3.84],[1.75,3.02,.32])
start('Sandstone Stack')
for(const [i,[y,r,h,dx]] of [[0,6.2,3.5,0],[3.4,5.7,1.3,-.4],[4.6,4.6,3,-.85],[7.5,4.1,1.37,-.7],[8.8,3.22,2.81,-.56],[11.5,3.95,1.58,-.35]].entries()){
 const v=[],f=[],n=8
 for(const j of [0,1])for(let k=0;k<n;k++){
  const a=k*Math.PI*2/n+.12*i,R=r*(1+.11*Math.sin(k*7+i))*(1-j*.11)
  v.push([dx+R*Math.cos(a),y+j*h,R*.77*Math.sin(a)])
 }
 for(let k=0;k<n;k++){
  const l=(k+1)%n
  f.push([k,k+n,l+n,l])
  if(k>0&&k<n-1)f.push([0,k,l],[n,n+l,n+k])
 }
 p('mesh','Sediment layer',[ochre,sand,clay,light,ochre,sand][i],[0,0,0],[1,1,1],{mesh:{v,f}})
}
start('Desert Standard')
cyl('Socket',shade,[0,.64,0],[.84,1.28,.84])
cyl('Staff',dark,[0,4.17,0],[.16,8.34,.16])
ball('Top',gold,[0,8.36,0],[.36,.42,.36])
box('Crossbar',gold,[0,7.9,0],[2.18,.15,.15])
box('Cloth',teal,[0,5.24,.14],[1.68,5.28,.17])
box('Edging',gold,[.79,5.24,.14],[.11,5.28,.17],pair)
box('Braid',red,[0,3,.14],[1.59,.48,.18])
for(const z of [.024,.255]){
 cyl('Sun',ivory,[0,6.37,z],[1.09,.12,1.09],{pitch:Math.PI/2})
 box('Diamond',gold,[0,4.45,z],[.76,.76,.1],{roll:.785})
}
start('Desert Falcon')
ball('Body',dark,[0,.36,0],[.59,.54,1.55])
ball('Head',ink,[0,.45,.65],[.46,.51,.51])
p('cone','Beak',gold,[0,.39,.97],[.25,.39,.25],{pitch:Math.PI/2})
box('Tail',shade,[0,.34,-.88],[.67,.12,.87],{pitch:.13})
for(const side of [-1,1]){
 const v=[[.08,.4,.47],[1.29,.65,.46],[2.58,.44,-.48],[1.62,.49,-.41],[.86,.42,-.49],[.15,.33,-.59]].map(([x,y,z])=>[x*side,y,z])
 p('mesh','Wings',ochre,[0,0,0],[1,1,1],{mesh:{v,f:[[0,1,4],[1,2,3],[1,3,4],[0,4,5]]}})
 for(let i=0;i<4;i++)box('Flight feather',ink,[side*(1.59+i*.235),.51-i*.021,-.44],[.21,.074,.65-i*.048],{yaw:side*(-.54-i*.13)})
}
start('Oasis Spring')
const n=40
for(const [i,color] of ['#147FA4','#149CAB','#36BFB2','#6FDEC0'].entries()){
 const v=[],f=[]
 for(let j=0;j<=1;j++)for(let k=0;k<n;k++){
  const a=k*2*Math.PI/n,r=[.001,.56,.81,.94,1][i+j]*(1+.065*Math.sin(3*a)+.048*Math.sin(5*a))
  v.push([r*Math.cos(a)*76,0,r*Math.sin(a)*67])
  if(j){const l=(k+1)%n;f.push([k,l,l+n,k+n])}
 }
 p('mesh','Lagoon',color,[0,0,0],[1,1,1],{mesh:{v,f}})
}
for(let i=0;i<21;i++){
 const a=i*2.4,r=12+(i*19)%39
 box('Sun ripples','#A7E9DE',[Math.cos(a)*r,.027,Math.sin(a)*r],[1.7+i%4,.054,.21],{yaw:.1*Math.sin(i)})
}
let notes='# Cairo · Desert\n\n| Modell | Quelle | ID | Maße | LOD 0 / 1 / 2 |\n|---|---|---|---|---|\n'
const dest=libraryDir()+'/Racing-Cairo-Desert.md'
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
