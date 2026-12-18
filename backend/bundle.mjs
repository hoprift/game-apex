import {rolldown} from 'rolldown'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
for(const name of ['lobby','simulation']){
    const build=await rolldown({
        input:name+'.mjs',
        platform:'neutral',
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

