import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {selectCourse,length,point,roadPoint,limits} from './route.js'
import {rio} from './rio-map.js'
import {footprint,buildDistrict} from './districts/index.js'
import {loadDistrict} from './districts/registry.js'
await loadDistrict('rio')
import {terrainField} from './terrain.js'
import buildCity,{rioProp} from './districts/rio-city.js'

test('Rio model gallery fits the tower lots and the football game loops',()=>{
 const sizes=new Set()
 for(let n=1;n<=8;n++){
  const group=rioProp(n===1?'tower':'tower'+n)
  const size=new T.Box3().setFromObject(group).getSize(new T.Vector3())
  assert.ok(size.x<=24&&size.z<=24&&size.y>24)
  sizes.add(size.toArray().join(','))
 }
 assert.equal(sizes.size,8)
 const pitch=rioProp('football')
 const ball=pitch.children.find(m=>m.geometry?.type==='IcosahedronGeometry')
 const start=ball.position.clone()
 pitch.userData.update(.75)
 assert.ok(ball.position.distanceTo(start)>2)
 pitch.userData.update(6)
 // The receiving players keep running even when the pass sequence wraps.
 assert.ok(ball.position.distanceTo(start)<2)
 for(let t=0;t<12;t+=.1){
  pitch.userData.update(t)
  assert.ok(Math.abs(ball.position.x)<8.5&&Math.abs(ball.position.z)<5&&ball.position.y>=.16)
 }
})

test('Rio streets mix neighbouring facades and leave all racing lanes open',()=>{
 selectCourse(rio)
 const scene=new T.Scene(),addresses=[],pieces=[]
 const clear=footprint(),{heightAt}=terrainField()
 const put=(color,x,y,z,w,h,d,yaw=0)=>{
  assert.ok(Number.isFinite(x+y+z+w+h+d+yaw))
  pieces.push({x,y,z,w,h,d,c:Math.cos(yaw),s:Math.sin(yaw)})
 }
 const update=buildCity({scene,heightAt,clear,put,addresses})
 update(320)
 const towers=addresses.filter(a=>!a.house)
 assert.equal(new Set(towers.map(t=>t.style)).size,8)
 for(const a of towers)for(const b of towers){
  if(Math.abs(a.x-b.x)+Math.abs(a.z-b.z)===27)assert.notEqual(a.style,b.style)
 }
 for(const mesh of scene.children){
  const {x,z}=mesh.position
  const size=new T.Box3().setFromObject(mesh).getSize(new T.Vector3())
  assert.ok(clear(x,z,Math.max(size.x,size.z)/2),mesh.name)
 }
 // Conservative horizontal boxes around each instanced piece. Sample
 // both driving limits and the middle of each lane with a 1 m margin.
 for(let d=0;d<length;d++){
  const origin=point(d).p
  const nearby=pieces.filter(p=>Math.abs(p.x-origin.x)<40+p.w/2&&Math.abs(p.z-origin.z)<40+p.d/2)
  for(const side of [-5,5])for(const x of [side,...limits(d,side)]){
   const {p}=roadPoint(d,x)
   for(const b of nearby){
    if(p.y+2<=b.y-b.h/2||p.y>=b.y+b.h/2)continue
    const u=p.x-b.x,v=p.z-b.z
    if(Math.abs(u*b.c-v*b.s)<b.w/2+1&&Math.abs(u*b.s+v*b.c)<b.d/2+1){
     assert.fail('Road at '+d+' m, '+x+' m lateral intersects '+JSON.stringify(b))
    }
   }
  }
 }
})

test('Rio district animates birds, flags and both parade rows at race time',()=>{
 selectCourse(rio)
 const scene=new T.Scene()
 const update=buildDistrict(scene,new T.Group(),terrainField().heightAt)
 const flags=scene.getObjectByName('rio/bandeiras')
 assert.ok(flags.count>0&&flags.count<=100)
 const m=new T.Matrix4()
 for(let i=0;i<flags.count;i++){
  flags.getMatrixAt(i,m)
  assert.ok(m.elements[13]>17)
 }
 const flock=scene.getObjectByName('rio/flock/354')
 const bird=flock.children[0]
 update(0,320)
 const start=bird.position.clone()
 const edge=flags.geometry.attributes.position.array.slice()
 update(1,370)
 assert.ok(flock.visible&&start.distanceTo(bird.position)>4)
 assert.notDeepEqual(edge,flags.geometry.attributes.position.array)
 update(42,4090)
 assert.ok(!flock.visible)
 for(const mesh of scene.children.filter(o=>o.isInstancedMesh)){
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),mesh.name)
 }
})

