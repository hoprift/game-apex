import {listen} from './online.mjs'
import {randomBytes} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const dir=fileURLToPath(new URL('../.local/',import.meta.url))
mkdirSync(dir,{recursive:true})
const key=join(dir,'zugang.txt')
if(!existsSync(key))writeFileSync(key,randomBytes(18).toString('base64url'),{flag:'wx',mode:0o600})
const server=await listen({port:5347,host:'127.0.0.1',closed:readFileSync(key,'utf8').trim(),file:join(dir,'results.sqlite')})
console.log('Testzugang in '+key)
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(16*60000))
