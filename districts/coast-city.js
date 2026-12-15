import coast,{reserve as oldTown} from './coast2.js'
import coastBuildings from './coast-buildings.js'
import coastNature from './coast-nature.js'
import coastTransit from './coast-transit.js'
import festival from './coast-party.js'

export const reserve=(x,z)=>oldTown(x,z)||
 (x>350&&x<570&&z> -180&&z< -145)||(x>345&&x<430&&z>340&&z<378)

export default function city(context){
 const fountains=coast(context)
 coastBuildings(context)
 const nature=coastNature(context)
 const transit=coastTransit(context)
 const party=festival(context)
 return (time,d)=>{
  fountains(time,d)
  nature(time,d)
  transit(time)
  party(time,d)
 }
}
