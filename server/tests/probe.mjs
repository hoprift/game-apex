import * as runtime from '../online.mjs'
import {WebSocket} from 'ws'
export async function start(options={}){
    const {closed}=options
    const instance=await runtime.listen({grace:3000,...options})
    const {origin}=instance
    const headers={origin,'X-Kern':'45'}
    if(closed){
        const res=await fetch(origin+'/test-login',{method:'POST',headers:{origin,Authorization:'Bearer '+closed}})
        headers.cookie=res.headers.get('set-cookie').split(';')[0]
    }
    async function connect(){
        const res=await fetch(origin+'/party-ticket',{method:'POST',headers})
        if(!res.ok)throw Error('Ticket '+res.status)
        return new WebSocket(origin.replace('http:','ws:')+'/party-ws',await res.text(),{origin,headers})
    }
    return {...instance,closed,connect,
        health:async()=>await (await fetch(origin+'/healthz',{headers})).json()}
}
