import {build} from 'vite'
import {writeFileSync} from 'node:fs'
const {output}=await build({configFile:false,publicDir:false,build:{write:false,modulePreload:false,rolldownOptions:{input:'strecken.html'}}})
const html=output.find(f=>f.fileName==='strecken.html').source
const js=output.find(f=>f.isEntry).code.replaceAll('</script>','<\\/script>')
writeFileSync('Strecken-Vorschau.html',html.replace(/<script [^>]*src="[^"]+"[^>]*><\/script>/,()=>'<script type="module">'+js+'</script>'))
