import * as T from 'three'

// Paint in the original Forma coordinates so graphics stay registered across LODs.
export function finishMaterial(paint,offset,nose,hood,roof){
 const uniforms={
  finishMode:{value:0},carbonHood:{value:false},graphic:{value:0},
  ink:{value:new T.Color()},origin:{value:new T.Vector3(...offset)},
  panel:{value:new T.Vector3(nose,hood,roof?.[0]??10)}
 }
 paint.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='varying vec3 localPoint; uniform vec3 origin;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position+origin;')
  shader.fragmentShader=`
   varying vec3 localPoint;
   uniform bool carbonHood;
   uniform int graphic,finishMode;
   uniform vec3 ink,panel;
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=localPoint;
   if(finishMode>0){
    vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float h=r.y+.12*sin(r.x*6.);
    vec3 sky=mix(vec3(.035,.05,.085),vec3(.62,.75,.98),smoothstep(.0,.14,h));
    sky+=.34*(1.-smoothstep(-.92,-.4,h));
    sky+=.85*(1.-smoothstep(.025,.065,abs(h-.64)));
    sky+=.45*(1.-smoothstep(.02,.05,abs(h+.22)));
    float strip=abs(fract((r.x+.35*r.z)*2.5)-.5);
    sky+=vec3(.65,.77,.94)*(1.-smoothstep(.012,.065,strip));
    float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    if(finishMode==1){
     outgoingLight=sky*mix(vec3(1.),diffuseColor.rgb,.48)+outgoingLight*.045;
    }else if(finishMode==2){
     // Flakes are anchored to the body and fade out at a distance.
     vec3 cell=floor(p*95.);
     float grain=fract(sin(dot(cell,vec3(12.9898,78.233,39.425)))*43758.5453);
     float fade=1.-smoothstep(.012,.036,length(fwidth(p)));
     float glint=smoothstep(.86,1.,grain)*fade;
     outgoingLight=outgoingLight*.64+sky*(.055+diffuseColor.rgb*.42+glint*.32);
    }else{
     vec3 sheen=mix(vec3(.32,.68,1.),vec3(1.,.34,.64),smoothstep(.12,.75,grazing));
     outgoingLight=outgoingLight*.82+sheen*(.09+.42*grazing)+sky*.085;
    }
   }
   if(abs(p.x)<.94 && p.z<panel.x-1.08 && p.z>-.87 && p.y>panel.y-.05 && p.y<panel.y+.14)
    outgoingLight=vec3(.012,.017,.03);
   bool bonnet=p.z>panel.x-.98 && p.y>panel.y-.21 && abs(p.x)<.84 && p.y<panel.y+.045;
   if(carbonHood && bonnet){
    vec2 weave=floor(vec2(p.x+p.z,p.z-p.x)*54.);
    outgoingLight=vec3(.022,.028,.04)+vec3(.036)*step(1.,mod(weave.x+floor(weave.y*.5),2.));
   }
   if(graphic>0){
    bool top=bonnet || p.y>panel.z-.065;
    float u=top?p.x:(p.y-.57)*1.45;
    float v=p.z;
    bool mark=false;
    if(graphic==1) mark=abs(u)<.32 && mod(floor(u*6.25)+floor(v*6.25),2.)<1.;
    if(graphic==2) mark=abs(u-.32*fract(v*1.35)+.16)<.085;
    if(graphic==3) mark=abs(u)<.44 && fract((v+abs(u)*.66)*2.8)<.4;
    if(mark && (top || (abs(p.x)>.95 && abs(v)<.88))) outgoingLight=ink;
   }
   #include <opaque_fragment>
  `)
 }
 return options=>{
  uniforms.finishMode.value=['gloss','chrome','metallic','pearl'].indexOf(options.finish)
  uniforms.carbonHood.value=options.hood==='carbon'
  uniforms.graphic.value=options.stripe && options.stripe!=='off'?['','check','bolt','arrow'].indexOf(options.pattern):0
  if(uniforms.graphic.value>0)uniforms.ink.value.set(options.stripe)
 }
}
