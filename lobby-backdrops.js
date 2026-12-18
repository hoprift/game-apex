import * as T from 'three'
import {formaAssets,prepareForma} from './forma-assets.js'
import {backdropModels} from './lobby-models.js'

// Projected x, height in fractions of the sky, yaw. Keep the centre open
// for the car and driver badges. Ships and animals read best in profile.
const views={
 coast2:[[.19,.83,.33],[.77,.67,-.4]],
 alpine:[[.22,.65,.38],[.81,.58,-.54]],
 mesa:[[.17,.85,.4],[.76,.66,-.41]],
 port:[[.2,.96,.46],[.78,.57,-1.16]],
 dubai:[[.81,.85,-.37],[.23,.7,.21]],
 sakura:[[.19,.86,.34],[.79,.58,-.12]],
 lava:[[.23,.76,.35],[.82,.54,-.58]],
 hawaii:[[.25,.67,.48],[.79,.54,-.46]],
 savanna:[[.2,.73,.6],[.81,.61,-1.28]],
 moon:[[.84,.91,-.44],[.19,.69,.43]],
 sole:[[.21,.86,.48],[.79,.52,-.47]],
 santorini:[[.21,.77,.48],[.79,.61,-.3]],
 vegas:[[.76,.88,-.43],[.19,.69,.24]],
 jungle:[[.22,.83,.26],[.81,.55,-.15]],
 atlantis:[[.79,.84,-.32],[.19,.6,.18]],
 pirate:[[.17,.87,.39],[.78,.59,-1.08]],
 factory:[[.24,.75,.22],[.79,.56,-.34]],
 medieval:[[.2,.66,.23],[.81,.65,-.48]],
 leipzig:[[.23,.91,.44],[.78,.74,-.35]],
 rio:[[.2,.74,.24],[.84,.88,-.38]],
 cairo:[[.76,.78,-.32],[.22,.51,1.14]]
}

// The rear skyline is lower behind the car. A nearer row on each flank
// overlaps the horizon, then the edge props frame the stage.
const skyline=[
 [.01,.54,.24],[.08,.72,.68],[.14,.42,-.45],[.25,.37,.06],
 [.31,.56,-.31],[.36,.34,.52],[.43,.2,.77],[.54,.18,-.21],
 [.62,.27,-.11],[.68,.44,.49],[.74,.35,-.65],[.87,.55,.31],
 [.94,.63,-.43],[1,.39,.2]
]
const rhythm=[[.055,.52,.63],[.12,.31,-.09],[.315,.27,.28],[.7,.26,-.32],[.89,.31,.14],[.95,.49,-.37]]
// Broad buildings, cargo and rocks need more space around the focal models.
const flanks={
 coast2:[[.04,.42,.49],[.295,.24,-.26],[.93,.36,-.65]],
 port:[[.045,.23,.49],[.28,.19,-.21],[.968,.23,-.27]],
 mesa:[[.03,.43,.28],[.865,.32,-.14],[.97,.41,.42]],
 savanna:[[.07,.37,.49],[.3,.28,-.35],[.935,.34,-.11]],
 cairo:[[.04,.41,.42],[.32,.22,-.16],[.944,.45,-.4]]
}
const edges=[[.014,.86,.31],[.986,.71,-.53]]

// Project the footprint, not the bounding box of an overhanging canopy or jib.
function footing(geometry,height,yaw){
 const p=geometry.attributes.position,c=Math.cos(yaw),s=Math.sin(yaw)
 let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity
 for(let i=0;i<p.count;i++){
  if(p.getY(i)>height*.045)continue
  const x=p.getX(i)*c+p.getZ(i)*s,z=p.getZ(i)*c-p.getX(i)*s
  left=Math.min(left,x);right=Math.max(right,x)
  back=Math.min(back,z);front=Math.max(front,z)
 }
 return {x:(left+right)/2,z:(front+back)/2,width:Math.max(right-left,height*.065)}
}

// Keep the original Forma palette above the skirt. The last few centimetres
// receive less skylight, continuing into the contact shadows on the ground.
function groundShading(shader,height){
 shader.uniforms.modelHeight={value:height}
 shader.vertexShader='uniform float modelHeight; varying float terrainHeight;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>', '#include <begin_vertex>\n terrainHeight=position.y/modelHeight;')
 shader.fragmentShader='varying float terrainHeight;\n'+shader.fragmentShader.replace(
  '#include <opaque_fragment>',`
   outgoingLight *= .56 + .44*smoothstep(0.,.115,terrainHeight);
   #include <opaque_fragment>
  `)
}

