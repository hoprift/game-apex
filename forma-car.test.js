import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {prepareForma,formaAssets} from './forma-assets.js'
import {bodies,wheels} from './fleet-models.js'
import {workshop} from './workshop.js'
const request=async url=>new Response(await readFile(url))

test('Forma showroom and race share configurable bodies with independent wheel carriers',async t=>{
 globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},fillText(){}
 })})}
 t.after(()=>delete globalThis.document)
 const {car}=await import('./car.js')
 const original=car(0xffffff,true)
 assert.ok(original.userData.frontWheel)
 await prepareForma('fleet',request)
 const player=car(0xffffff,true),other=car(0xff0000,false)
 const material=(root,name)=>root.getObjectByName(name).levels[0].object.material
 for(const [type,body] of Object.entries(bodies)){
  for(const [wheel,design] of Object.entries(wheels)){
   player.userData.customize({type,wheel,kit:'wide',paint:'#00edab',rim:'#ffb33a',lamps:'#ff76bf',brake:'#ff7017',wing:'gt',stripe:'#ffffff',neon:'#ff128d'})
   assert.equal(player.getObjectsByProperty('name',design).length,4)
   assert.equal(material(player,body+'/paint').color.getHex(),0x00edab)
   assert.equal(material(player,design+'/rim').color.getHex(),0xffb33a)
   assert.equal(material(player,design+'/brake').color.getHex(),0xff7017)
   assert.equal(material(player,body+'/led').color.getHex(),0xff76bf)
   assert.ok(player.getObjectByName('wing').position.z>1)
   const {animate,frontWheel}=player.userData
   animate({distance:0,landing:0})
   const arches=player.getObjectsByProperty('name','wheel arch')
   assert.equal(arches.length,4)
   const {span,radius,front,rear}=formaAssets('fleet')[body].mounts
   for(const z of [front,rear])for(const side of [-1,1]){
    const arch=arches.find(a=>a.scale.x===side&&a.position.z===z)
    assert.ok(arch?.parent.visible,body)
    const bounds=new T.Box3().setFromObject(arch,true)
    const size=bounds.getSize(new T.Vector3())
    assert.ok(size.x<.2&&size.x>.1&&size.z>2*radius,body)
    assert.ok(bounds.containsPoint(new T.Vector3(side*(span+.094),radius,z)),body)
    assert.ok(bounds.max.y>2*radius&&bounds.min.y>0,body)
   }
   const rest=frontWheel.parent.rotation.y
   assert.ok(frontWheel.getWorldPosition(new T.Vector3()).z<0)
   assert.ok(Math.abs(new T.Box3().setFromObject(frontWheel,true).min.y)<.015)
   animate({steer:.6,boost:true,distance:11,time:1,landing:0,bodyRoll:.12})
   assert.notEqual(frontWheel.parent.rotation.y,rest)
   assert.notEqual(frontWheel.rotation.z,0)
   animate({showroom:true,travel:0,distance:0,bonnet:.35})
   player.updateMatrixWorld()
   player.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),body))
  }
 }
 assert.equal(material(other,bodies.coupe+'/paint').color.getHex(),0xff0000)
})

test('workshop draws all fourteen approved props in instance batches',async()=>{
 await prepareForma('workshop',request)
 const stage=new T.Scene()
 workshop(stage)
 const props=Object.keys(formaAssets('workshop'))
 assert.equal(props.length,14)
 for(const name of props){
  const mesh=stage.getObjectByName(name)
  assert.ok(mesh?.isInstancedMesh&&mesh.count>0&&mesh.instanceMatrix.array.every(Number.isFinite),name)
 }
})
