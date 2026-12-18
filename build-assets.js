import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {brotliCompressSync,constants,gzipSync} from 'node:zlib'

// Fetch the engine, cars and lobby together before JS initialization.
export function racingAssets(){
 return {
  name:'racing-assets',
  apply:'build',
  transformIndexHtml(_,ctx){
   const names=Object.keys(ctx.bundle)
   return [/^assets\/engine_wasm_bg-.*\.wasm$/, /^assets\/fleet-.*\.bin$/, /^assets\/lobby-.*\.bin$/].map(pattern=>{
    const file=names.find(name=>pattern.test(name))
    if(!file)throw Error('Missing start asset '+pattern)
    return {tag:'link',attrs:{rel:'preload',as:'fetch',href:'/'+file,crossorigin:'anonymous'},injectTo:'head-prepend'}
   })
  },
  writeBundle({dir},bundle){
   // Compress once at build time. Keep originals for previews, offline HTML and identity clients.
   for(const name of Object.keys(bundle)){
    if(!/^assets\/.*\.(js|css|wasm|json|bin)$/.test(name))continue
    const path=join(dir,name)
    const raw=readFileSync(path)
    if(raw.length<1024)continue
    const br=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:5}})
    const gz=gzipSync(raw)
    if(br.length<raw.length)writeFileSync(path+'.br',br)
    if(gz.length<raw.length)writeFileSync(path+'.gz',gz)
   }
  }
 }
}
