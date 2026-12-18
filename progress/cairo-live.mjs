import {createServer} from 'node:http'
import {readFileSync,readdirSync,statSync} from 'node:fs'
const root='progress/cairo/'
function snapshot(){
 return JSON.stringify(readdirSync(root).filter(n=>/^[\w-]+\.(log|jpg|png|webm)$/.test(n)).map(name=>({
 name,time:statSync(root+name).mtimeMs,body:name.endsWith('.log')?readFileSync(root+name,'utf8').trim():undefined
 })).sort((a,b)=>b.time-a.time))
}
createServer((req,res)=>{
 const file=req.url.slice(1).split('?')[0]
 if(file==='events'){
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'})
 let prev
 function update(){try{const data=snapshot();if(data!==prev)res.write('data: '+data+'\n\n');prev=data}catch{}}
 update()
 const timer=setInterval(update,700)
 req.on('close',()=>clearInterval(timer))
 }else{
 try{
 if(!file)res.end(readFileSync('Cairo-Live.html'))
 else if(/^[\w-]+\.(jpg|png|webm)$/.test(file)){res.setHeader('Content-Type',file.endsWith('webm')?'video/webm':file.endsWith('png')?'image/png':'image/jpeg');res.end(readFileSync(root+file))}
 else throw Error()
 }catch{res.writeHead(404).end()}
 }
}).listen(5279,'127.0.0.1')

