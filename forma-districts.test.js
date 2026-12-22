import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {courses, length, point} from './route.js'
import {loadCourse,newDriver} from './driving.js'
import {buildDistrict} from './districts/index.js'
import {loadDistrict} from './districts/registry.js'
import {terrainField} from './terrain.js'
import {breakables} from './breakables.js'
import {prepareCourse,formaAssets} from './forma-assets.js'

for(const [id,prop] of Object.entries({rio:'Rio Fruit Crate',leipzig:'Leipzig Traffic Cone',santorini:'Santorini Jar',coast2:'Neon Coast Cooler',alpine:'Alpine Ice Blocks',mesa:'Mesa Barrel',port:'Port Cargo Box',dubai:'Dubai Case',sakura:'Sakura Fruit Crate',lava:'Lava Ore Crate',hawaii:'Hawaii Fruit Crate',savanna:'Safari Cargo Box',moon:'Moon Case',vegas:'Vegas Chip Stack',jungle:'Jungle Fruit Crate',atlantis:'Atlantis Jar',pirate:'Pirate Barrel',factory:'Factory Paint Tin',medieval:'Medieval Barrel'})){
 test(id+' loads its own package, draws finite instances along the route and keeps breakables',async t=>{
  // Canvas labels are checked visually in the browser.
  const context={setTransform(){},fill(){},rotate(){},ellipse(){},closePath(){},fillRect(){},scale(){},fillText(){},save(){},restore(){},translate(){},
   beginPath(){},moveTo(){},lineTo(){},stroke(){},strokeRect(){},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}}
  globalThis.document={createElement:()=>({getContext:()=>context})}
  t.after(()=>delete globalThis.document)
  const requests=[]
  const request=async url=>{
   requests.push(url.pathname.split('/').pop())
   return new Response(await readFile(url))
  }
  loadCourse(courses.find(c=>c.id===id))
  await loadDistrict(id)
  const shared=formaAssets('specials')
  await prepareCourse(id,request)
  await prepareCourse(id,request)
  assert.deepEqual(requests,shared?[id+'.json']:[id+'.json','specials.json'])
  const assets=formaAssets(id)
  assert.ok(assets[prop])
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1.8,.1,480)
  const expected={
   lava:['Caldera Turbine Hall','Caldera Ember Rock','Caldera Drop Piston'],
   hawaii:['Breakers Canoe Shed','Breakers Dolphin','Lagoon Floatplane'],
   savanna:['Savanna Bull Elephant','Savanna Zebra','Safari Checkpoint Gate'],
   moon:['Moon Maglev Gallery','Orbit Launch Vehicle','Lunar Transit Pod'],
   vegas:['Strip Casino Ceiling','Strip Monorail Coach','Strip Taxi Sedan'],
   jungle:['Jungle Elephant','Canal Produce Canoe','Canal Bamboo Wheel'],
   atlantis:['Atlantis Shell Palace','Atlantis Survey Sub','Reef Shark'],
   pirate:['Quay Merchant House','Harbour Gull','Dockside Sling Load'],
   factory:['Factory Assembly Hall Bay','Press Moving Die','West Gate Loaded Carrier'],
   medieval:['Keep Gatehouse','Keep Portcullis','Summit Dragon'],
   coast2:['Coast Jet Ski','Neon Coast Light Tower','Coast Drum Hotel'],
   alpine:['Glacier Downhill Racer','Glacier Snowplow','Glacier Snow Fir'],
   port:['Harbour Container Ship','Docklands Elevated Commuter','Dock Night Offices'],
   dubai:['Dubai Passenger Jet','Dubai Avenue Palm','Dubai Sail Resort'],
   sakura:['Sakura Blossom Tree','Sakura Bullet Cab','Sakura Lantern Row Shop'],
   mesa:['Mesa Diesel Engine','Mesa Flowering Cactus','Copper Mine Cage']}[id]
  let update
  if(expected){
   const {world}=await import('./track.js')
   const animate=world(scene),driver=newDriver()
   update=(time,d,camera)=>{
    driver.distance=d;driver.time=time
    animate(.1,time,d,camera,driver,2)
   }
   const panelName={mesa:'Mesa Breakaway Fence',alpine:'Glacier Breakaway Ice',port:'Dock Breakaway Stack',sakura:'Sakura Breakaway Shoji'}[id]
   if(panelName){
    const panel=scene.getObjectByName(panelName)
    assert.ok(panel?.visible,panelName)
    driver.smashLap=0;driver.smash=0
    update(.2,100,camera)
    assert.equal(panel.visible,false)
    driver.smashLap=-1
    update(0,100,camera)
    assert.equal(panel.visible,true)
   }
   for(const [key,name,d,prop,axis] of [
    ['mesa','Mesa Chestnut Horse/frontLeft',193,'rotation','x'],
    ['port','Dock Cargo Forklift/fork',213,'position','y'],
    ['port','Dock Overhead Crane Beam/trolley',1260,'position','x']
   ])if(id===key){
    const part=scene.getObjectByName(name)
    assert.ok(part,name)
    update(0,d,camera)
    const start=part[prop][axis]
    update(.17,d,camera)
    assert.ok(Math.abs(start-part[prop][axis])>.001,name)
   }
   for(const name of [...expected,'Circuit Pickup Halo','Circuit Pickup Crystal','Circuit Finish Gantry'])assert.ok(scene.getObjectByName(name),name)
  }else update=buildDistrict(scene,new T.Group(),terrainField().heightAt)
  const objects=breakables(scene)
  assert.ok(scene.getObjectByName(prop))
  const moving={
   lava:['Caldera Ember Rock',20,364],hawaii:['Lagoon Floatplane',1,3100],
   moon:['Lunar Surface Rover',1,215],factory:['West Gate Loaded Carrier',9],
   vegas:['Strip Taxi Sedan',1],atlantis:['Atlantis Survey Sub',1],
   coast2:['Coast Jet Ski',3],alpine:['Alpine Lift Cabin',30],mesa:['Copper Mine Cage',2],port:['Harbour Container Ship',1,417],dubai:['Dubai Passenger Jet',1,1750],sakura:['Sakura Bullet Cab',1,570]}[id]
  if(moving){
   const [name,count,marker=90]=moving,parts=scene.getObjectsByProperty('name',name).filter(m=>m.isLOD)
   assert.equal(parts.length,count)
   for(const at of id==='coast2'?[marker,1980]:[marker]){
    const active=id==='coast2'?parts.filter(part=>(part.parent.name==='Coast Jet Ski Racer')===(at===1980)):parts
    if(id==='coast2')assert.equal(active.length,at===1980?2:1)
    update(0,at,camera)
    const start=active.map(part=>part.getWorldPosition(new T.Vector3()))
    update(1,at,camera)
    active.forEach((part,i)=>assert.ok(part.getWorldPosition(new T.Vector3()).distanceTo(start[i])>.001,name))
   }
  }
  if(id==='sakura')for(const d of [1710,1600,1450]){
   update(0,d,camera)
   const lamps=scene.getObjectsByProperty('name','Sakura Sky Lantern').filter(m=>m.visible)
   assert.deepEqual(lamps.map(m=>m.count),[48])
   assert.ok(lamps[0].instanceMatrix.array.every(Number.isFinite))
  }
  const visible=new Set(),actors=new Set(),used=new Set()
  scene.traverse(m=>{
   if(!assets[m.name])return
   if(m.isLOD)actors.add(m.name)
   used.add(m.name)
  })
  for(let d=0;d<length;d+=40){
   camera.position.copy(point(d,0).p);camera.position.y+=3
   camera.lookAt(point(d+25,0).p)
   update(d/40,d,camera)
   objects.draw(d/40,d)
   for(const m of scene.children){
    if(!m.isInstancedMesh||!assets[m.name]||!m.count)continue
    assert.ok(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite),m.name)
    if(m.instanceColor)assert.ok(m.instanceColor.array.subarray(0,m.count*3).every(Number.isFinite),m.name)
    visible.add(m.name)
   }
  }
  t.diagnostic(id+' named model types '+used.size+', visible instance types '+visible.size+', animated or individual LOD types '+actors.size)
  assert.ok(visible.has(prop))
  if(id==='dubai'){
   for(const name of ['Dubai Frame','Dubai Palm Jumeirah','Dubai Museum of the Future','Cairo Visitors','Cairo Bunting'])
    assert.ok(visible.has(name),name)
  }
  if(id==='mesa'){
   for(const name of ['Copper Saloon','Sunset Hotel','Post House','General Store','Frontier Bank',
    'Sheriff Office','Hitching Rail','Prairie Water Tower','Painted Escarpment','Split Rock']){
    assert.ok(visible.has('Mesa '+name),name)
   }
   assert.equal(scene.getObjectsByProperty('name','Mesa Hitching Horse/tail').length,2)
  }
  assert.ok(visible.size>=({rio:50,leipzig:80,santorini:25,coast2:16,alpine:12,mesa:12,port:22,dubai:12,sakura:15,lava:14,hawaii:14,savanna:19,moon:10,vegas:26,jungle:15,atlantis:13,pirate:17,factory:23,medieval:20})[id])
  const target=objects.objects.find(o=>!o.ribbon)
  objects.draw(120,target.d,[{distance:target.d,x:target.x,v:20}])
  assert.equal(target.hit,120)
  objects.reset()
  assert.equal(target.hit,null)
 })
}

test('arcade items use cloned Forma models and detach on clear',async t=>{
 globalThis.document={documentElement:{lang:'de'},createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
 })})}
 t.after(()=>delete globalThis.document)
 loadCourse(courses.find(c=>c.id==='mesa'))
 await prepareCourse('mesa',async url=>new Response(await readFile(url)))
 const {actionView}=await import('./action-view.js')
 const scene=new T.Scene(),race={time:0,cars:[{car:{},kind:null}],boxes:[{d:10,x:0,ready:0}],
  shots:[0,1,2,3,4].map(kind=>({kind,d:20,x:0,height:1,age:.1,radius:1}))}
 const view=actionView(scene,race,[],{})
 view.draw()
 scene.updateMatrixWorld()
 for(const name of Object.keys(formaAssets('specials')).filter(n=>n.startsWith('Arcade '))){
  const item=scene.getObjectByName(name)
  assert.ok(item?.isLOD&&item.matrixWorld.elements.every(Number.isFinite),name)
 }
 view.clear()
 assert.equal(scene.children.length,0)
})
