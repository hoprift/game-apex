import {playbackClock} from '@kern/runtime'
// Both clients count milliseconds from the ping-adjusted green light.
// Old servers omit the timestamp. Bound clock skew and never trust a peer
// to schedule poses far into the future or affect authoritative race time.
export function queuePose(car,pose,at,received){
 const samples=car.samples??=[]
 const stamp=Number.isFinite(at)&&Math.abs(received-at)<500?Math.min(at,received):received
 const clock=car.playback??=playbackClock(50)
 if(samples.length&&stamp<=samples.at(-1).stamp)return
 if(samples.length&&stamp-samples.at(-1).stamp>300)samples.length=0
 if(!samples.length)clock.reset()
 clock.observe(stamp,received)
 const item=samples.length===6?samples.shift():{}
 item.pose=pose
 item.stamp=stamp
 samples.push(item)
}

export function moveRemote(car,now,dt,goal,time){
 const samples=car.samples
 if(!samples?.length||car.gone)return
 // Adaptive playback absorbs bursts. Beyond the latest
 // sample predict longitudinal travel only, stopping after a short outage.
 const playback=car.playback?.sample(now)??now-50
 while(samples.length>1&&samples[1].stamp<=playback)samples.shift()
 const [a,b]=samples
 const fraction=b?Math.max(0,(playback-a.stamp)/(b.stamp-a.stamp)):0
 const value=car.interpolated??=new Float64Array(10)
 for(let i=0;i<10;i++)value[i]=b?a.pose[i]+(b.pose[i]-a.pose[i])*fraction:a.pose[i]
 const age=b?0:Math.min(.13,Math.max(0,playback-a.stamp)/1000)
 // Keep a full network frame for interpolation. Ease out the additional
 // smoothing lag only on steady playback, never during a prolonged outage.
 const stable=Math.max(0,Math.min(1,1-(now-playback-50)/20))
 const k=1-Math.exp(-dt*(38+18*stable*Math.max(0,1-age/.05)))
 car.speed=value[2]
 car.d+=(Math.min(goal,value[0]+car.speed*age)-car.d)*k
 car.x+=(value[1]-car.x)*k
 car.yaw+=(value[3]-car.yaw)*k
 car.lift+=(value[4]-car.lift)*k
 car.tilt=value[5]
 car.steer=value[6]
 car.bodyRoll=value[7]
 car.air=car.lift>.1
 car.airRoll=value[8]
 car.boost=value[9]>=.5
 car.time=time
}
