import * as T from 'three'
import {formaAssets} from './forma-assets.js'

// Only the cyan inlays in these two Forma models follow the current course.
// Keep the studio mesh shared across slots, with a separate lamp per driver.
const buffers=new WeakMap()
const metal=new T.MeshPhongMaterial({
 vertexColors:true,flatShading:true,side:T.DoubleSide,specular:0x212633,shininess:18
})
function stageMesh(parent,name,light){
 const source=formaAssets('lobby')?.[name]?.lods[0]
 if(!source)return
 let geometry=buffers.get(source)
 if(!geometry){
  const {position,color,index}=source
  const shell=[],lamps=[]
  for(let i=0;i<index.length;i+=3){
   const j=index[i]*3
   const target=color[j]<.01&&color[j+1]>.99&&color[j+2]>.8?lamps:shell
   target.push(index[i],index[i+1],index[i+2])
  }
  geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geometry.setIndex(shell.concat(lamps))
  geometry.addGroup(0,shell.length,0)
  geometry.addGroup(shell.length,lamps.length,1)
  geometry.computeVertexNormals()
  buffers.set(source,geometry)
 }
 const mesh=new T.Mesh(geometry,[metal,light])
 mesh.name=name
 parent.add(mesh)
 return mesh
}

export function lobbyStage(group){
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 const mesh=stageMesh(group,'Apex Launch Plinth',light)
 if(mesh)mesh.position.y=-.358
 return light
}

export function lobbyFloor(scene){
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 const deck=stageMesh(scene,'Apex Grid Apron',light)
 // Project the shadow and reflected strip light onto the existing apron.
 // Orthographic view-space coordinates keep them aligned across both rows.
 const rows=new T.Vector4()
 if(deck){
  const surface=deck.material[0]=metal.clone()
  surface.onBeforeCompile=shader=>{
   shader.uniforms.stageRows={value:rows}
   shader.uniforms.stripColor={value:light.color}
   shader.fragmentShader=`
    uniform vec4 stageRows;
    uniform vec3 stripColor;
    float plinthDistance(vec2 p,float y,float count){
     float edge=(count-1.)*.5;
     float x=clamp(floor(p.x/6.27+edge+.5)-edge,-edge,edge);
     return length(vec2(p.x-6.27*x,(p.y-y+.35)*4.1231));
    }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float d=plinthDistance(-vViewPosition.xy,stageRows.x,stageRows.y);
    if(stageRows.w>0.)d=min(d,plinthDistance(-vViewPosition.xy,stageRows.z,stageRows.w));
    float spill=max(d-3.,0.);
    outgoingLight*=.22+.58*smoothstep(2.98,3.8,d);
    outgoingLight+=stripColor*.15*exp(-spill*2.7)*smoothstep(2.87,3.23,d);
    #include <opaque_fragment>
   `)
  }
 }
 return (width,height,lastY,accent,rowGap=0,cols=1,count=1)=>{
  if(!deck)return
  rows.set(lastY+rowGap,cols,lastY,count-cols)
  light.color.set(accent).multiplyScalar(.72)
  // Orthographic lobby camera looks down one metre per four forward.
  // Keep the rear edge five metres beyond the back row and cover the viewport.
  const slope=Math.sqrt(17/16)
  const y=lastY*slope-.49
  const start=-5-rowGap*slope*4
  const length=Math.max(25.08,(y+height*slope/2)*4-start+1)
  deck.scale.set(Math.max(1,width/25.08),1,length/25.08)
  deck.position.set(0,y,start+length/2)
 }
}
