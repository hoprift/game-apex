import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Wheel-local XY is the face. Positive Z points out of the tyre on both sides.
const turn=Math.PI*2
const faces=new Map()
const brightwork=new T.MeshPhongMaterial({vertexColors:true,specular:0xaaaaaa,shininess:38})

function spokes(style){
 const parts=[]
 // Each outline describes one complete spoke, including both arms of a fork.
 function repeat(count,outline){
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
  const blade=new T.ExtrudeGeometry(shape,{
   depth:.012,bevelThickness:.003,bevelSize:.002,bevelSegments:1
  }).translate(0,0,.032)
  // Recess the roots and bring the shoulders forward to catch the light.
  const p=blade.attributes.position
  for(let i=0;i<p.count;i++){
   const r=Math.hypot(p.getX(i),p.getY(i))
   p.setZ(i,p.getZ(i)+.012*Math.sin(Math.PI*(r-.08)/.17))
  }
  blade.computeVertexNormals()
  blade.deleteAttribute('uv')
  for(let i=0;i<count;i++)parts.push(blade.clone().rotateZ(i*turn/count))
 }
 switch(style){
  case 'lm':
   repeat(10,[[.068,-.017],[.108,-.015],[.239,-.047],[.242,-.035],[.135,-.004],[.135,.004],[.242,.035],[.239,.047],[.108,.015],[.068,.017]])
   break
  case 'aero':
   repeat(6,[[.063,-.021],[.19,-.038],[.243,-.018],[.226,.092],[.21,.094],[.159,.038],[.063,.018]])
   break
  case 'mesh':
   repeat(12,[[.07,-.009],[.158,-.009],[.219,-.111],[.224,-.1],[.174,0],[.224,.1],[.219,.111],[.158,.009],[.07,.009]])
   break
  case 'rally':
   repeat(8,[[.069,-.021],[.219,-.021],[.239,-.04],[.239,.04],[.219,.021],[.069,.021]])
   break
  case 'split':
   repeat(5,[[.068,-.02],[.13,-.018],[.231,-.083],[.238,-.061],[.154,0],[.238,.061],[.231,.083],[.13,.018],[.068,.02]])
   break
  case 'cross':
   repeat(4,[[.057,-.039],[.239,-.052],[.239,.052],[.057,.039]])
   break
  case 'turbo':
   repeat(12,[[.069,-.014],[.167,.001],[.225,.097],[.213,.12],[.15,.033],[.069,.014]])
   break
  default:
   repeat(5,[[.062,-.037],[.24,-.021],[.24,.021],[.062,.037]])
 }
 const hub=new T.CylinderGeometry(.078,.088,.024,40).rotateX(Math.PI/2).translate(0,0,.041)
 hub.deleteAttribute('uv')
 parts.push(hub.toNonIndexed())
 return mergeGeometries(parts)
}

function hardware(bolted){
 const parts=[]
 function add(geo,hex){
  const color=new T.Color(hex),colors=[]
  for(let i=0;i<geo.attributes.position.count;i++)colors.push(color.r,color.g,color.b)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.deleteAttribute('uv')
  parts.push(geo)
 }
 // Separate turned surfaces keep a hard highlight along the rolled outer lip.
 function lathe(profile,color){
  add(new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),64).rotateX(Math.PI/2),color)
 }
 lathe([[.29,0],[.289,.069],[.284,.078],[.277,.078],[.274,.072]],0xdbe3ef)
 lathe([[.274,.072],[.27,.05],[.265,.042]],0x818b9d)
 lathe([[.265,.042],[.262,.046],[.239,.046],[.235,.041],[.235,.002]],0xbac6d5)
 function stud(x,y,z,r,h,n,color){
  add(new T.CylinderGeometry(r*.88,r,h,n).rotateX(Math.PI/2).translate(x,y,z),color)
 }
 const ink=0x101324
 stud(0,0,.055,.041,.006,32,0xdbe3ef)
 stud(0,0,.059,.036,.005,32,ink)
 // Gold apex on the black centre cap.
 for(const side of [-1,1])add(new T.BoxGeometry(.007,.036,.002).rotateZ(side*.48).translate(side*.008,0,.062),0xffbd42)
 function bolts(count,r,size,z){
  for(let i=0;i<count;i++){
   const angle=(i+.5)*turn/count,x=r*Math.cos(angle),y=r*Math.sin(angle)
   stud(x,y,z,size,.004,10,ink)
   stud(x,y,z+.004,size*.68,.006,6,0xcbd3df)
  }
 }
 bolts(5,.059,.014,.054)
 if(bolted)bolts(20,.251,.008,.047)
 return mergeGeometries(parts)
}

const trim=new Map()
export function rimFace(material){
 const group=new T.Group()
 const face=new T.Mesh(undefined,material),lip=new T.Mesh(undefined,brightwork)
 group.add(face,lip)
 function select(style){
  const bolted=style==='lm'||style==='mesh'
  if(!faces.has(style))faces.set(style,spokes(style))
  if(!trim.has(bolted))trim.set(bolted,hardware(bolted))
  face.geometry=faces.get(style)
  lip.geometry=trim.get(bolted)
 }
 return {group,select}
}
