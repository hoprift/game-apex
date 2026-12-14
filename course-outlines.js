// Run alongside tracks.js when the route geometry changes.
import {writeFileSync} from 'node:fs'
import {courses,selectCourse,length,point} from './route.js'

const outlines={}
for(const course of courses){
 selectCourse(course)
 const samples=Array.from({length:160},(_,i)=>point(length*i/160).p)
 const xs=samples.map(p=>p.x),zs=samples.map(p=>p.z)
 const left=Math.min(...xs),top=Math.min(...zs)
 const w=Math.max(...xs)-left,h=Math.max(...zs)-top
 const scale=Math.min(92/w,54/h)
 const coords=samples.map(({x,z})=>[Math.round(50+(x-left-w/2)*scale),Math.round(31+(z-top-h/2)*scale)])
 outlines[course.id]={length:Math.round(length),path:'M'+coords.join(' ')+'Z'}
}
writeFileSync('outlines.json',JSON.stringify(outlines,null,1)+'\n')
