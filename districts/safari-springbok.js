import * as T from 'three'
import {formaActor} from '../sole-forma.js'
import {rig,stride} from './safari-animals.js'

const tawny=0xca803b,cream=0xfff0cc,dark=0x47262a,black=0x231e21
let create
export function springbok(){
 const group=new T.Group()
 const buck=formaActor('savanna',group,'Kalahari Springbok',0,0,0,Math.PI)
 if(buck){
  const gallop=stride(buck,.6)
  group.userData.update=t=>{
   gallop(.74*Math.sin(t*10))
   buck.position.y=.47*Math.abs(Math.sin(t*5))
   buck.rotation.x=.15*Math.sin(t*10)
  }
  return group
 }
 if(!create)create=build()
 return create()
}
function build(){
 const {root,oval,eye,limb,joint,finish}=rig()
 const neck=joint(root,0,1.21,-.51),head=joint(neck,0,1.83,-.93)
 const tail=joint(root,0,1.4,.74),legs=[]
 oval(root,tawny,0,1.19,0,.32,.346,.83,0,0,20)
 oval(root,cream,0,1.035,-.03,.303,.24,.71)
 oval(root,cream,0,1.25,.54,.316,.291,.343)
 limb(neck,tawny,[0,1.24,-.48],[0,1.83,-.95],.24,.124)
 limb(neck,cream,[0,1.19,-.60],[0,1.77,-1.02],.159,.088)
 oval(head,tawny,0,1.83,-1.015,.168,.184,.21)
 oval(head,cream,0,1.755,-1.186,.127,.121,.22,-.43)
 oval(head,black,0,1.69,-1.36,.091,.061,.071)
 limb(tail,cream,[0,1.4,.72],[0,1.33,1.01],.06,.04)
 oval(tail,black,0,1.3,1,.05,.083,.05)
 for(const s of [-1,1]){
  oval(root,dark,s*.26,1.132,0,.067,.067,.623)
  oval(root,cream,s*.21,1.295,.54,.078,.217,.28)
  oval(head,cream,s*.115,1.868,-1.1,.059,.081,.138,-.46)
  eye(head,s*.16,1.835,-1.087,.041)
  limb(head,dark,[s*.164,1.828,-1.09],[s*.077,1.675,-1.326],.022,.017)
  oval(head,tawny,s*.193,1.943,-.935,.07,.186,.053,.59,-s*.85)
  oval(head,0xe6a57d,s*.198,1.946,-.967,.043,.144,.036,.59,-s*.85)
  const points=[[.075,1.95,-.992],[.135,2.117,-.858],[.159,2.26,-.841],[.132,2.35,-.92],[.094,2.42,-.977]]
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i]
   limb(head,black,[s*p[0],p[1],p[2]],[s*q[0],q[1],q[2]],.06-.011*i,.049-.011*i)
  }
  for(const end of [-1,1]){
   const x=s*.175,z=end*.49,hip=joint(root,x,1.21,z)
   const knee=joint(hip,x,.64,z+.085*end)
   oval(hip,tawny,x,1.06,z,.127,.30,end>0?.181:.127)
   limb(hip,tawny,[x,1.05,z],[x,.63,z+.085*end],.092,.047)
   limb(knee,cream,[x,.66,z+.085*end],[x,.116,z-.063],.048,.029)
   oval(knee,black,x,.082,z-.09,.06,.076,.094)
   legs.push({hip,knee,phase:(end>0?Math.PI:0)+s*.38})
  }
 }
 return finish((b,t)=>{
  const a=10.4*t
  b[root].position.y=.079+.16*Math.sin(a)**2+.36*Math.max(0,Math.sin(t*2.35))**12
  b[neck].rotation.x=.08*Math.sin(a+.4)
  b[head].rotation.x=-.07*Math.sin(a)
  b[tail].rotation.x=.45+.21*Math.sin(a)
  for(const {hip,knee,phase} of legs){
   b[hip].rotation.x=.79*Math.sin(a+phase)
   b[knee].rotation.x=-.78*Math.max(0,Math.cos(a+phase))
  }
 })
}
