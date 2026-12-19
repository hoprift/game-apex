import * as formaMotion from '../forma-motion/safari-terrain.js'
import * as T from 'three'
import {waterLevel,waterDistance} from '../safari-terrain.js'

// Main sandstone shelf, Lion's Head and the broken ridges of the pass.
// Profiles are dimensionless contour rings. Warped strata share their
// fissures vertically so broken cliff faces continue across the ledges.
const masses=[
 [334,-96,221,119,189,1],[144,-110,78,94,133,.18],[517,-112,96,109,153,.37],
 [590,628,310,132,205,1],[322,542,105,110,147,.23],[786,615,103,87,165,.36],
 [697,405,85,113,109,.42],[1126,323,84,143,92,.53],
 [1047,-306,100,196,135,.54],[872,-552,200,94,115,.39],
 [82,-578,208,99,124,.74],[-222,365,136,172,102,.37]
]
export function massifAt(x,z,margin=0){
 return masses.some(([u,v,rx,rz])=>Math.pow(Math.abs(x-u)/(rx+margin),4)+Math.pow(Math.abs(z-v)/(rz+margin),4)<1.07)
}
const rock=0x9b624b,ochre=0xc98e60,clay=0x814537,light=0xe0aa73,grass=0x85923a
const profile=[
 [-.07,1.05,rock],[.24,.99,0x897635],[.38,.93,0x968239],[.54,.81,rock],
 [.57,.8,clay],[.59,.77,ochre],[.62,.76,rock],[.64,.72,light],
 [.68,.73,rock],[.71,.7,clay],[.72,.69,ochre],[.78,.68,0x915440],
 [.8,.68,light],[.81,.66,ochre],[.825,.66,clay],[.89,.65,0xa7644a],
 [.91,.63,light],[.96,.625,rock],[.975,.63,ochre],[.998,.605,light],
 [1,.59,grass],[1.005,.34,0x989143],[1.002,.01,grass]
]
function massif([x,z,rx,rz,h,flat],seed,clear){
 const count=flat===1?116:72,positions=[],colors=[],faces=[]
 const cos=Math.cos,sin=Math.sin
 const power=t=>Math.sign(t)*Math.pow(Math.abs(t),.9-.48*flat)
 const samples=[]
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2,f=a+seed
  const notch=sin(f*13)*.035+cos(a*24)*.028+sin(f*7)*.055
  const dx=rx*power(cos(a)),dz=rz*power(sin(a))
  // Only the outcrops along the outer curves reach a driveable corridor.
  let limit=1.2
  if([3,4,6,7,8].includes(seed)){
   for(let r=.16;r<=1.21;r+=.16)if(!clear(x+r*dx,z+r*dz,14)){limit=r-.16;break}
   while(limit>0&&!clear(x+dx*limit,z+dz*limit,10))limit-=.05
  }
  samples.push({dx,dz,limit,notch,wave:sin(f*6)*.016+cos(f*17)*.008})
 }
 const tint=new T.Color()
 for(const [j,[level,radius,color]] of profile.entries()){
  for(const [i,{dx,dz,limit,notch,wave}] of samples.entries()){
   const scale=1-(1-flat)*Math.max(0,level-.12)*.97
   const r=(radius+notch*Math.min(1,radius*6))*scale*Math.min(1,limit/1.17)
   const u=dx*r,v=dz*r
   const bend=.018*sin(u*.065+v*.035+seed)
   const y=h*(level+wave*r+bend*(level>.98?.26:1))
   positions.push(x+u,y,z+v)
   tint.setHex(color).multiplyScalar(.92+notch*1.41+.082*sin(i*31.7+seed))
   colors.push(tint.r,tint.g,tint.b)
   if(!j)continue
   const k=i+j*count,l=(i+1)%count+j*count
   faces.push(k-count,k,l,l,l-count,k-count)
  }
 }
 const last=positions.length/3,first=last-count
 positions.push(x,h,z)
 tint.setHex(grass);colors.push(tint.r,tint.g,tint.b)
 for(let i=0;i<count;i++)faces.push(first+i,last,first+(i+1)%count)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
 mesh.name='savanna/massif/'+seed
 return mesh
}

export function tableMountain(){
 const model=new T.Group()
 for(let i=0;i<3;i++)model.add(massif(masses[i],i,()=>true))
 return model
}

function reservoirs(scene,clock){
 const material=new T.MeshBasicMaterial({vertexColors:true})
 material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=clock
  shader.vertexShader='varying vec2 shore;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n shore=position.xz;')
  shader.fragmentShader='varying vec2 shore;uniform float breeze;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float swell=sin(shore.x*.43+breeze*.65)+cos(shore.y*.83+breeze*.49);
   float ripples=sin(shore.y*3.2+shore.x*.39+swell*2.7+breeze*1.9)
    +cos(shore.y*1.8-shore.x*.45+breeze*.79);
   diffuseColor.rgb+=vec3(.012,.036,.053)*ripples+vec3(.69,.75,.73)*smoothstep(1.86,2.,ripples);
  `)
 }
 for(const [x,z,width,depth] of [[645,110,401,278],[-148,-77,476,634]]){
  const geo=new T.PlaneGeometry(width,depth,80,100).rotateX(-Math.PI/2).translate(x,waterLevel,z)
  const p=geo.attributes.position,colors=[],tint=new T.Color(),light=new T.Color(0x5adbb8)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getZ(i),bank=waterDistance(u,v)
   tint.setHex(0x14648a).lerp(light,T.MathUtils.smoothstep(bank,-62,-6))
   colors.push(tint.r,tint.g,tint.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geo,material)
  mesh.name=x>0?'savanna/lake':'savanna/river'
  scene.add(mesh)
 }
}
export default function safariTerrain({scene,clear,place=()=>false}){
 const clock={value:0}
 for(const [i,mass] of masses.entries()){
  const [x,z,rx,rz,h]=mass
  // Keep the road-cut terrain where the pass intersects a ridge.
  if(![3,4,6,7,8].includes(i)&&place('Table Mountain Ridge',x,-.07*h,z,0,2*rx/17.66,1.07*h/7.43,2*rz/10.64))continue
  scene.add(massif(mass,i,clear))
 }
 reservoirs(scene,clock)
 return time=>{return formaMotion.animate(time,clock)}
}