export function createBackdrops(scene){
 const group=new T.Group()
 group.name='Lobby scenery'
 scene.add(group)
 const rows=[]
 let active,source,contacts=[]
 function select(id,assets=formaAssets('lobby')){
  if(active===id&&source===assets)return
  active=id;source=assets
  for(const {mesh} of rows){
   mesh.dispose()
   mesh.geometry.dispose()
   mesh.material.dispose()
  }
  rows.length=0
  contacts=[]
  group.clear()
  if(!assets||!views[id])return
  // The production pack embeds the middle LOD. In development the synced
  // JSON files stay independent so a track edit needs no second export.
  if(import.meta.env?.DEV&&!assets[backdropModels[id][0]]){
   Promise.resolve(prepareForma(id)).then(()=>{
    const track=formaAssets(id)
    if(active===id&&track?.[backdropModels[id][0]])select(id,track)
   })
   return
  }
  const [main,secondary]=views[id]
  const layers=[skyline,[main],[secondary],flanks[id]??rhythm,edges]
  backdropModels[id].forEach((name,i)=>{
   const levels=assets[name]?.lods
   const level=levels?.[1]??levels?.[0]
   if(!level)return
   const geometry=new T.BufferGeometry()
   for(const attr of ['position','color']){
    const values=level[attr]
    geometry.setAttribute(attr,new T.BufferAttribute(values instanceof Float32Array?values:new Float32Array(values),3))
   }
   geometry.setIndex(ArrayBuffer.isView(level.index)?new T.BufferAttribute(level.index,1):level.index)
   geometry.computeBoundingBox()
   const size=geometry.boundingBox.getSize(new T.Vector3())
   const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
   material.color.setScalar([.26,.64,.64,.46,.39][i])
   material.onBeforeCompile=shader=>groundShading(shader,size.y)
   const mesh=new T.InstancedMesh(geometry,material,layers[i].length)
   mesh.name=name
   group.add(mesh)
   const places=layers[i].map(([x,height,yaw])=>({x,height,yaw,foot:footing(geometry,size.y,yaw)}))
   rows.push({mesh,size,places,layer:i})
  })
  width=0
 }

 let width=0,top,horizon,tint
 const pose=new T.Object3D()
 function layout(camera,horizonFraction,hazeColor){
  if(!rows.length)return contacts
  if(width===camera.right-camera.left&&top===camera.top&&horizon===horizonFraction&&tint===hazeColor)return contacts
  contacts=[]
  width=camera.right-camera.left;top=camera.top;horizon=horizonFraction;tint=hazeColor
  const sky=(camera.top-camera.bottom)*horizonFraction
  // Orthographic projection: world Y and depth both shift the screen baseline.
  const up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion)
  for(const {mesh,size,places,layer} of rows){
   const depth=[-68,-51,-51,-41,-32][layer]
   // Keep the footprints within the apron material's soft horizon blend.
   const baseline=top-sky*[1.02,1.04,1.04,1.05,1.07][layer]
   mesh.material.emissive.set(hazeColor).multiplyScalar([.27,.064,.064,.031,.009][layer])
   places.forEach(({x,height,yaw,foot},i)=>{
    const span=Math.abs(Math.cos(yaw))*size.x+Math.abs(Math.sin(yaw))*size.z
    const scale=Math.min(sky*height/size.y,width*[.24,.41,.41,.23,.26][layer]/span)
    const z=depth+(i%3)*1.6
    // Stagger repeated elements in depth, including their projected contact.
    const contact=baseline-sky*(i%3)*.01
    pose.position.set((x-.5)*width,(contact-up.z*(z+foot.z*scale))/up.y,z)
    contacts.push([x+foot.x*scale/width,(top-contact)/(camera.top-camera.bottom),foot.width*scale/width])
    pose.rotation.y=yaw
    pose.scale.setScalar(scale)
    pose.updateMatrix()
    mesh.setMatrixAt(i,pose.matrix)
   })
   mesh.instanceMatrix.needsUpdate=true
   mesh.computeBoundingSphere()
  }
  return contacts
 }
 return {select,layout}
}
