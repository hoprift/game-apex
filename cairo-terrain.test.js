import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {selectCourse,length,point,halfWidth,narrowing} from './route.js'
import {cairo} from './cairo-map.js'
import {trail,nile,nileX,nileDistance,waterLevel} from './cairo-terrain.js'
import {terrainField} from './terrain.js'

test('Cairo preserves a continuous Nile channel below both jumps',()=>{
 selectCourse(cairo)
 const {heightAt}=terrainField(),scene=new Scene()
 const tick=nile(scene)
 tick(1)
 const water=scene.getObjectByName('cairo/nile')
 assert.equal(water.geometry.attributes.position.getY(0),waterLevel)
 for(let z=-690;z<=690;z+=2){
  for(const dx of [-50,0,50]){
   assert.ok(heightAt(nileX(z)+dx,z)<waterLevel-1,'Blocked Nile at '+z)
  }
 }
 const crossings=new Set()
 for(let d=0;d<length;d++){
  const {p}=point(d)
  if(nileDistance(p.x,p.z)>=0)continue
  const i=cairo.riverBridges.findIndex(([a,b])=>d>=a&&d<=b)
  assert.ok(i>=0&&p.y>waterLevel+10,'Bridge clearance at '+d)
  crossings.add(i)
 }
 assert.equal(crossings.size,2)
})

import {cruise} from './districts/cairo.js'
import {prepareForma,formaAssets} from './forma-assets.js'
import {readFileSync} from 'node:fs'
import {buildDistrict,footprint} from './districts/index.js'
import {loadDistrict} from './districts/registry.js'
await loadDistrict('cairo')
import {Group,PerspectiveCamera} from 'three'

test('Cairo loads the Forma district and sails within the banks through both turns',async()=>{
 selectCourse(cairo)
 await prepareForma('cairo',async url=>({ok:true,json:()=>JSON.parse(readFileSync(url,'utf8'))}))
 const scene=new Scene(),camera=new PerspectiveCamera(65,1.8,.1,1250)
 const animate=buildDistrict(scene,new Group(),terrainField().heightAt)
 const boat=scene.getObjectByName('Cairo Nile Houseboat')
 assert.ok(boat?.isLOD)
 const assets=Object.keys(formaAssets('cairo'))
 assert.equal(assets.length,48)
 for(const name of assets)assert.ok(scene.getObjectByName(name),name)
 let previous
 for(let t=0;t<215;t+=.25){
  const {x,z,yaw}=cruise(t)
  for(const end of [-12,12])assert.ok(nileDistance(x+end*Math.sin(yaw),z+end*Math.cos(yaw))< -10)
  if(previous)assert.ok(Math.hypot(previous.x-x,previous.z-z)<2)
  previous={x,z}
 }
 animate(0,0,camera)
 const start=boat.position.clone()
 animate(2,0,camera)
 assert.ok(start.distanceTo(boat.position)>10)
})

test('Cairo traffic and crowds move while taxis stay outside the racing lanes',async()=>{
 selectCourse(cairo)
 await prepareForma('cairo',async url=>({ok:true,json:()=>JSON.parse(readFileSync(url,'utf8'))}))
 const scene=new Scene()
 const animate=buildDistrict(scene,new Group(),terrainField().heightAt)
 const actors=scene.children.filter(o=>o.isLOD)
 const taxis=actors.filter(o=>o.name==='Cairo Taxi')
 assert.equal(taxis.length,24)
 const clear=footprint()
 animate(0,0)
 const start=actors.map(o=>o.position.clone())
 const moved=new Set()
 for(let t=0;t<34;t+=.5){
  animate(t,0)
  actors.forEach((o,i)=>{
   if(o.position.distanceTo(start[i])>.1)moved.add(o.name)
  })
  for(const {position:{x,z}} of taxis)assert.ok(clear(x,z,3))
 }
 for(const name of ['Metro','Taxi','Spectator','Felucca','Pigeon'])assert.ok(moved.has('Cairo '+name),name)
})

