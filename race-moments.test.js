import test from 'node:test'
import assert from 'node:assert/strict'
import {offlineField} from './stunts.js'
import {newDriver,loadCourse,driveCar} from './driving.js'
import {courses,length} from './route.js'
import {obstacles} from './obstacles.js'
import {createRace} from './server/race.mjs'

const keys=c=>c.moments?.map(m=>m.key)??[]
const start=()=>Object.assign(newDriver(),{time:5,distance:120,v:50})
loadCourse(courses.find(c=>c.id==='rio'))

test('a close obstacle gives one near miss, a collision spoils only its own lap',()=>{
    for(const clearance of [.4,-.4]){
        const c=start(),o=obstacles[0]
        c.distance=o.d-2.1
        c.x=o.x-Math.sign(o.x)*(o.w+1+clearance)
        for(let i=0;i<5;i++){
            driveCar(c,new Set(),1/120)
            offlineField(c,[],length*2)
        }
        assert.deepEqual(keys(c),clearance>0?['nearMiss']:[])
        c.hit=0;c.contact=false
        for(let lap=1;lap<=2;lap++){
            c.time+=60;c.lapTimes.push(60)
            offlineField(c,[],length*2)
            assert.deepEqual(keys(c),lap===1&&clearance<0?[]:['cleanLap'])
        }
    }
})

test('only the drafted rival gives slingshot, double pass retains Kern points',()=>{
    const c=start()
    const field=[{id:1,d:132,x:0,speed:30},{id:2,d:121,x:4,speed:30}]
    c.draft=true
    offlineField(c,field,length)
    c.draft=false
    field.reverse()
    for(const d of [122,131,133]){
        c.distance=d;c.time+=.35;c.x=-3
        offlineField(c,field,length)
        if(d===122)assert.deepEqual(keys(c),[])
    }
    assert.deepEqual(keys(c),['slingshot','doublePass'])
    assert.equal(c.moments[1].points,c.stunt.earned)
    assert.equal(c.moments[0].id,1)
    c.time+=2
    offlineField(c,field,length)
    assert.deepEqual(keys(c),[])
})

test('starting in last place and rivals leaving do not count as a comeback',()=>{
    for(const disconnect of [false,true]){
        const c=start()
        const field=[{id:1,d:121,x:3,speed:30},{id:2,d:122,x:4,speed:30}]
        if(disconnect){
            c.distance=123
            offlineField(c,field,length)
            c.distance=120
        }
        offlineField(c,field,length)
        if(disconnect)for(const b of field)b.gone=true
        c.distance=122.5;c.time+=.1
        offlineField(c,field,length)
        assert.deepEqual(keys(c),disconnect?[]:['doublePass'])
    }
})

test('comeback requires losing two positions and making two passes',()=>{
    const race=createRace({players:[1,2,3].map(id=>({id,car:{type:'coupe'}})),track:'rio',laps:1})
    const [c,a,b]=race.cars
    Object.assign(c,{distance:110,v:50,time:5})
    Object.assign(a,{distance:109,v:20})
    Object.assign(b,{distance:108,v:20})
    race.step()
    a.distance=c.distance+.85;b.distance=c.distance+1.6
    for(let i=0;i<14;i++)race.step()
    const frame=race.snapshot().drivers[0].state
    assert.deepEqual(keys(frame),['doublePass','comeback'])
    assert.deepEqual(keys(race.snapshot().drivers[1].state),[])
})
