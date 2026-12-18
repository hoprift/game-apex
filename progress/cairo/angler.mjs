import {save,libraryDir} from '../../../agent-threejs-os/library.ts'
import {approve} from '../../../agent-threejs-os/src/library/store.ts'
import {optimized,audit,dispose} from '../../../agent-threejs-os/quality.ts'
import {readFileSync,writeFileSync} from 'node:fs'
const id='0151a12a-90cb-45ba-b205-b9f100615a0e'
const {asset}=JSON.parse(readFileSync(libraryDir()+'/'+id+'.1.json','utf8'))
asset.parts.find(p=>p.name==='Fishing line').path.at(-1)[1]=-1.04
asset.parts.find(p=>p.name==='Float').at[1]=-1.04
const mesh=await optimized(asset,0)
const stats=audit(mesh)
dispose(mesh)
console.log(stats.size,stats.warnings)
if(process.argv.includes('--save')){
 const catalog=libraryDir()+'/Racing-Cairo-Nile.md'
 const prev=readFileSync(catalog,'utf8')
 save(asset,id,1)
 approve(id,2,'Codex')
 writeFileSync(catalog,prev.replace('0.95 × 2.6 × 5.27',stats.size.join(' × ')))
}
