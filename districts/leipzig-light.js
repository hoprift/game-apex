import * as T from 'three'

// Forma batches are still empty at bake time. Keep just the main opaque
// silhouettes until the light map is drawn, independent of the first camera.
const casters=new WeakMap()
const dimensions={
 'Leipzig Street Lime':[8,10,7,true],'Clara Ornamental Tree':[9,9,9,true],
 'Leipzig Wilhelminian Block':[19,20,19],'Saxon Arcade House':[17,22,10],
 'Old Town Hall Frontage':[15,23,26],'Old Town Hall Clocktower':[11,46,11],
 'Leipzig Opera':[73,32,55],'Leipzig Gewandhaus':[90,32,55],
 'Leipzig Paulinum':[44,39,45],'Leipzig Lecture Wing':[64,21,39],
 'Messe Glass Hall':[36,26,48],'Leipzig Central Train Hall':[34,26,118],
 'Clara Gate Lodge':[7,12,7],'Clara Timber Boathouse':[36,13,22],
 'Riverside Fair Tent':[4,3,4],'Elster Brick Warehouse':[34,19,28],
 'Leipzig Fruit Kiosk':[6,4,6],'Leipzig Cafe Pair':[5,4,5,true]
}
export function withCityShadows(scene,place){
 const entries=[]
 casters.set(scene,entries)
 return (name,x,y,z,yaw=0,sx=1,sy=1,sz=1,tint,tilt)=>{
  if(!place(name,x,y,z,yaw,sx,sy,sz,tint,tilt))return false
  if(dimensions[name]){
   const [w,h,l,round]=dimensions[name]
   entries.push([x,y+h*sy*.5,z,w*sx,h*sy,l*sz,yaw,round])
  }
  return true
 }
}

// Bake the projected silhouettes once from the actual instance matrices.
// Only low surfaces receive them, keeping the viaducts, train and cars lit.
export function leipzigLight(scene){
 const canvas=document.createElement('canvas')
 canvas.width=3072;canvas.height=2688
 const ctx=canvas.getContext('2d')
 ctx.setTransform(2,0,0,2,536,1344)
 ctx.fillStyle='white'
 const m=new T.Matrix4(),v=new T.Vector3(),size=new T.Vector3(),q=new T.Quaternion()
 for(const mesh of scene.children){
  if(!mesh.name.startsWith('district/leipzig/'))continue
  const foliage=mesh.name.endsWith('/tree')
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m)
   m.decompose(v,q,size)
   const {x,y,z}=v,{x:w,y:h,z:l}=size
   shadow(x,y,z,w,h,l,Math.atan2(m.elements[8],m.elements[10]),foliage||mesh.name.endsWith('/cylinder'))
  }
 }
 for(const args of casters.get(scene)??[])shadow(...args)
 casters.delete(scene)
 function shadow(x,y,z,w,h,l,yaw,round){
   if(h<.45||y+h*.5<.4||w>130||l>130)return
   const bottom=Math.max(0,y-h*.5)
   if(round){
    ctx.beginPath()
    ctx.ellipse(x+y*.55,z+y*.66,w*.53+h*.08,l*.53+h*.09,0,0,Math.PI*2)
    ctx.fill()
    return
   }
   if(h<1.6&&w<1&&l<1)return
   // Convex outline of an upright box swept along the sunlight vector.
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const dx=.55*c-.66*s,dz=.55*s+.66*c
   ctx.save()
   ctx.translate(x+.55*bottom,z+.66*bottom)
   ctx.rotate(-yaw)
   ctx.scale(Math.sign(dx)||1,Math.sign(dz)||1)
   const a=w/2,b=l/2,u=Math.abs(dx)*h,r=Math.abs(dz)*h
   ctx.beginPath()
   ctx.moveTo(-a,-b);ctx.lineTo(a,-b);ctx.lineTo(a+u,-b+r)
   ctx.lineTo(a+u,b+r);ctx.lineTo(-a+u,b+r);ctx.lineTo(-a,b)
   ctx.closePath();ctx.fill();ctx.restore()
 }
 const mask=new T.CanvasTexture(canvas)
 mask.flipY=false
 const materials=new Set()
 for(const mesh of scene.children){
  const mat=mesh.material
  if(!mesh.isMesh||(!mat?.isMeshBasicMaterial&&!mat?.isMeshLambertMaterial)||mat.transparent)continue
  if(mat.onBeforeCompile!==T.Material.prototype.onBeforeCompile||materials.has(mat))continue
  materials.add(mat)
  // The world disposer releases texture properties when switching courses.
  mat.cityShade=mask
  mat.onBeforeCompile=shader=>{
   shader.uniforms.cityShade={value:mask}
   shader.vertexShader='varying vec3 cityPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 groundPos=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     groundPos=instanceMatrix*groundPos;
    #endif
    cityPos=(modelMatrix*groundPos).xyz;
   `)
   shader.fragmentShader='varying vec3 cityPos; uniform sampler2D cityShade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uvShade=(cityPos.xz+vec2(268.,672.))/vec2(1536.,1344.);
    float shade=texture2D(cityShade,uvShade).a*(1.-smoothstep(.2,1.3,cityPos.y));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.55,.65,.79),shade);
   `)
  }
 }
}
