import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('dist/'+file,'utf8')
const html=read('index.html')
 .replace(/<link rel="stylesheet"[^>]+href="\/([^"]+)"[^>]*>/,(_,path)=>{
   const css=read(path).replace(/url\(\/?(assets\/[^)]+)\)/g,(_,font)=>{
    const data=readFileSync('dist/'+font).toString('base64')
    return 'url(data:font/'+font.split('.').pop()+';base64,'+data+')'
   })
   return '<style>'+css+'</style>'
 })
 .replace(/<script type="module"[^>]+src="\/([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+read(path).replaceAll('</script>','<\\/script>')+'</script>')
if(html.includes('/assets/')) throw Error('External asset')
writeFileSync('Apex-Rush.html',html)
