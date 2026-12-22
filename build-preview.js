import {previewScript} from './inline-forma.js'
import {build} from 'vite'
import {writeFileSync} from 'node:fs'
const {output}=await build({configFile:false,publicDir:false,build:{write:false,modulePreload:false,rolldownOptions:{input:'strecken.html',output:{codeSplitting:false}}}})
const html=output.find(f=>f.fileName==='strecken.html').source
const js=previewScript(output)
writeFileSync('Strecken-Vorschau.html',html.replace(/<script [^>]*src="[^"]+"[^>]*><\/script>/,()=>js))
