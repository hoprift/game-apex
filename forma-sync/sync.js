import {readFileSync, renameSync, writeFileSync, rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join, resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import {vehicle} from './vehicle.js'
import {sections} from './rigs.js'
import {formaPaths} from './paths.js'
import {candidates, courses} from './catalog.js'

const directory = fileURLToPath(new URL('.', import.meta.url))
const paths = formaPaths(resolve(directory, '..'))
const missingStudio = 'Clone Forma next to the game as forma or agent-threejs-os and run npm ci in both projects.'
const read = file => readFileSync(file, 'utf8')
function optional(file) {
  try { return read(file) } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

// Load the same pre-GLB mesh generator and schemas as Forma, without starting its CLI.
async function generator() {
  if (!paths) throw Error(missingStudio)
  const {studio} = paths
  const require = createRequire(join(studio, 'package.json'))
  const {register} = await import(pathToFileURL(require.resolve('tsx/esm/api')))
  const loader = register({namespace: 'racing-sole'})
  const load = file => loader.import('./' + file, pathToFileURL(join(studio, 'package.json')).href)
  try {
    const {dispose} = await load('quality.ts')
    const {optimized} = await load('src/game/racing-lod.ts')
    const {entry} = await load('catalog.ts')
    const {assetMeta} = await load('src/core/meta.ts')
    return {optimized, dispose, entry, assetMeta}
  } finally {
    await loader.unregister()
  }
}

// A synchronized prop collection pins the recipes used to generate all
// three racing LODs, including animated subassemblies. Standalone test
// libraries and courses without a collection keep their approval workflow.
function collectionPins(library, course) {
  if (!paths || resolve(library) !== resolve(paths.library)) return
  const config = optional(join(directory,'../forma.config.json'))
  const map = config && JSON.parse(config).maps.find(m => m.id === 'props-'+course)
  if (!map) return
  const world = JSON.parse(read(join(directory,'..',map.pack,'world.json')))
  if (world.id !== map.world.id || world.revision !== map.world.revision)
    throw Error('Stale Forma collection for '+course)
  const pins = new Map()
  for (const {ref} of world.props) {
    if (ref?.mode !== 'pinned' || !Number.isInteger(ref.revision) || pins.has(ref.asset))
      throw Error('Invalid Forma pin for '+course)
    pins.set(ref.asset, ref.revision)
  }
  return pins
}

function plan(library, assetMeta, course) {
  const pins = collectionPins(library, course)
  const legacy = JSON.parse(read(join(directory, 'legacy.json')))
  const selected = new Map()
  for (const [name, id] of candidates(library, course)) {
    const raw = optional(join(library, 'meta', id + '.json'))
    const meta = raw === undefined ? {id} : assetMeta.parse(JSON.parse(raw))
    if (meta.id !== id) throw Error('Wrong metadata for ' + name)
    const baseline = legacy[name]?.id === id ? legacy[name].revision : undefined
    if (pins && !pins.has(id)) throw Error('Missing Forma pin for '+name)
    const approved = pins ? pins.get(id) : Object.hasOwn(meta.courseApprovals ?? {}, course) ? meta.courseApprovals[course] : meta.approvedRevision
    const revision = approved ?? baseline
    if (revision) selected.set(name, {id, revision, baseline, approved: !!approved})
  }
  if (pins && pins.size !== selected.size) throw Error("Unexpected Forma pin for "+course)
  return selected
}

// Forma uses flat shading. Share vertices only when both position and color agree.
function pack(geometry) {
  const {position: p, color: c} = geometry.attributes
  const count = geometry.index?.count ?? p.count
  if (!count || count % 3 || p.count !== c.count || p.itemSize !== 3 || c.itemSize !== 3)
    throw Error('Invalid Forma geometry')
  geometry.computeBoundingBox()
  const floor = geometry.boundingBox.min.y
  const position = [], color = [], index = [], vertices = new Map()
  const round = x => Math.round(x * 1e5) / 1e5
  for (let i = 0; i < count; i++) {
    const v = geometry.index ? geometry.index.getX(i) : i
    const xyz = [p.getX(v), p.getY(v) - floor, p.getZ(v)]
    const rgb = [c.getX(v), c.getY(v), c.getZ(v)]
    if (!xyz.every(Number.isFinite) || !rgb.every(x => x >= 0 && x <= 1))
      throw Error('Invalid Forma position or color')
    const key = [...xyz, ...rgb].join(',')
    if (!vertices.has(key)) {
      vertices.set(key, vertices.size)
      position.push(...xyz.map(round))
      color.push(...rgb.map(round))
    }
    index.push(vertices.get(key))
  }
  return {position, color, index}
}

export async function sync(library, target, course = 'sole', reuse = false) {
  const {optimized, dispose, entry, assetMeta} = await generator()
  const before = optional(target)
  const previous = JSON.parse(before ?? '{}')
  const selected = plan(library, assetMeta, course)
  if (!selected.size) throw Error('No models for ' + course)
  for (const [name, old] of Object.entries(previous)) {
    const next = selected.get(name)
    if (next?.id !== old.id || (!next.approved && old.revision !== next.baseline))
      throw Error('Missing mapping or approval for ' + name)
  }
  const result = Object.create(null)
  for (const name of [...selected.keys()].sort()) {
    const {id, revision} = selected.get(name)
    const file = join(library, id + '.' + revision + '.json')
    const data = entry.parse(JSON.parse(read(file)))
    if (data.id !== id || data.revision !== revision || data.asset.name !== name)
      throw Error('Revision mismatch for ' + name)
    // Each revision is immutable. Still validate the source before reusing its mesh.
    const car = vehicle(data.asset)
    const groups = car?.groups ?? sections(data.asset)
    const old = previous[name]
    if (reuse && old?.id === id && old.revision === revision && old.lods?.length === 3 && (!groups || old.joints)) {
      result[name] = old
      continue
    }
    async function exportPart(asset) {
      const lods = []
      let offset
      for (const level of [0, 1, 2]) {
        const mesh = await optimized(asset, level)
        try {
          // Undo Forma's centering so separately exported pieces share one local frame.
          if (!level && groups) offset = mesh.userData.frame.slice(12, 15).map(x => -x)
          lods.push(pack(mesh.geometry))
        } finally { dispose(mesh) }
      }
      return {lods, offset}
    }
    const asset = data.asset
    const base = await exportPart(groups ? {...asset, parts: groups.base} : asset)
    result[name] = {id, revision, ...base}
    if (groups) {
      if (car?.mounts) result[name].mounts = car.mounts
      if (!car && base.offset[1] === 0)
        throw Error('Missing vertical frame offset for ' + name + '. Update Forma before exporting animated models.')
      const joints = result[name].joints = {}
      for (const [key, parts] of Object.entries(groups))
        if (key !== 'base') joints[key] = await exportPart({...asset, parts})
    }
  }
  if (JSON.stringify([...selected]) !== JSON.stringify([...plan(library, assetMeta, course)]))
    throw Error('Missing or changing approvals')
  const output = JSON.stringify(result) + '\n'
  if (output === before) return false
  const tmp = target + '.' + randomUUID() + '.tmp'
  try {
    writeFileSync(tmp, output, {flag: 'wx'})
    if (optional(target) !== before) throw Error('Concurrent Forma sync')
    renameSync(tmp, target)
  } finally {
    rmSync(tmp, {force: true})
  }
  console.log('[Forma] ' + course + ' updated (' + selected.size + ' assets)')
  return true
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!paths) {
    console.error('[Forma] ' + missingStudio)
    process.exitCode = 1
  } else for (const course of courses) {
    try {
      const changed = await sync(paths.library,
        join(directory, course + '.json'), course, process.argv.includes('--incremental'))
      if (!changed) console.log('[Forma] ' + course + ' unchanged')
    } catch (error) {
      console.error('[Forma] Keeping local package for ' + course, error.message)
      process.exitCode = 1
    }
  }
}
