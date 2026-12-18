import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {request} from 'node:http'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'

export async function nativeParty(server,options){
    const key=randomBytes(32).toString('hex')
    const exe=process.env.APEX_BINARY||fileURLToPath(new URL('../backend/target/debug/apex-party'+
        (process.platform==='win32'?'.exe':''),import.meta.url))
    const child=spawn(exe,[],{windowsHide:true,stdio:['pipe','pipe','inherit'],
        env:{...process.env,APEX_GATEWAY:key,APEX_PRIVATE:options.privateRooms?'1':'0',APEX_GRACE:String(options.grace)}})
    let stats={clients:0,rooms:0,active:0,disconnects:0,skipped:0,ping:null,hz:null}
    let stopping=false
    const peers=new Set()
    child.stdin.on('error',()=>{})
    const port=await new Promise((resolve,reject)=>{
        child.once('error',reject)
        child.once('exit',code=>{
            if(!stopping)options.failed()
            reject(Error('apex-party exited: '+code))
        })
        createInterface({input:child.stdout}).on('line',line=>{
            if(line.startsWith('ready '))resolve(Number(line.slice(6)))
            if(line.startsWith('stats '))stats=JSON.parse(line.slice(6))
            if(line==='event invalid')options.invalid()
            if(line==='event resume')options.event('resume')
            if(line.startsWith('event {')){
                try{options.save(JSON.parse(line.slice(6)))}catch{options.failed()}
            }
        })
    })
    function upgrade(req,socket,head){
        if(req.url!=='/party-ws'||peers.size>=128||!options.admit(req)||
            !options.permit(options.client(req),2))return socket.destroy()
        const headers={connection:'Upgrade',upgrade:'websocket','x-gateway':key}
        for(const name of ['sec-websocket-key','sec-websocket-protocol','sec-websocket-version']){
            if(!req.headers[name])return socket.destroy()
            headers[name]=req.headers[name]
        }
        const player=options.account(req)
        if(player)headers['x-player']=player
        const proxy=request({host:'127.0.0.1',port,path:'/party-ws',headers,agent:false})
        peers.add(socket)
        socket.on('error',()=>socket.destroy()).once('close',()=>{peers.delete(socket);proxy.destroy()})
        proxy.on('error',()=>socket.destroy()).on('response',res=>{res.resume();socket.destroy()})
        proxy.on('upgrade',(res,peer,rest)=>{
            if(socket.destroyed)return peer.destroy()
            socket.once('close',()=>peer.destroy())
            peer.on('error',()=>socket.destroy()).once('close',()=>socket.destroy())
            socket.write('HTTP/1.1 101 Switching Protocols\r\n'+
                Object.entries(res.headers).map(([k,v])=>k+': '+v).join('\r\n')+'\r\n\r\n')
            if(head.length)peer.write(head)
            if(rest.length)socket.write(rest)
            socket.pipe(peer).pipe(socket)
        })
        proxy.end()
    }
    server.on('upgrade',upgrade)
    function dispose(){
        stopping=true
        server.off('upgrade',upgrade)
        for(const socket of peers)socket.destroy()
        child.stdin.end()
    }
    dispose.stats=()=>stats
    dispose.drain=()=>child.stdin.write('drain\n')
    return dispose
}
