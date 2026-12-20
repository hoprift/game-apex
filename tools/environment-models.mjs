import {readFileSync,writeFileSync} from 'node:fs'
import {courses,models} from '../forma-sync/catalog.js'
import assert from 'node:assert/strict'
const rows=[],unique=new Set()
for(const course of courses){
 const pack=JSON.parse(readFileSync(new URL('../forma-sync/'+course+'.json',import.meta.url)))
 for(const [name,asset] of Object.entries(pack)){
  const counts=[0,0,0]
  assert.ok(asset.id&&Number.isInteger(asset.revision),name)
  for(const part of [asset,...Object.values(asset.joints??{})]){
   assert.equal(part.lods.length,3,name)
   part.lods.forEach(({position,color,index},i)=>{
    assert.ok(position.length&&position.length%3===0&&position.length===color.length,name)
    assert.ok(position.every(Number.isFinite)&&color.every(Number.isFinite),name)
    if(index)assert.ok(index.every(n=>Number.isInteger(n)&&n>=0&&n<position.length/3),name)
    const triangles=index?index.length/3:position.length/9
    assert.ok(triangles>0&&Number.isInteger(triangles),name)
    counts[i]+=triangles
   })
  }
  rows.push([course,name,asset.id,asset.revision,...counts])
  unique.add(asset.id)
 }
}
console.log({catalog:Object.values(models).flat().length,packed:rows.length,unique:unique.size})
writeFileSync(new URL('../progress/environment/models.csv',import.meta.url),
 ['Paket;Modell;Forma-ID;Revision;LOD0;LOD1;LOD2',...rows.map(r=>r.join(';'))].join('\n')+'\n')
