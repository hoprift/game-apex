import {readdirSync,statSync,existsSync,createReadStream} from 'node:fs'
import {join,extname} from 'node:path'
import {pipeline} from 'node:stream'

const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
 '.flac':'audio/flac','.wav':'audio/wav','.ogg':'audio/ogg','.bin':'application/octet-stream','.wasm':'application/wasm','.json':'application/json',
 '.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2',
 '.webm':'video/webm','.webp':'image/webp','.glb':'model/gltf-binary'}

function choose(variants,header){
 const weights=new Map()
 for(const token of (header||'').toLowerCase().split(',')){
  const [name,quality]=token.trim().split(/\s*;\s*q\s*=\s*/)
  if(name)weights.set(name,quality===undefined?1:Number(quality))
 }
 let best=0,result
 for(const variant of variants){
  const {encoding}=variant
  const fallback=encoding==='identity'?(weights.get('*')===0?0:1):(weights.get('*')??0)
  const weight=weights.get(encoding)??fallback
  if(weight>best&&weight<=1){best=weight;result=variant}
 }
 return result
}

export function gameFiles(web,closed){
 const files=new Map()
 for(const name of existsSync(web)?readdirSync(web,{recursive:true}):[]){
  const type=mime[extname(name)],path=join(web,name)
  if(!type||!statSync(path).isFile())continue
  const variants=[]
  for(const [suffix,encoding] of [['.br','br'],['.gz','gzip'],['','identity']]){
   const file=path+suffix
   const info=statSync(file,{throwIfNoEntry:false})
   if(info?.isFile())variants.push({file,encoding,size:info.size})
  }
  files.set('/'+name.replaceAll('\\','/'),{type,variants})
 }
 return function sendFile(req,res){
  const key=req.url.split('?')[0]
  const entry=files.get(key==='/'?'/index.html':key)
  if(!entry&&key==='/')return res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'})
   .end('Spiel fehlt. Bitte npm run build ausführen und Server neu starten.')
  if(!entry)return res.writeHead(404).end()
  res.setHeader('Vary','Accept-Encoding')
  const variant=choose(entry.variants,req.headers['accept-encoding'])
  if(!variant)return res.writeHead(406).end()
  if(variant.encoding!=='identity')res.setHeader('Content-Encoding',variant.encoding)
  res.setHeader('Content-Type',entry.type)
  res.setHeader('Content-Length',variant.size)
  // Login-protected resources always pass the session check, including on repeat visits.
  if(!closed&&/^\/assets\/.+-[\w-]{8,}\.\w+$/.test(key))
   res.setHeader('Cache-Control','private, max-age=31536000, immutable')
  if(req.method==='HEAD')return res.end()
  pipeline(createReadStream(variant.file),res,()=>{})
 }
}
