import * as T from 'three'
import {gradeGLSL} from '@kern/runtime'

// High and Ultra share the depth buffer and a single resolve for contact
// shading, nitro, bloom and the linear-to-display transform.
export function raceComposite(renderer){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{
  type:hdr?T.HalfFloatType:T.UnsignedByteType,
  depthTexture:new T.DepthTexture(1,1),samples:Math.min(2,renderer.capabilities.maxSamples)
 })
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const size=new T.Vector2()
 const u={
  frame:{value:target.texture},depth:{value:target.depthTexture},
  viewport:{value:new T.Vector4()},tone:{value:new T.Vector3()},
  boost:{value:0},time:{value:0},bloom:{value:0},ao:{value:0}
 }
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 v;
   uniform sampler2D frame,depth;
   uniform vec4 viewport;
   uniform vec3 tone;
   uniform float boost,time,bloom,ao;
   ${gradeGLSL}
   float distanceAt(vec2 uv){
    float n=viewport.z,f=viewport.w;
    return n*f/(f-texture2D(depth,uv).r*(f-n));
   }
   void main(){
    vec3 rgb=texture2D(frame,v).rgb,halo=vec3(0.);
    float z=distanceAt(v),shade=0.;
    vec2 axis=vec2(1.,0.);
    for(int i=0;i<8;i++){
     vec2 offset=axis*viewport.xy;
     vec3 tap=texture2D(frame,v+offset*(2.+.83*float(i))).rgb;
     halo+=max(min(tap,vec3(3.))-.78,vec3(0.));
     float dz=z-distanceAt(v+offset*clamp(42./z,1.,7.));
     shade+=smoothstep(.035,.18,dz)*(1.-smoothstep(.2,.8,dz));
     axis=mat2(-.7374,.6755,-.6755,-.7374)*axis;
    }
    if(boost>.001){
     vec2 r=v-vec2(.5,.58);
     float edge=smoothstep(.26,.64,length(r));
     for(int i=1;i<5;i++)rgb+=texture2D(frame,v-r*.0035*boost*edge*float(i)).rgb;
     float angle=atan(r.y,r.x);
     float rays=pow(max(0.,sin(angle*164.+sin(angle*69.))),22.);
     float streak=pow(max(0.,sin(length(r)*21.-time*23.+rays*5.)),4.);
     rgb=rgb*.2+vec3(.25,.68,1.)*edge*edge*boost*(rays*streak*.9+.04);
    }
    rgb=rgb*(1.-ao*shade*.125)+bloom*halo*.125;
    gl_FragColor=vec4(kernGrade(rgb,tone.x,tone.y,tone.z),1.);
    #include <colorspace_fragment>
   }`
 }))
 quad.frustumCulled=false
 return (scene,view,frame,p)=>{
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  u.viewport.value.set(1/size.x,1/size.y,view.near,view.far)
  u.tone.value.set(p.exposure,p.saturation,p.contrast)
  u.ao.value=p.ao
  u.bloom.value=p.bloom
  u.boost.value=frame.cam.kick
  u.time.value=frame.time
  const previous=renderer.getRenderTarget(),reset=renderer.info.autoReset
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,view)
   renderer.setRenderTarget(previous)
   renderer.info.autoReset=false
   renderer.render(quad,camera)
  }finally{
   renderer.info.autoReset=reset
   renderer.setRenderTarget(previous)
  }
 }
}