test('Giza tour follows the sand tracks off the raceway and balloons drift above the plateau',async()=>{
 selectCourse(cairo)
 await prepareForma('cairo',async url=>({ok:true,json:()=>JSON.parse(readFileSync(url,'utf8'))}))
 const {heightAt}=terrainField(),scene=new Scene(),clear=footprint()
 const tick=buildDistrict(scene,new Group(),heightAt)
 const rovers=scene.children.filter(o=>o.name==='Cairo Desert Rover')
 const balloons=scene.children.filter(o=>o.name==='Cairo Sunrise Balloon')
 assert.equal(rovers.length,3)
 assert.equal(balloons.length,4)
 tick(0,0)
 const start=balloons.map(o=>o.position.clone())
 for(let i=1;i<=180;i++){
  tick(i/3,0)
  for(const {position:{x,y,z}} of rovers){
   assert.ok(clear(x,z,3))
   assert.equal(y,heightAt(x,z))
   const centre=Math.max(trail.left,Math.min(x,trail.right))
   assert.ok(Math.abs(Math.hypot(x-centre,z-trail.z)-trail.radius)<1e-6)
  }
 }
 balloons.forEach((b,i)=>assert.ok(b.position.distanceTo(start[i])>1&&b.position.y>50))
})

test('Nile fishing boats keep clear of the banks, houseboat and feluccas',async()=>{
 selectCourse(cairo)
 await prepareForma('cairo',async url=>({ok:true,json:()=>JSON.parse(readFileSync(url,'utf8'))}))
 const {heightAt}=terrainField(),scene=new Scene()
 const tick=buildDistrict(scene,new Group(),heightAt)
 const skiffs=scene.children.filter(o=>o.name==='Cairo Fishing Skiff')
 const sails=scene.children.filter(o=>o.name==='Cairo Felucca')
 const house=scene.getObjectByName('Cairo Nile Houseboat')
 assert.equal(skiffs.length,11)
 assert.equal(skiffs.filter(o=>o.userData.fishingRun).length,3)
 tick(0,0)
 const start=skiffs.map(o=>o.position.clone())
 for(let t=0;t<=525;t+=.5){
  tick(t,0)
  for(const [i,boat] of skiffs.entries()){
   const {position:p,rotation:r}=boat
   for(const d of [-4,0,4])assert.ok(heightAt(p.x+d*Math.sin(r.y),p.z+d*Math.cos(r.y))<waterLevel-.6)
   assert.ok(p.distanceTo(house.position)>16)
   for(const sail of sails)assert.ok(p.distanceTo(sail.position)>10)
   for(let j=0;j<i;j++)assert.ok(p.distanceTo(skiffs[j].position)>9)
   if(!boat.userData.fishingRun)assert.ok(p.distanceTo(start[i])<.12)
  }
 }
})

test('West-bank oasis sits below the road and falcons circle above the dunes',async()=>{
 selectCourse(cairo)
 await prepareForma('cairo',async url=>({ok:true,json:()=>JSON.parse(readFileSync(url,'utf8'))}))
 const {heightAt}=terrainField(),scene=new Scene()
 const tick=buildDistrict(scene,new Group(),heightAt)
 const spring=scene.getObjectByName('Cairo Oasis Spring')
 assert.ok(spring.isLOD)
 const {x,y,z}=spring.position
 assert.ok(heightAt(x,z)<y)
 for(let i=0;i<60;i++){
  const theta=i*Math.PI/30
  assert.ok(heightAt(x+76*Math.cos(theta),z+67*Math.sin(theta))>y)
 }
 for(let d=3170;d<4500;d++){
  const edge=halfWidth-narrowing(d)
  for(const u of [-edge,0,edge]){
   const p=point(d,u).p
   assert.ok(p.y-heightAt(p.x,p.z)>.25,'road at '+d)
  }
 }
 const birds=scene.children.filter(o=>o.name==='Cairo Desert Falcon')
 assert.equal(birds.length,9)
 tick(0,0)
 const start=birds.map(o=>o.position.clone())
 for(let i=1;i<=24;i++){
  tick(i,0)
  for(const bird of birds){
   const {x,y,z}=bird.position
   assert.ok(y>heightAt(x,z)+3)
  }
 }
 birds.forEach((b,i)=>assert.ok(b.position.distanceTo(start[i])>2))
})
