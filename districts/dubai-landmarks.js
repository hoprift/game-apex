import {point} from '../route.js'

// Keep the drive-through opening clear. Only the two piers need a plot.
export function reserveLandmarks(x,z){
 return (Math.abs(z-94)<20 && Math.abs(Math.abs(x-1)-34)<16) ||
   Math.hypot(x-195,z-318)<61
}

export default function dubaiLandmarks({place}){
 // The two deep foundations straddle the banked finish approach.
 const {p,angle}=point(2805)
 place('Dubai Frame',p.x,p.y-8,p.z,angle)
 // Face the museum's oval opening toward the approach from the airport.
 place('Dubai Museum of the Future',195,-9,318,.89)
}
