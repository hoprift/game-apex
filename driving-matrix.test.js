import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceBots,driveCar,loadCourse,newDriver,styles} from './driving.js'
import {models} from './fleet.js'
import {createPilot} from './race-controller.js'
import {offlineField} from './stunts.js'
import {courses,length,jumps} from './route.js'

test('opponent order, departures and rejoining do not manufacture overtakes',()=>{
    loadCourse(courses[0])
    const c=Object.assign(newDriver(),{time:3,distance:11,v:40})
    const ahead={i:0,d:12,x:4,speed:30},behind={i:1,d:10,x:4,speed:30}
    assert.equal(offlineField(c,[ahead,behind],700),2)
    assert.equal(offlineField(c,[behind,ahead],700),2)
    assert.equal(behind.reaction,undefined)
    ahead.d=10
    offlineField(c,[ahead],700)
    assert.equal(ahead.reaction,'!')
    ahead.reaction=undefined
    ahead.d=12
    offlineField(c,[behind,ahead],700)
    ahead.d=10
    offlineField(c,[ahead,behind],700)
    assert.equal(ahead.reaction,undefined,'cooldown follows the rival')
    c.time=14
    ahead.d=12
    offlineField(c,[ahead],700)
    ahead.gone=true
    offlineField(c,[ahead],700)
    ahead.gone=false
    ahead.d=10
    offlineField(c,[ahead],700)
    assert.equal(ahead.reaction,undefined)
})

function run(type,hz){
    const c=Object.assign(newDriver(type),{v:37,gear:3,distance:60})
    const rivals=styles.map((style,i)=>({i,style,d:69+7*i,x:i%2?4:-4,speed:31,lift:0,difficulty:'medium'}))
    const pilot=createPilot(err=>{throw err})
    pilot.reset(c,{})
    const right=new Set(['w','d',' ']),left=new Set(['w','a',' ']),straight=new Set(['w'])
    let ticks=0,rank,slip=0
    for(let frame=0;frame<hz*2;frame++){
        pilot.frame(c,1/hz,dt=>{
            pilot.begin(c)
            driveCar(c,ticks<62?right:ticks<124?left:straight,dt)
            slip=Math.max(slip,Math.abs(c.slip))
            advanceBots(rivals,c,c.time,dt,2*length)
            rank=offlineField(c,rivals,2*length)
            ticks++
        },()=>true)
        const distance=c.distance
        pilot.render(c,()=>assert.ok(Number.isFinite(c.distance)))
        assert.equal(c.distance,distance)
    }
    assert.equal(ticks,240)
    assert.ok(rank>=1&&rank<=6&&slip>0)
    for(const b of rivals)assert.ok(b.d>69+7*b.i&&Number.isFinite(b.x+b.speed+b.bodyRoll))
    return {c,rivals,rank}
}
test('every circuit and model produces the same drifting and AI states at 30, 60 and 144 FPS',()=>{
    try{
        for(const track of courses){
            loadCourse(track)
            for(const model of Object.keys(models)){
                const expected=run(model,60)
                for(const hz of [30,144])assert.deepEqual(run(model,hz),expected,track.id+' '+model+' '+hz)
                if(!jumps.length)continue
                const c=Object.assign(newDriver(model),{distance:jumps[0]-20,gear:5,nitro:100})
                c.v=c.spec.nitroTop
                let airborne=false
                const keys=new Set(['w','shift'])
                for(let i=0;i<280;i++){
                    driveCar(c,keys,1/120)
                    airborne||=c.air
                    if(airborne&&!c.air)break
                }
                assert.ok(airborne&&!c.air&&Number.isFinite(c.v+c.travel),track.id+' '+model+' landing')
            }
        }
        console.log(courses.length,'circuits x',Object.keys(models).length,'vehicles')
    }finally{loadCourse(courses[0])}
})
