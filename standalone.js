import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('dist/'+file,'utf8')
// Web builds fetch previews and emotes on demand. Keep file:// play offline.
function offlineScript(path){
 return read(path).replace(/\/(assets\/[\w.-]+\.(jpg|flac))/g,(_,asset,extension)=>{
  const mime=extension==='jpg'?'image/jpeg':'audio/flac'
  return 'data:'+mime+';base64,'+readFileSync('dist/'+asset).toString('base64')
 })
}
const html=read('index.html')
 .replace(/src="\/(apex-rush-[\w-]+\.jpg)"/g,(_,file)=>'src="data:image/jpeg;base64,'+readFileSync('dist/'+file).toString('base64')+'"')
 .replace(/<link rel="stylesheet"[^>]+href="\/([^"]+)"[^>]*>/,(_,path)=>{
   const css=read(path).replace(/url\(\/?(assets\/[^)]+)\)/g,(_,font)=>{
    const data=readFileSync('dist/'+font).toString('base64')
    return 'url(data:font/'+font.split('.').pop()+';base64,'+data+')'
   })
   return '<style>'+css+'</style>'
 })
 .replace(/<script type="module"[^>]+src="\/([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+offlineScript(path).replaceAll('</script>','<\\/script>')+'</script>')
// Absolute credit links can also contain /assets/ in their path.
if(/["'(`]\/assets\//.test(html)) throw Error('External asset')
writeFileSync('Apex-Rush.html',html)

// Keep the preview self-contained without splitting the game's JS bundle.
const {build}=await import('vite')
const {output}=await build({configFile:false,build:{
 write:false,modulePreload:false,rolldownOptions:{input:'monte-sole.html'}
}})
const preview=output.find(file=>file.fileName==='monte-sole.html').source
const script=output.find(file=>file.isEntry).code
writeFileSync('Monte-Sole-Vorschau.html',preview.replace(/<script [^>]*src="[^"]+"[^>]*><\/script>/,
 ()=>'<script type="module">'+script.replaceAll('</script>','<\\/script>')+'</script>'))
await import('./build-preview.js')
