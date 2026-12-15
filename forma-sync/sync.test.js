import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {createServer} from 'vite'
import {courses, models} from './catalog.js'
import {sync} from './sync.js'
import {formaSync} from './dev.js'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const write = (file, value) => writeFileSync(file, JSON.stringify(value))
const data = read(new URL('./sole.json', import.meta.url))

for (const course of courses) test(course + ' package', () => {
  const data = read(new URL('./' + course + '.json', import.meta.url))
  assert.deepEqual(Object.keys(data), [...models[course]].sort())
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
  const library = join(temp, 'library')
  mkdirSync(join(library, 'meta'), {recursive: true})
  const target = join(temp, 'sole.json')
  const name = 'Sole Scooter'
  const {id} = data[name]
  const meta = join(library, 'meta', id + '.json')
  const notes = join(library, 'Racing-test.md')
  const model = read(new URL('../../agent-threejs-os/library/' + id + '.2.json', import.meta.url))
  const revision = n => join(library, id + '.' + n + '.json')
  writeFileSync(notes, '| Sole Scooter | sole-streets.js | ' + id + ' |')
  write(revision(2), model)
  let calls = 0
  const plugin = formaSync(async () => {
    await sync(library, target)
    calls++
  })
  const previous = process.env.FORMA_LIBRARY
  process.env.FORMA_LIBRARY = library
  t.after(() => {
    if (previous === undefined) delete process.env.FORMA_LIBRARY
    else process.env.FORMA_LIBRARY = previous
  })
  const server = await createServer({
    root: temp, configFile: false, plugins: [plugin], server: {middlewareMode: true},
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
  const {fileURLToPath} = await import('node:url')
  await sync(fileURLToPath(new URL('../../agent-threejs-os/library/', import.meta.url)), target, course)
  assert.ok(readFileSync(target).equals(readFileSync(new URL('./' + course + '.json', import.meta.url))))
})
