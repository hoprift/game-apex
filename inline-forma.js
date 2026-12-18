import {readFileSync} from 'node:fs'

// Store the emitted JSON outside the executable module. The browser keeps it
// as inert text until prepareForma resolves the corresponding fragment.
export function inlineModule(script,read=path=>readFileSync('dist/'+path)){
 const blocks=new Map()
 const code=script.replace(/(["'`])\/(assets\/([\w.-]+\.(?:json|bin)))\1/g,(_,quote,path,file)=>{
  const id='forma-'+file
  if(!blocks.has(id)){
   if(file.endsWith(".bin")){
    blocks.set(id,'<script type="application/octet-stream" id="'+id+'">'+Buffer.from(read(path)).toString("base64")+'</script>')
    return quote+"#"+id+quote
   }
   const json=Buffer.from(read(path)).toString('utf8').replaceAll('<','\\u003c')
   blocks.set(id,'<script type="application/json" id="'+id+'">'+json+'</script>')
  }
  return quote+'#'+id+quote
 })
 return [...blocks.values()].join('')+'<script type="module">'+code.replaceAll('</script>','<\\/script>')+'</script>'
}

export function previewScript(output){
 const read=path=>output.find(file=>file.fileName===path).source
 // Track previews initialise the driving engine even when the camera is paused.
 const js=output.find(file=>file.isEntry).code.replace(/\/(assets\/[\w.-]+\.wasm)/g,
  (_,path)=>'data:application/wasm;base64,'+Buffer.from(read(path)).toString('base64'))
 return inlineModule(js,read)
}
