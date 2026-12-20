import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'
import {formaPaths} from './paths.js'
import {createServer} from 'vite'
import {courses, models} from './catalog.js'
import {sync} from './sync.js'
import {formaSync} from './dev.js'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const write = (file, value) => writeFileSync(file, JSON.stringify(value))
const studioPaths = formaPaths(fileURLToPath(new URL('../', import.meta.url)), '')
function mockStudio(dir) {
  mkdirSync(join(dir, 'src/core'), {recursive: true})
  mkdirSync(join(dir, 'library'), {recursive: true})
  for (const file of ['package.json', 'quality.ts', 'catalog.ts', 'src/core/meta.ts'])
    writeFileSync(join(dir, file), '{}')
}

test('detects both studio names, prefers forma and keeps library overrides', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'forma paths-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const root = join(temp, 'racing'), current = join(temp, 'forma'), old = join(temp, 'agent-threejs-os')
  mkdirSync(root)
  mkdirSync(current)
  assert.equal(formaPaths(root, ''), null)
  let calls = 0
  const plugin = formaSync(async () => { calls++ })
  await plugin.configureServer({config: {root, logger: {info() {}}}})
  assert.equal(calls, 0)
  mockStudio(old)
  assert.deepEqual(formaPaths(root, ''), {studio: old, library: join(old, 'library')})
  mockStudio(current)
  assert.deepEqual(formaPaths(root, ''), {studio: current, library: join(current, 'library')})
  assert.deepEqual(formaPaths(root, '../custom'), {studio: current, library: join(temp, 'custom')})
})

const data = read(new URL('./sole.json', import.meta.url))

for (const course of courses) test(course + ' package', () => {
  const data = read(new URL('./' + course + '.json', import.meta.url))
  assert.deepEqual(Object.keys(data), [...models[course]].sort())
  const map=read(new URL('../forma.config.json',import.meta.url)).maps.find(m=>m.id==='props-'+course)
  assert.ok(map)
  const world=read(new URL('../'+map.pack+'/world.json',import.meta.url))
  assert.equal(world.id,map.world.id)
  assert.equal(world.revision,map.world.revision)
  assert.equal(world.props.length,Object.keys(data).length)
  for(const p of world.props){
    const model=data[p.name]
    assert.ok(model,p.name)
    assert.deepEqual(p.ref,{asset:model.id,mode:'pinned',revision:model.revision})
  }
  assert.equal(new Set(Object.values(data).map(a => a.id)).size, Object.keys(data).length)
  for (const {revision, lods} of Object.values(data)) {
    assert.ok(Number.isInteger(revision) && revision > 0)
    assert.equal(lods.length, 3)
    for (const {position, color, index} of lods) {
      assert.ok(position.length && position.length % 3 === 0 && position.every(Number.isFinite))
      assert.equal(Math.min(...position.filter((_, i) => i % 3 === 1)), 0)
      assert.equal(position.length, color.length)
      assert.ok(color.every(x => Number.isFinite(x) && x >= 0 && x <= 1))
      assert.ok(index.length && index.length % 3 === 0)
      assert.ok(index.every(x => Number.isInteger(x) && x >= 0 && x < position.length / 3))
    }
  }
})

