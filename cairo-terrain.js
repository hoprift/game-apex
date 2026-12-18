import * as T from 'three'

const {smoothstep,lerp}=T.MathUtils
const {sin,cos,abs}=Math
export const trail={left:-175,right:-65,z:-78,radius:22}
export const oasis={x:-101,z:323,y:-1.35}
export const oasisRadius=(x,z)=>Math.hypot((x-oasis.x)/76,(z-oasis.z)/67)
export const waterLevel=-3
export const nileX=z=>430+16*sin(z*.008)+4*cos(z*.021)
export const nileDistance=(x,z)=>abs(x-nileX(z))-74-4*sin(z*.032)-2*cos(z*.055+x*.09)

export function cairoHeight(x,z,dist,road){
 const radius=oasisRadius(x,z)
 if(radius<1.86&&dist>16){
  const floor=oasis.y-1.1+2.25*smoothstep(radius,.66,1.04)
  const rim=2.3+1.6*sin(.08*z+.036*x)
  const garden=lerp(floor,rim,smoothstep(radius,1,1.54))
  const original=duneHeight(x,z,dist,road)
  return lerp(original,garden,(1-smoothstep(radius,1.45,1.86))*smoothstep(dist,16,30))
 }
 return duneHeight(x,z,dist,road)
}
function duneHeight(x,z,dist,road){
 const bank=nileDistance(x,z)
 // Leave the channel open all the way beneath both bridge decks.
 const bed=lerp(-8,0,smoothstep(bank,-10,7))
 if(bank<0)return bed
 const rim=smoothstep(Math.max(abs(x-480)/800,abs(z)/700),.76,1.35)
 const dunes=smoothstep(z,-60,172)*(1-smoothstep(x,215,345))
 const sand=8+4*sin(x*.034+z*.017+sin(.032*z))+3*sin(.049*z-.021*x)
 const highland=dunes*sand+rim*(54+23*cos(.025*x+.018*z)+11*sin(.051*z))
 // Keep the market frontage parallel to the street, including on climbs.
 const land=x>520?lerp(road-.48,highland,smoothstep(dist,25,76)):
  lerp(road-.85,highland,smoothstep(dist,14,66))
 return lerp(bed,land,smoothstep(bank,0,22))
}

export function cairoTint(x,z,y,slope){
 const bank=nileDistance(x,z)
 const grain=sin(.047*x+.031*z)+.5*cos(.081*z-.027*x)
 const radius=oasisRadius(x,z)
 if(radius<.87)return 0x5cae94
 if(radius<.96)return 0xffdc92
 if(radius<1.22+grain*.08)return grain<0?0x89ac54:0xb6c35a
 if(bank<5)return 0xf3cb85
 if(bank<36+grain*10)return grain<0?0x83a953:0xb3c662
 if(slope>4)return [0xb27047,0xca8452,0xdfa466][Math.floor(abs(y+grain)/6)%3]
 if(x>500){
  if(x<650)return 0xe7d2ad
  if(z< -105)return grain<0?0xd38962:0xebb080
  return grain<0?0xb7b8b2:0xdecbba
 }
 return grain<-.55?0xe5a65f:grain>.58?0xffd791:0xf4bf73
}

// Align lanes and pale kerbs with the gaps in the 26 m city blocks.
// Shading in metres keeps the paving continuous across terrain tiles.
export function cairoPaving(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 blockPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n blockPos=position.xz;')
  shader.fragmentShader='varying vec2 blockPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float city=smoothstep(545.,575.,blockPos.x)*(1.-smoothstep(1150.,1190.,blockPos.x))
    *(1.-smoothstep(540.,590.,abs(blockPos.y+25.)));
   float pixel=length(fwidth(blockPos));
   if(blockPos.x<0. && blockPos.y<80.){
    vec2 p=blockPos;
    float route=abs(length(p-vec2(clamp(p.x,${trail.left}.,${trail.right}.),${trail.z}.))-${trail.radius}.);
    float wheel=abs(route-1.08);
    float sand=sin(p.x*.9+p.y*.34+sin(p.y*.82))*.015;
    float track=1.-smoothstep(2.5,4.6,route+sand*22.);
    float dust=1.-smoothstep(.17,.33+pixel,wheel);
    diffuseColor.rgb*=1.+sand-.19*track-.23*dust*(1.-smoothstep(.2,1.3,pixel));
    vec2 avenue=abs(p-vec2(-53.,-253.));
    float path=(1.-smoothstep(6.,9.,avenue.x))*(1.-smoothstep(48.,58.,avenue.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.51,.24),.62*path);
    vec2 local=p-vec2(-71.,-150.);
    vec2 q=abs(vec2(dot(local,vec2(.557,-.83)),dot(local,vec2(.83,.557))));
    float court=1.-smoothstep(0.,2.,max(q.x-21.,q.y-37.));
    float joint=min(abs(fract(q.x/2.)-.5),abs(fract(q.y/3.)-.5));
    float seam=(1.-smoothstep(.01,.038,joint))*(1.-smoothstep(.04,.25,pixel));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.55,.31)*(1.-.19*seam),court);
   }
   if(city>0.){
    vec2 grid=abs(mod(blockPos-vec2(571.,-568.)+13.,26.)-13.);
    float edge=min(grid.x,grid.y);
    vec3 pavement=diffuseColor.rgb;
    float seam=min(abs(fract(blockPos.x*.5)-.5),abs(fract(blockPos.y*.5)-.5));
    pavement*=1.-.16*(1.-smoothstep(.0,.045,seam))*(1.-smoothstep(.05,.24,pixel));
    pavement=mix(pavement,vec3(.85,.76,.58),1.-smoothstep(.15,.35,abs(edge-2.95)));
    vec3 street=vec3(.16,.15,.17);
    float dash=fract((blockPos.x+blockPos.y)*.25);
    if(edge<.10&&max(grid.x,grid.y)>4.&&dash<.54)street=mix(vec3(.78,.68,.44),street,smoothstep(.12,.45,pixel));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(street,pavement,smoothstep(2.5,2.7,edge)),city);
   }
  `)
 }
}

// A continuous water surface with shallow green margins and moving sun glitter.
export function nile(scene){
 const time={value:0}
 const material=new T.MeshBasicMaterial({vertexColors:true})
 material.onBeforeCompile=shader=>{
  shader.uniforms.nileTime=time
  shader.vertexShader='varying vec2 river;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n river=position.xz;')
  shader.fragmentShader='varying vec2 river;uniform float nileTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float current=river.y+nileTime*.73;
   float swell=sin(.61*river.x+.74*current)+cos(.37*river.y-.27*river.x+nileTime);
   float glint=sin(2.95*current+.17*river.x+swell)+cos(1.44*current-.22*river.x+swell*.44);
   diffuseColor.rgb+=vec3(.008,.028,.043)*glint+vec3(.74,.78,.7)*smoothstep(1.84,2.,glint);
  `)
 }
 const geo=new T.PlaneGeometry(260,2240,52,280).rotateX(-Math.PI/2).translate(430,waterLevel,0)
 const p=geo.attributes.position,colors=[],tint=new T.Color(),light=new T.Color(0x49d5b9)
 for(let i=0;i<p.count;i++){
  const bank=nileDistance(p.getX(i),p.getZ(i))
  tint.setHex(0x146995).lerp(light,smoothstep(bank,-65,-4))
  colors.push(tint.r,tint.g,tint.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mesh=new T.Mesh(geo,material)
 mesh.name='cairo/nile'
 scene.add(mesh)
 return t=>{time.value=t}
}
