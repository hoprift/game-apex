import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bufferScale} from './adaptive.js'
import {raceGraphics} from './graphics.js'
import {speedPass} from './effects.js'

test('resolution floor keeps Low independent',()=>{
 assert.equal(bufferScale(.6,1),.9)
 assert.equal(bufferScale(1,1),1)
 assert.equal(bufferScale(.6,.75),.6*.75)
})

test('Medium draws directly at speed, while boost and bloom use the effect pass',()=>{
 const draws=[]
 const renderer={compileAsync:async()=>{},render:scene=>draws.push(scene),getDrawingBufferSize:s=>s.set(800,600),setRenderTarget(){}}
 const draw=speedPass(renderer),car={v:80,cam:{kick:0}}
 draw('road',null,car)
 assert.deepEqual(draws,['road'])
 draw('road',null,car,.21)
 assert.equal(draws.length,3)
 car.cam.kick=1
 draw('road',null,car)
 assert.equal(draws.length,5)
})

test('Ultra refreshes shadows at 60 Hz at race pace and immediately after a jump',t=>{
 const previous=globalThis.document
 t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous})
 globalThis.document={createElement:()=>({getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 const scene=new T.Scene(),sun=new T.DirectionalLight(),player=new T.Group()
 scene.fog=new T.FogExp2()
 const graphics=raceGraphics({shadowMap:{},capabilities:{maxTextureSize:8192}},scene,new T.PerspectiveCamera(),sun,player)
 graphics.configure('ultra',new T.Group())
 assert.equal(sun.shadow.mapSize.x,3072)
 function step(distance){
  sun.shadow.needsUpdate=false
  player.position.z+=distance
  graphics.update(1/240,{},[],false)
  return sun.shadow.needsUpdate
 }
 step(0)
 assert.equal(Array.from({length:240},()=>step(80/240)).filter(Boolean).length,60)
 assert.ok(step(10))
})
