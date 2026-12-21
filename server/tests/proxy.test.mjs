import assert from 'node:assert/strict'
import {request} from 'node:http'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {listen} from '../online.mjs'

// A Vite proxy forwards Host and Origin intact on both HTTP and WS.
function ticket(server,host,origin='http://'+host){
    return new Promise((resolve,reject)=>{
        request(server.origin+'/party-ticket',{
            method:'POST',headers:{host,origin,'X-Kern':'45'}
        },res=>{
            let value=''
            res.on('data',chunk=>value+=chunk)
            res.on('end',()=>resolve({status:res.statusCode,value}))
        }).on('error',reject).end()
    })
}
const dev=await listen()
try{
    for(const host of ['localhost:5173','127.0.0.1:4173','127.0.0.1:5192']){
        const {status,value}=await ticket(dev,host)
        assert.equal(status,200)
        const ws=new WebSocket(dev.origin.replace('http:','ws:')+'/party-ws',value,{
            origin:'http://'+host,headers:{host}
        })
        await once(ws,'open')
        ws.close()
    }
    assert.equal((await ticket(dev,'localhost:5173','http://example.invalid')).status,403)
    assert.equal((await ticket(dev,'localhost:5555')).status,403)
    assert.equal((await ticket(dev,'example.invalid:5173')).status,403)
}finally{await dev.close()}
const guarded=await listen({password:'testing'})
try{
    assert.equal((await ticket(guarded,'localhost:5173')).status,403)
}finally{await guarded.close()}
