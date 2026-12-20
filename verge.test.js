import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as R from './route.js'
import {verge} from './forma-media/verges.js'
import {readFileSync} from 'node:fs'

const shared=JSON.parse(readFileSync(new URL('./forma-sync/specials.json',import.meta.url)))
const beacon='Shortcut Edge Beacon'
test('roadside instances are reproducible, pinned and clear of the driving surface',()=>{
 for(const course of R.courses){
  R.selectCourse(course)
  const rows=[]
  let position
  const route={...R,point(d,x){
   position={d,x}
   return R.point(d,x)
  }}
  const margin=verge(route)
  margin.populate((name,...args)=>{
   const {d,x}=position,s=Math.sign(x)
   assert.ok(shared[name]?.lods.length===3,name)
   assert.ok(args.every(Number.isFinite),course.id)
   const edge=R.halfWidth-R.narrowing(d)+R.islandWidth(d)+(s>0?R.extraWidth(d):0)
   assert.ok(Math.abs(x)-edge>.39,course.id)
   assert.ok(!R.inSector(d)&&!R.interior(d)&&!R.gap(d)&&!margin.barrier(d,s))
   assert.ok(s!==R.layout.side||!R.forked(d))
   rows.push([name,...args])
  })
  assert.ok(rows.some(([name])=>name===beacon),course.id)
  if(['moon','alpine','lava'].includes(course.id))assert.ok(!rows.some(([name])=>name.includes('Grass')))
  if(['rio','savanna','mesa'].includes(course.id))assert.equal(new Set(rows.map(r=>r[0])).size,3)
  const again=[]
  verge(R).populate((...row)=>again.push(row))
  assert.deepEqual(again,rows)
  for(const [a,b] of course.riverBridges??(course.riverBridge?[course.riverBridge]:[])){
   for(const s of [-1,1])assert.ok(margin.barrier((a+b)/2,s))
  }
 }
})
