import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courses,selectCourse,layout,dirt,inSector} from './route.js'
import {roadFinish} from './forma-media/roads.js'
import {roadTiles} from './road-geometry.js'

test('Forma finishes follow grip and sector boundaries on every course in both render paths',()=>{
 for(const course of courses){
  selectCourse(course)
  const finish=roadFinish(course,layout.cut)
  for(const [type,Material] of [['basic',T.MeshBasicMaterial],['phong',T.MeshPhongMaterial]]){
   const shader={...T.ShaderLib[type],uniforms:{}}
   finish(new Material()).onBeforeCompile(shader)
   assert.match(shader.vertexShader,/roadUV=uv/)
   assert.match(shader.fragmentShader,/diffuseColor.rgb\*=mix\(base,floorTint,join\)/)
   const {boundaries,paving,loose,district}=shader.uniforms
   const [start,end,entry,exit]=boundaries.value.toArray()
   for(const [a,b,active] of [[start,end,dirt],[entry,exit,inSector]]){
    assert.deepEqual([a-.1,a+.1,b-.1,b+.1].map(active),[false,true,true,false],course.id)
   }
   assert.notEqual(paving.value.getHex(),loose.value.getHex(),course.id)
   assert.notEqual(paving.value.getHex(),district.value.getHex(),course.id)
  }
 }
})

test('metre UVs stay continuous through a road tile boundary without a canvas',()=>{
 const scene=new T.Scene(),road=roadTiles(scene)
 const finish=roadFinish(courses[0],2310)
 const vertices=[],uv=[],faces=[]
 for(let i=0;i<195;i++){
  vertices.push(-12,0,i,12,0,i)
  uv.push(0,2300+i,1,2300+i)
  const j=i*2
  if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
 }
 road.add(2,vertices,faces,uv,finish)
 road.finish()
 assert.equal(scene.children.length,2)
 for(const tile of scene.children){
  assert.equal(tile.userData.roadFinish,finish)
  assert.equal(tile.material.map,null)
  const {position,uv}=tile.geometry.attributes
  for(let i=0;i<position.count;i++)assert.equal(uv.getY(i),2300+position.getZ(i))
 }
})
