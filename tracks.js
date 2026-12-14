import {writeFileSync} from 'node:fs'
import {courses,selectCourse,length} from './route.js'
const tracks=Object.fromEntries(courses.map(c=>{
 selectCourse(c)
 return [c.id,length]
}))
writeFileSync('backend/tracks.json',JSON.stringify(tracks,null,2))
