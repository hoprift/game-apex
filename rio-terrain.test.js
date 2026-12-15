import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {length,limits,roadPoint,selectCourse} from './route.js'
import {footprint} from './districts/index.js'
import flora from './districts/rio-flora.js'
import {rio} from './rio-map.js'
import {rioCoast} from './rio-coast.js'
import {landscape} from './terrain.js'
import {riverY,riverZ,mouth,source} from './rio-river.js'
import {rainforest} from './districts/rio-rainforest.js'

test('Rio mountain river flows under the bridge and the forest clears the racing lanes',()=>{
 selectCourse(rio)
 const heightAt=landscape(new T.Scene()),clear=footprint()
 for(let x=mouth+12;x<source-12;x++){
  assert.ok(riverY(x)>riverY(x-1))
  assert.ok(riverY(x)>heightAt(x,riverZ(x)),'Blocked stream at '+x)
 }
 for(const lane of [-10,0,10]){
  const {p}=roadPoint(3406,lane)
  assert.ok(Math.abs(p.z-riverZ(p.x))<10)
  assert.ok(p.y-riverY(p.x)>4)
 }
 const pieces=[]
 rainforest({heightAt,clear,put(color,x,y,z,w,h,d,yaw,kind,tilt=0){
  const r=Math.max(w+Math.abs(Math.sin(tilt))*h,d)/2
  if(!clear(x,z,r))pieces.push({x,y,z,r,h})
 }})
 for(let d=0;d<length;d++){
  for(const s of [-5,5])for(const x of limits(d,s)){
   const {p}=roadPoint(d,x)
   for(const b of pieces){
    if(b.y-b.h/2>p.y+3||b.y+b.h/2<p.y)continue
    assert.ok((p.x-b.x)**2+(p.z-b.z)**2>(b.r+1)**2,'Rainforest at '+d+' m')
   }
  }
 }
})

test('Rio terrain clears each racing line, the shore props and both cable cars',()=>{
 selectCourse(rio)
 const scene=new T.Scene(),heightAt=landscape(scene),clear=footprint()
 const animate=rioCoast({scene,heightAt,clear,put(){}})
 flora({heightAt,clear,put(color,x,y,z,w,h,d,yaw,kind,tilt=0){
  assert.ok(Number.isFinite(x+y+z+w+h+d+yaw+tilt))
  const radius=Math.max(w+Math.abs(Math.sin(tilt))*h,d)/2
  assert.ok(clear(x,z,radius),'Flowering plant at '+x+', '+z)
 }})
 assert.equal(heightAt(790,-230),170)
 for(let d=0;d<length;d+=.5){
  for(const lane of [-4.75,4.75])for(const x of [lane,...limits(d,lane)]){
   const {p}=roadPoint(d,x)
   assert.ok(p.y-heightAt(p.x,p.z)>.1,'Road at '+d+' m, '+x+' m lateral')
  }
 }
 for(const mesh of scene.children){
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite),mesh.name)
  if(!['rio/palm','rio/parasol'].includes(mesh.name))continue
  const matrix=new T.Matrix4(),p=new T.Vector3()
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix)
   assert.ok(clear(p.x,p.z,2),mesh.name)
  }
 }
 const cars=scene.children.filter(m=>m.name==='rio/bondinho')
 assert.equal(cars.length,2)
 const bounds=new T.Box3()
 for(let t=0;t<=42;t+=.1){
  animate(t)
  for(const car of cars){
   bounds.setFromObject(car)
   for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z]){
    assert.ok(bounds.min.y>heightAt(x,z),'Cabin at '+t+' s')
   }
  }
 }
})
