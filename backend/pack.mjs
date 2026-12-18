// Render's Docker build cannot see the parent of its configured root directory.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,renameSync,lstatSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(name=>
 /^(?:index\.html|vite\.config\.js|[\w-]+\.(?:js|css|json)|server\/[\w-]+\.(?:mjs|html)|districts\/[\w-]+\.js|forma-sync\/[\w-]+\.(?:js|json)|vendor\/kern-runtime-[\d.]+\.tgz|(?:public|samples|thumbnails)\/[\w./-]+\.(?:jpg|svg|wav|ogg|flac))$/.test(name))
// An update must pack the selected SDK before the new archive is staged in Git.
const sdk=JSON.parse(readFileSync('package.json')).dependencies['@kern/runtime'].slice(5)
if(!/^vendor\/kern-runtime-\d+\.\d+\.\d+\.tgz$/.test(sdk))throw Error('Ungültiger SDK-Pfad')
if(!paths.includes('server/native-party.mjs'))paths.push('server/native-party.mjs')
const selected=paths.filter(name=>!name.startsWith('vendor/')).concat(sdk,'vendor/hoprift-sdk/game.js','vendor/hoprift-sdk/storage.js').sort()
const hash=createHash('sha256')
for(const name of selected){
 if(!lstatSync(name).isFile())throw Error(name)
 let bytes=readFileSync(name)
 if(/\.(?:m?js|html|json|css|svg)$/.test(name))bytes=Buffer.from(bytes.toString().replaceAll('\r\n','\n'))
 hash.update(name+'\0'+bytes.length+'\0').update(bytes)
}
const source=hash.digest('hex')
const archive='backend/racing.tar.gz',stamp='backend/build.json'
const digest=()=>createHash('sha256').update(readFileSync(archive)).digest('hex')
const old=existsSync(stamp)?JSON.parse(readFileSync(stamp)):{}
if(source===old.source&&existsSync(archive)&&old.archive===digest()){
 console.log('Render-Paket aktuell')
}else{
 if(process.argv.includes('--check'))throw Error('Render-Paket veraltet. npm run render:pack ausführen.')
 execFileSync('tar',['-czf',archive+'.tmp','-T','-'],{input:selected.join('\n')+'\n'})
 renameSync(archive+'.tmp',archive)
 writeFileSync(stamp,JSON.stringify({source,archive:digest()},null,2)+'\n')
 console.log(selected.length+' Dateien für Render gepackt')
}
