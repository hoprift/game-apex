// Bind the game rules to Rust-owned sockets, timers and simulation threads.
export const randomBytes=n=>({toString:()=>randomHex(n)})
export const randomInt=()=>parseInt(randomHex(4),16)
class Events{
    handlers=new Map()
    on(name,fn){this.handlers.set(name,fn);return this}
    emit(name,...args){this.handlers.get(name)?.(...args)}
}
const workers=new Map()
let next=0
export class Worker extends Events{
    constructor(options){
        super()
        this.id=++next
        workers.set(this.id,this)
        launch(this.id,JSON.stringify(options.workerData))
    }
    postMessage(m){if(m.type!=='ack')command(this.id,JSON.stringify(m))}
    terminate(){workers.delete(this.id);stopWorker(this.id)}
}
export class WebSocket extends Events{
    static OPEN=1
    readyState=1
    get bufferedAmount(){return queuedBytes(this.id)}
    credit=60
    stamp=clock()
    permit(cost){
        const now=clock()
        this.credit=Math.min(60,this.credit+(now-this.stamp)/1000)-cost
        this.stamp=now
        return this.credit>=0
    }
    constructor(id){super();this.id=id}
    send(data){transmit(this.id,0,data)}
    ping(data){transmit(this.id,1,data)}
    close(code){this.readyState=2;transmit(this.id,code,'')}
    terminate(){this.close(1001)}
}
let server
export class WebSocketServer extends Events{
    clients=new Set()
    constructor(){super();server=this}
}
const peers=new Map()
export function dispatch(type,id,data){
    if(type==='worker'){
        const w=workers.get(id)
        if(w)w.emit(data?'message':'exit',data?JSON.parse(data):null)
        return
    }
    if(type==='open'){
        const ws=new WebSocket(id)
        peers.set(id,ws)
        server.clients.add(ws)
        server.emit('connection',ws,null,data||undefined)
        return
    }
    const ws=peers.get(id)
    if(!ws)return
    if(type==='close'){
        ws.readyState=3
        peers.delete(id)
        server.clients.delete(ws)
        ws.emit(type,Number(data))
    }else ws.emit(type,data,false)
}
