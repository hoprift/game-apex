import {readFileSync} from 'node:fs'

// Store the emitted JSON outside the executable module. The browser keeps it
// as inert text until prepareForma resolves the corresponding fragment.
export function inlineModule(script,read=path=>readFileSync('dist/'+path)){
 const blocks=new Map()
 const code=script.replace(/(["'`])\/(assets\/([\w.-]+\.json))\1/g,(_,quote,path,file)=>{
  const id='forma-'+file
  if(!blocks.has(id)){
   const json=Buffer.from(read(path)).toString('utf8').replaceAll('<','\\u003c')
   blocks.set(id,'<script type="application/json" id="'+id+'">'+json+'</script>')
  }
  return quote+'#'+id+quote
 })
 return [...blocks.values()].join('')+'<script type="module">'+code.replaceAll('</script>','<\\/script>')+'</script>'
}

export function previewScript(output){
 const js=output.find(file=>file.isEntry).code
 return inlineModule(js,path=>output.find(file=>file.fileName===path).source)
}
