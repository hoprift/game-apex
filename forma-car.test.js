import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {prepareForma,formaAssets} from './forma-assets.js'
import {bodies,wheels} from './fleet-models.js'
import {wings} from './fleet.js'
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
   const batches=player.getObjectsByProperty('isInstancedMesh',true)
   assert.ok(batches.length>=3&&batches.every(b=>b.count===4))
   const rest=frontWheel.parent.rotation.y
   assert.ok(frontWheel.getWorldPosition(new T.Vector3()).z<0)
   assert.ok(Math.abs(new T.Box3().setFromObject(frontWheel,true).min.y)<.015)
   animate({steer:.6,boost:true,distance:11,time:1,landing:0,bodyRoll:.12})
   player.updateMatrixWorld(true)
   const versions=batches.map(b=>b.instanceMatrix.version)
   animate({steer:.6,boost:true,distance:11,time:1,landing:0,bodyRoll:.12})
   assert.deepEqual(batches.map(b=>b.instanceMatrix.version),versions)
   const source=frontWheel.children.find(o=>o.isLOD).levels[0].object
   const batch=batches.find(o=>o.geometry===source.geometry)
   const matrix=new T.Matrix4()
   batch.getMatrixAt(2,matrix)
   matrix.premultiply(batch.matrixWorld)
   assert.ok(matrix.elements.every((x,i)=>Math.abs(x-source.matrixWorld.elements[i])<1e-5))
   assert.notEqual(frontWheel.parent.rotation.y,rest)
   assert.notEqual(frontWheel.rotation.z,0)
   animate({showroom:true,travel:0,distance:0,bonnet:.35})
   player.updateMatrixWorld()
   player.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),body))
  }
  const opts={type,paint:'#00edab',rim:'#ffb33a',ride:'low',camber:'race',rimSize:'large',
   frontKit:'rally',rearKit:'race',wing:'twin',wingHeight:'high',intake:'twin',hood:'carbon',
   seat:'#ef2042',steering:'#00edab',steeringSize:'small',cage:'#ffb33a'}
  player.userData.customize(opts)
  player.userData.animate({landing:0,distance:0})
  const get=name=>player.getObjectByName(name)
  for(const name of ['Rally Quad Light Bar','Seven Fin Diffuser','GT Twin Plane Wing','Apex Club Roll Cage']){
   const part=get(name)
   assert.ok(part.visible&&part.children.length,name)
  }
  assert.ok(get('Rally Quad Light Bar').position.z<0&&get('Seven Fin Diffuser').position.z>0)
  assert.equal(get('Roadster Sport Steering').scale.x,.82)
  assert.equal(material(player,'Roadster Bucket Seat/mesh/accent').color.getHex(),0xef2042)
  assert.equal(material(player,'Apex Club Roll Cage/mesh/accent').color.getHex(),0xffb33a)
  const {roof}=formaAssets('fleet')[body].mounts
  const frame=new T.Box3().setFromObject(get('Apex Club Roll Cage'),true)
  if(roof)assert.ok(frame.max.y<roof[0]-.072,body)
  assert.equal(player.getObjectsByProperty('name','Muscle Bonnet Scoop').filter(p=>p.visible).length,2)
  // Probe the actual foot vertices against the rendered hood, including
  // both outside rails and the front and back edges of the centre section.
  const surfaces=['paint','edge'].map(slot=>get(body+'/'+slot).levels[0].object)
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const intake of ['single','twin']){
   player.userData.customize({...opts,intake})
   player.updateMatrixWorld(true)
   const visible=player.getObjectsByProperty('name','Muscle Bonnet Scoop').filter(p=>p.visible)
   assert.equal(visible.length,intake==='single'?1:2)
   for(const vent of visible){
    const base=vent.getObjectByName('Muscle Bonnet Scoop/mesh').levels[0].object
    const points=base.geometry.attributes.position
    let contacts=0
    for(let i=0;i<points.count;i++){
     if(points.getY(i)>.0001)continue
     const foot=new T.Vector3().fromBufferAttribute(points,i).applyMatrix4(base.matrixWorld)
     ray.ray.origin.set(foot.x,foot.y+.05,foot.z)
     const hit=ray.intersectObjects(surfaces,false)[0]
     const overlap=hit?.point.y-foot.y
     assert.ok(overlap>=0&&overlap<.005,body+' '+intake+' overlap '+overlap)
     contacts++
    }
    assert.ok(contacts>=8)
   }
  }
  assert.equal(get(wheels.star+'/rim').parent.scale.x,1.15)
  assert.ok(Math.abs(new T.Box3().setFromObject(player.userData.frontWheel,true).min.y)<.015,body)
  player.userData.customize({type,paint:'#ffffff',rim:'#ffffff',wing:'off'})
  assert.equal(get('GT Twin Plane Wing').visible,false)
  assert.equal(get('Apex Club Roll Cage').visible,false)
  assert.equal(get(wheels.star+'/rim').parent.scale.x,1)
  assert.equal(player.children[0].position.y,0)
 }
 assert.equal(material(other,bodies.coupe+'/paint').color.getHex(),0xff0000)

 await t.test('time trial ghost shares body buffers but cannot fade the player car',()=>{
  const ghost=car(0x66eeff,false,false,true)
  for(const [type,body] of Object.entries(bodies)){
   player.userData.customize({type,paint:0xff0000,rim:0xffffff})
   ghost.userData.customize({type,paint:0x66eeff,rim:0xc2faff,tint:0x227999,plate:'GHOST'})
   ghost.userData.animate({d:4,landing:0,steer:.3})
   for(const name of [body,...Object.keys(formaAssets('fleet')[body].joints).map(k=>body+'/'+k)]){
    const source=player.getObjectByName(name).levels
    for(const [i,{object}] of ghost.getObjectByName(name).levels.entries()){
     assert.equal(object.geometry,source[i].object.geometry,name)
     assert.notEqual(object.material,source[i].object.material,name)
    }
   }
  }
 })

 await t.test('garage keeps tuning across LODs and resets cached cars when switching designs',()=>{
  const garage=car(0xffffff,true,true,true)
  const get=name=>garage.getObjectByName(name)
  // Cycle through the entire fleet before reusing a cached body.
  for(const [i,wing] of Object.values(wings).entries()){
   const frontKit=['auto','sport','race','rally','stock'][i]
   const rearKit=['auto','race','stock','sport','auto'][i]
   const finish=['gloss','chrome','pearl','metallic','matte'][i]
   const kit=['stock','wide','sport','wide','stock'][i]
   for(const [type,body] of Object.entries(bodies)){
    garage.userData.customize({type,wing,frontKit,rearKit,finish,kit,paint:'#0982ff',
     detail:'#ffb33a',tint:'#467d9a',lamps:'#ff76bf',rim:'#616376',cage:i===1?'hoops':'off',
     ride:'high',camber:'sport',rimSize:'small'})
    assert.equal(garage.children.length,1)
    assert.equal(get('wing').visible,wing==='on'||wing==='gt',body)
    assert.equal(get('GT Twin Plane Wing').visible,wing==='twin',body)
    assert.equal(get('Rally Quad Light Bar').visible,frontKit==='rally',body)
    assert.equal(get('Seven Fin Diffuser').visible,rearKit==='race',body)
    assert.equal(get('Roadster Roll Hoops').visible,i===1,body)
    assert.equal(get('wheel arch').parent.visible,kit==='wide',body)
    for(const [slot,style] of [['frontBumper',frontKit],['rearBumper',rearKit]]){
     const bumper=get(body+'/'+slot)
     assert.equal(bumper.scale.x,style==='race'?1.08:1,body)
     for(const {object} of bumper.levels)
      assert.equal(object.material.color.getHex(),style==='sport'?0xffb33a:0x151526,body)
    }
    const pose={showroom:true,travel:0,distance:0}
    garage.userData.animate({...pose,brightness:0,disco:.3})
    assert.equal(material(garage,body+'/led').color.getHex(),0)
    garage.userData.animate(pose)
    for(const [slot,color] of Object.entries({paint:0x0982ff,edge:0xffb33a,glass:0x467d9a,led:0xff76bf})){
     const {levels}=get(body+'/'+slot)
     assert.equal(levels.length,3,body)
     for(const {object} of levels){
      assert.ok(object.geometry.index.count>0,body+'/'+slot)
      assert.equal(object.material.color.getHex(),color,body+'/'+slot)
     }
    }
    garage.updateMatrixWorld(true)
    const ground=new T.Box3().setFromObject(garage.userData.frontWheel,true).min.y
    assert.ok(Math.abs(ground)<.015,body+' ground '+ground)
   }
  }
 })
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
