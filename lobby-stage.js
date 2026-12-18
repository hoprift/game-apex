import * as T from 'three'
import {formaAssets} from './forma-assets.js'
import {groundTexture} from './lobby-ground.js'

// The two Forma meshes share world-space texture coordinates. The white
// stone insert on the plinth continues the ground pattern beneath the car.
const buffers=new WeakMap()
const metal=new T.MeshPhongMaterial({
 vertexColors:true,flatShading:true,side:T.DoubleSide,specular:0x212633,shininess:18
})
function stageMesh(parent,name,materials){
 const source=formaAssets('lobby')?.[name]?.lods[0]
 if(!source)return
 let geometry=buffers.get(source)
 if(!geometry){
  const {position,color,index}=source
  geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  if(materials.length===1)geometry.setIndex(ArrayBuffer.isView(index)?new T.BufferAttribute(index,1):index)
  else{
   const groups=[[],[],[]]
   for(let i=0;i<index.length;i+=3){
    const j=index[i]*3
    const slot=color[j+1]>.99&&color[j+2]>.8?(color[j]>.99?2:color[j]<.01?1:0):0
    groups[slot].push(index[i],index[i+1],index[i+2])
   }
   geometry.setIndex(groups.flat())
   let offset=0
   groups.forEach((indices,i)=>{
    geometry.addGroup(offset,indices.length,i)
    offset+=indices.length
   })
  }
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  buffers.set(source,geometry)
 }
 const mesh=new T.Mesh(geometry,materials.length===1?materials[0]:materials)
 mesh.name=name
 parent.add(mesh)
 return mesh
}

// A small light map anchors the projected silhouettes to the terrain.
// It changes only on a course switch or a change to the camera framing.
function contactMap(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 let previous
 function update(contacts){
  if(previous===contacts)return
  previous=contacts
  ctx.fillStyle='white';ctx.fillRect(0,0,1024,512)
  for(const [x,y,width] of contacts){
   ctx.save()
   ctx.translate(x*1024,y*512)
   ctx.scale(width*610,Math.max(2,Math.min(11,width*56)))
   const shade=ctx.createRadialGradient(0,0,0,0,0,1)
   shade.addColorStop(0,'#00000079');shade.addColorStop(1,'#00000000')
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2)
   ctx.restore()
  }
  texture.needsUpdate=true
 }
 return {texture,update}
}

function surfaceMaterial(uniforms,ground){
 const material=new T.MeshBasicMaterial({transparent:ground,depthWrite:!ground,side:T.DoubleSide})
 material.forceSinglePass=true
 material.customProgramCacheKey=()=>ground?'lobby-ground':'lobby-inlay'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='varying vec2 worldXZ; varying vec3 projected;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   worldXZ=(modelMatrix*vec4(transformed,1.)).xz;
   projected=gl_Position.xyw;
  `)
  shader.fragmentShader=`
   varying vec2 worldXZ;
   varying vec3 projected;
   uniform sampler2D terrain;
   uniform sampler2D contacts;
   uniform bool natural;
   uniform vec4 stageRows;
   uniform vec3 haze;
   uniform vec3 strip;
   uniform float horizon;
   float gap(vec2 p,float z,float count){
    float edge=(count-1.)*.5;
    float x=clamp(floor(p.x/6.27+edge+.5)-edge,-edge,edge);
    return length(p-vec2(6.27*x,z))-3.;
   }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 screen=projected.xy/projected.z*.5+.5;
   float distanceY=(1.-screen.y)/horizon;
   vec2 uvGround=worldXZ/6.;
   outgoingLight=texture2D(terrain,uvGround).rgb;
   if(natural)outgoingLight=mix(outgoingLight,texture2D(terrain,uvGround.yx*.53).rgb,.37);
   ${ground?`
    float d=gap(worldXZ,stageRows.x,stageRows.y);
    if(stageRows.w>0.)d=min(d,gap(worldXZ,stageRows.z,stageRows.w));
    float mist=1.-smoothstep(.79,1.21,distanceY);
    outgoingLight=mix(outgoingLight,haze,.50*mist);
    outgoingLight*=.28+.72*texture2D(contacts,screen).r;
    outgoingLight*=.15+.85*smoothstep(-.05,.26,d);
    outgoingLight+=strip*.035*exp(-max(0.,d)*5.);
    diffuseColor.a*=smoothstep(.76,.985,distanceY);
   `:`
    outgoingLight=outgoingLight*.94+strip*.005;
   `}
   #include <opaque_fragment>
  `)
 }
 return material
}

export function lobbyFloor(scene){
 const uniforms={
  terrain:{value:null},natural:{value:false},contacts:{value:null},stageRows:{value:new T.Vector4()},
  haze:{value:new T.Color()},strip:{value:new T.Color()},horizon:{value:1}
 }
 const surface=surfaceMaterial(uniforms,false)
 const deck=stageMesh(scene,'Apex Grid Apron',[surfaceMaterial(uniforms,true)])
 let shadows,current
 function pedestal(group){
  const light=new T.MeshBasicMaterial({side:T.DoubleSide})
  const mesh=stageMesh(group,'Apex Launch Plinth',[metal,light,surface])
  if(mesh){
   mesh.position.y=-mesh.geometry.boundingBox.max.y-.001
   if(deck)deck.position.y=mesh.position.y-deck.geometry.boundingBox.max.y
  }
  return light
 }
 function layout(id,sky,horizon,contacts,cols,count,backZ,extent){
  if(!deck)return
  if(current!==id){
   current=id
   uniforms.terrain.value?.dispose()
   uniforms.terrain.value=groundTexture(id)
   uniforms.natural.value=['alpine','savanna','hawaii','mesa','moon'].includes(id)
   uniforms.haze.value.set(sky.haze)
   uniforms.strip.value.set(sky.accent)
  }
  shadows??=contactMap()
  shadows.update(contacts??[])
  uniforms.contacts.value=shadows.texture
  uniforms.horizon.value=horizon
  uniforms.stageRows.value.set(backZ,cols,0,count-cols)
  deck.scale.x=deck.scale.z=Math.max(1,extent/50)
 }
 return {pedestal,layout}
}

// Focal length in pixels keeps one metre at the front row centre equal to
// unit pixels. A longer lens keeps the outer cars in wide lineups in frame.
export function frameStage(camera,w,h,unit,firstY,lastY,cols){
 const gap=(lastY-firstY)/unit
 const distance=Math.max(11.2,cols*8,gap*28,h/unit*1.35)
 const angle=Math.atan(.235),sin=Math.sin(angle),cos=Math.cos(angle)
 const backZ=-gap/(sin-gap*cos/distance)
 const backScale=distance/(distance-backZ*cos)
 const extent=Math.max(50,-backZ*2+30,w/unit*2,h/unit*3)
 camera.position.set(0,distance*sin,distance*cos)
 camera.rotation.x=-angle
 camera.aspect=w/h
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(h/(2*unit*distance)))
 camera.far=distance+extent*2
 camera.updateProjectionMatrix()
 // Shift the lens rather than tipping the camera when a party panel opens.
 camera.projectionMatrix.elements[9]=lastY/h*2-1
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 return {backZ,backScale,extent}
}