test('temporary Vite server syncs approvals, ignores drafts and retains a valid package on errors', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'racing-sole-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const root = join(temp, 'racing')
  mkdirSync(root)
  mockStudio(join(temp, 'forma'))
  const library = join(temp, 'forma', 'library')
  mkdirSync(join(library, 'meta'), {recursive: true})
  const target = join(temp, 'sole.json')
  const name = 'Sole Scooter'
  const {id} = data[name]
  const meta = join(library, 'meta', id + '.json')
  const notes = join(library, 'Racing-test.md')
  const model = read(join(studioPaths.library, id + '.2.json'))
  const revision = n => join(library, id + '.' + n + '.json')
  writeFileSync(notes, '| Sole Scooter | sole-streets.js | ' + id + ' |')
  write(revision(2), model)
  let calls = 0
  const plugin = formaSync(async (_, detected) => {
    assert.equal(detected, library)
    await sync(detected, target)
    calls++
  })
  const previous = process.env.FORMA_LIBRARY
  delete process.env.FORMA_LIBRARY
  t.after(() => {
    if (previous === undefined) delete process.env.FORMA_LIBRARY
    else process.env.FORMA_LIBRARY = previous
  })
  const server = await createServer({
    root, configFile: false, plugins: [plugin], server: {middlewareMode: true},
    optimizeDeps: {noDiscovery: true}, logLevel: 'silent'
  })
  t.after(() => server.close())
  const waitFor = async n => {
    for (let i = 0; i < 150 && calls < n; i++) await delay(100)
    assert.equal(calls, n)
  }
  assert.equal(read(target)[name].revision, 2)
  const stamp = statSync(target).mtimeMs
  model.revision = 3
  model.asset.colors = ['#abcdef', '#101010', '#445566']
  write(revision(3), model)
  write(meta, {id, status: 'Draft'})
  await waitFor(2)
  assert.equal(statSync(target).mtimeMs, stamp)
  const old = read(target)[name]
  write(meta, {id, status: 'Approved', approvedRevision: 3})
  await waitFor(3)
  const updated = read(target)[name]
  assert.equal(updated.revision, 3)
  assert.notDeepEqual(updated.lods[0].color, old.lods[0].color)
  await server.close()
  const good = readFileSync(target, 'utf8')
  assert.equal(await sync(library, target), false)
  writeFileSync(revision(3), '{')
  await assert.rejects(sync(library, target), SyntaxError)
  await assert.rejects(sync(library, target, 'sole', true), SyntaxError)
  write(meta, {id, status: 'Draft'})
  await assert.rejects(sync(library, target), /Missing mapping or approval/)
  assert.equal(readFileSync(target, 'utf8'), good)
})

for (const course of courses) test(course + ' fresh export reproduces the checked-in package byte for byte', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'racing-export-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const target = join(temp, 'sole.json')
  await sync(studioPaths.library, target, course)
  assert.ok(readFileSync(target).equals(readFileSync(new URL('./' + course + '.json', import.meta.url))))
})

test('animated sections retain their recipe coordinates and three levels',()=>{
 const port=read(new URL('./port.json',import.meta.url)),mesa=read(new URL('./mesa.json',import.meta.url))
 const truck=port['Dock Cargo Forklift'],beam=port['Dock Overhead Crane Beam'],horse=mesa['Mesa Chestnut Horse']
 assert.ok(Math.abs(truck.joints.fork.offset[1]-1.36)<.15)
 assert.ok(Math.abs(beam.offset[1]-5.365)<.15)
 assert.equal(Object.keys(horse.joints).length,5)
 for(const rig of [horse,truck,beam])for(const part of [rig,...Object.values(rig.joints)]){
  assert.equal(part.offset.length,3)
  assert.ok(part.offset.every(Number.isFinite))
  assert.equal(part.lods.length,3)
  for(const lod of part.lods)assert.ok(lod.position.length&&lod.position.every(Number.isFinite))
 }
})

test('a shared prop can change on Sole while Dubai keeps its default revision', async t => {
  const library = mkdtempSync(join(tmpdir(), 'racing-shared-'))
  t.after(() => rmSync(library, {recursive: true, force: true}))
  mkdirSync(join(library, 'meta'))
  const name = 'Sole Produce Cart'
  const {id} = data[name]
  writeFileSync(join(library, 'Racing-test.md'), '| ' + name + ' | sole-streets.js | ' + id + ' |')
  const model = read(join(studioPaths.library, id + '.1.json'))
  for (const revision of [1, 2]) write(join(library, id + '.' + revision + '.json'), {...model, revision})
  write(join(library, 'meta', id + '.json'), {id, approvedRevision: 1, courseApprovals: {sole: 2}})
  for (const course of ['sole', 'dubai']) {
    const target = join(library, course + '.json')
    await sync(library, target, course)
    assert.equal(read(target)[name].revision, course === 'sole' ? 2 : 1)
  }
})
