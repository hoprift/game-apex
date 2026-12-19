// Mirror only the four native interfaces used by simulation.rs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const root='node_modules/@kern/runtime/'
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const {version,abi,files}=JSON.parse(readFileSync(root+'manifest.json'))
assert.equal(abi,1)
assert.equal(JSON.parse(readFileSync('package.json')).dependencies['@kern/runtime'],'file:vendor/kern-runtime-'+version+'.tgz')
assert.equal(digest(readFileSync(root+'engine_wasm_bg.wasm')),files['engine_wasm_bg.wasm'])
const names=['road','race','traffic','offline/action','offline/course','offline/mod','offline/opponents','offline/party','offline/score','offline/tests']
for(const name of names){
  const source='native/'+name+'.rs'
  const body=readFileSync(root+source)
  assert.equal(digest(body),files[source],source)
  const target='backend/vendor/engine-core/src/'+(name==='road'?'vehicle':name)+'.rs'
  if(process.argv.includes('--sync'))writeFileSync(target,body)
  assert.equal(digest(readFileSync(target,'utf8').replaceAll('\r\n','\n')),files[source],target)
}
console.log('Kern '+version+' · WASM und native Rennmodule geprüft')
