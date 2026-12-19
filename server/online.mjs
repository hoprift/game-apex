// Compatibility launcher for local Hoprift, browser tooling and integration tests.
// The Rust binary owns every socket, credential check and database operation.
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
export async function listen({host='127.0.0.1',port=0,origin,render=false,closed,password,bridge,
    report,readings,file=':memory:',grace=20000,cert,key}={}){
    const env={...process.env}
    for(const name of Object.keys(env))
        if(/^(KERN_|RENDER|HOPRIFT_BRIDGE|APEX_|OPS_)/.test(name))delete env[name]
    const options={APEX_MANAGED:1,APEX_OPS:readings?1:0,APEX_GRACE:grace,KERN_HOST:host,KERN_PORT:port,
        KERN_DB:file,KERN_ORIGIN:origin,KERN_CLOSED_ACCESS:closed,KERN_ACCESS:password,
        KERN_KEY:key,KERN_CERT:cert,HOPRIFT_BRIDGE:bridge,RENDER:render,PORT:port}
    for(const [name,value] of Object.entries(options))if(value!=null)env[name]=String(value)
    const exe=process.env.APEX_BINARY||root+'backend/target/debug/apex-party'+(process.platform==='win32'?'.exe':'')
    const child=spawn(exe,[],{cwd:root,windowsHide:true,env,stdio:['pipe','pipe','pipe']})
    child.stdin.on('error',()=>{})
    let errors='',closing=false
    child.stderr.on('data',data=>{errors=(errors+data).slice(-4096)})
    const done=new Promise(resolve=>child.once('close',resolve))
    return new Promise((resolve,reject)=>{
        child.once('error',reject)
        done.then(code=>{
            const error=Error(errors||'apex-party exited: '+code)
            if(/AddrInUse|10048/.test(errors))error.code='EADDRINUSE'
            reject(error)
        })
        createInterface({input:child.stdout}).on('line',line=>{
            if(line.startsWith('ops '))readings?.(JSON.parse(line.slice(4)))
            if(line.startsWith('result '))report?.(JSON.parse(line.slice(7)))
            if(line.startsWith('ready '))resolve({origin:line.slice(6),close(ms=0){
                if(!closing){closing=true;child.stdin.end(ms+'\n')}
                return done
            }})
        })
    })
}
