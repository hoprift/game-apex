import * as T from 'three'
import {environmentProfile,gradeGLSL,shadeFoliage,shadeLandscape} from '@kern/runtime'
import riviera from './forma-environments/riviera/lights.json' with {type:'json'}
import lagoon from './forma-environments/lagoon/lights.json' with {type:'json'}
import sunset from './forma-environments/sunset/lights.json' with {type:'json'}
import glacier from './forma-environments/glacier/lights.json' with {type:'json'}
import neon from './forma-environments/neon/lights.json' with {type:'json'}
import desert from './forma-environments/desert/lights.json' with {type:'json'}
import daylight from './forma-environments/daylight/lights.json' with {type:'json'}

export const lighting={
 sole:riviera,dubai:riviera,santorini:riviera,medieval:riviera,
 coast2:lagoon,hawaii:lagoon,pirate:lagoon,jungle:lagoon,atlantis:lagoon,
 rio:sunset,lava:sunset,alpine:glacier,moon:glacier,
 vegas:neon,port:neon,mesa:desert,savanna:desert,cairo:desert,
 leipzig:daylight,sakura:daylight,factory:daylight
}

export function raceEnvironment(sun,ambient){
 const breeze=new T.Vector2(),land={value:new T.Vector4()},tone={value:new T.Vector3()}
 const sea={value:new T.Vector4()},deep={value:new T.Color()},shoal={value:new T.Color()}
 const direct={value:true}
 const seen=new WeakSet()
 let profile
 function surface(mat){
  if(!mat||seen.has(mat))return
  const kind=mat.userData.surface
  if(!kind&&!mat.isMeshLambertMaterial&&!mat.isMeshPhongMaterial)return
  seen.add(mat)
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-apex-'+(kind||'lit')
  mat.onBeforeCompile=function(shader,gl){
   previous.call(this,shader,gl)
   if(kind==='land')shadeLandscape(shader,land)
   if(kind==='leaves')shadeFoliage(shader,breeze,{value:.84})
   if(kind==='sea')water(shader,sea,deep,shoal)
   if(kind==='prop'){
    // Fade the base tint over the first metre, including scaled instances.
    shader.vertexShader='varying float apexFoot;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float h=position.y;
     #ifdef USE_INSTANCING
       h*=length(instanceMatrix[1].xyz);
     #endif
     apexFoot=smoothstep(-.05,1.15,h);`)
    shader.fragmentShader='varying float apexFoot;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     diffuseColor.rgb*=mix(vec3(.71,.76,.84),vec3(1.),apexFoot);`)
   }
   shader.uniforms.apexDirect=direct
   shader.uniforms.apexTone=tone
   shader.fragmentShader='uniform bool apexDirect;uniform vec3 apexTone;\n'+gradeGLSL+shader.fragmentShader.replace(
    '#include <colorspace_fragment>',
    'if(apexDirect)gl_FragColor.rgb=kernGrade(gl_FragColor.rgb,apexTone.x,apexTone.y,apexTone.z);\n#include <colorspace_fragment>')
  }
  mat.needsUpdate=true
 }
 function apply(id,quality,root){
  const p=profile=environmentProfile((lighting[id]??daylight).environment.style,quality)
  tone.value.set(p.exposure,p.saturation,p.contrast)
  breeze.y=.009*p.wind
  land.value.set(root.userData.seaLevel??-10000,.7,quality==='low'?.28:.68,p.ao)
  sea.value.set(0,p.waveStrength,p.caustics,p.reflection)
  deep.value.set(p.deepColor)
  shoal.value.set(p.shallowColor)
  sun.color.set(p.sunColor)
  sun.intensity=2.1*p.sunIntensity
  if(ambient){
   ambient.groundColor.set(p.shadowColor).multiplyScalar(.69)
   ambient.intensity=1.65*p.fillIntensity
  }
  root.traverse(m=>{
   if(!m.isMesh)return
   if(Array.isArray(m.material))m.material.forEach(surface)
   else surface(m.material)
   const kind=m.material?.userData.surface
   if(kind==='land')m.receiveShadow=true
   if(kind==='prop'||kind==='leaves'){
    // Instanced batches are already culled for the racing camera. Restrict
    // extra shadow draws to nearby rigid props on the two higher tiers.
    m.receiveShadow=p.ao>0
    m.castShadow=p.ao>0&&kind==='prop'&&m.geometry.userData.nearProp===true
   }
  })
  return p
 }
 function tick(time){
  breeze.x=time*1.35
  sea.value.x=time
 }
 return {apply,tick,surface,direct,get profile(){return profile}}
}

// Existing racing planes have no depth map. Use the view angle and retain
// the course colour instead of inventing shorelines from noise.
function water(shader,sea,deep,shoal){
 Object.assign(shader.uniforms,{apexSea:sea,apexDeep:deep,apexShoal:shoal})
 shader.vertexShader='varying vec3 apexWater;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  apexWater=(modelMatrix*vec4(transformed,1.)).xyz;`)
 shader.fragmentShader='varying vec3 apexWater;uniform vec4 apexSea;uniform vec3 apexDeep,apexShoal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=apexWater.xz;
  float t=apexSea.x;
  vec3 eye=normalize(cameraPosition-apexWater);
  float swell=sin(dot(p,vec2(.16,.29))+t*.72+sin(.18*p.x-t*.43));
  float wave=sin(dot(p,vec2(.52,1.73))+swell*2.+t*1.6)+cos(dot(p,vec2(.97,-1.28))-t);
  float nearWater=1.-smoothstep(.2,1.6,length(fwidth(p)));
  float bands=clamp(abs(eye.y)+.11*swell*apexSea.y,0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(apexDeep,apexShoal,bands),.57);
  diffuseColor.rgb+=nearWater*apexSea.z*apexSea.y*(.034*wave+smoothstep(1.76,1.99,wave)*vec3(.54,.51,.38));
  diffuseColor.rgb+=apexSea.w*pow(1.-abs(eye.y),5.)*vec3(.32,.44,.55);`)
}
