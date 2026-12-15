import {writeFileSync} from 'node:fs'
import {courses,selectCourse,length} from './route.js'
import {setObstacles} from './obstacles.js'
import {setPads} from './pads.js'
import {actionRows} from './action-rows.js'
const rows={}
const tracks=Object.fromEntries(courses.map(c=>{
 selectCourse(c)
 setObstacles()
 setPads()
 rows[c.id]=actionRows()
 return [c.id,length]
}))
writeFileSync('backend/tracks.json',JSON.stringify(tracks,null,2))
writeFileSync('backend/action.json',JSON.stringify(rows))
