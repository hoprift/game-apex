import {rolldown} from 'rolldown'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
for(const name of ['lobby','simulation']){
    const build=await rolldown({
        input:name+'.mjs',
        platform:'neutral',
        // Native simulation imports only Kern's pure race helpers. Skip unrelated
        // browser initializers (WASM, text codecs) in the embedded QuickJS VM.
        treeshake:{moduleSideEffects:id=>!id.replaceAll('\\','/').includes('/node_modules/@kern/runtime/')},
        plugins:[{
            name:'kern-native',
            resolveId(id){
                if(id.endsWith('/kern.js'))return resolve('native.mjs')
            }
        }]
    })
    await build.write({file:'target/'+name+'.js',format:'iife'})
    if(process.argv.includes('--dependencies'))for(const path of await build.watchFiles)console.log(path)
    await build.close()
}

