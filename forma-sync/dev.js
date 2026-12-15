import {formaPaths} from './paths.js'
import {watch} from 'node:fs'
import {execFile} from 'node:child_process'
import {resolve} from 'node:path'
import {promisify} from 'node:util'
import {candidates, courses} from './catalog.js'

const execute = promisify(execFile)

async function runSync(root, library) {
  // A fresh Node process keeps Forma's TS loader and mesh generation out of Vite.
  const {stdout} = await execute(process.execPath, [resolve(root, 'forma-sync/sync.js'), '--incremental'], {
    env: {...process.env, FORMA_LIBRARY: library}, windowsHide: true
  })
  if (stdout.includes('updated')) console.log(stdout.trim())
}

export function formaSync(run = runSync) {
  let watcher, timer, running, closed, queued
  return {
    name: 'forma-sync',
    apply: 'serve',
    async configureServer(server) {
      const root = server.config.root
      const paths = formaPaths(root)
      if (!paths) {
        server.config.logger.info('[Forma] No sibling studio found. Using checked-in track packages.')
        return
      }
      const {library} = paths
      server.config.logger.info('[Forma] Watching ' + library)
      let ids
      const warn = error => server.config.logger.warn(error.stderr || '[Forma] ' + error.message)
      async function refresh() {
        if (closed) return
        if (running) {
          queued = true
          return
        }
        try {
          ids = new Set(courses.flatMap(course => [...candidates(library, course).values()]))
        } catch (error) {
          ids = undefined
          warn(error)
          return
        }
        running = run(root, library).catch(warn)
        await running
        running = null
        if (queued) {
          queued = false
          await refresh()
        }
      }
      closed = false
      try {
        // Keep external events away from Vite. Its own watcher sees only changed course packages.
        watcher = watch(library, {recursive: true}, (_, file) => {
          if (file && !/^Racing-.*\.md$/i.test(file)) {
            const match = /^(?:meta[\\/])?([a-f\d-]{36})(?:\.\d+)?\.json$/i.exec(file)
            if (!match || (ids && !ids.has(match[1]))) return
          }
          clearTimeout(timer)
          timer = setTimeout(refresh, 300)
        })
        watcher.on('error', warn)
      } catch (error) {
        warn(error)
      }
      await refresh()
    },
    handleHotUpdate({file,server}) {
      // The game fetches raw JSON, so there is no JS module to invalidate.
      if (courses.some(course => resolve(file) === resolve(server.config.root, 'forma-sync/' + course + '.json'))) {
        server.ws.send({type:'full-reload'})
        return []
      }
    },
    async closeBundle() {
      closed = true
      clearTimeout(timer)
      watcher?.close()
      await running
    }
  }
}
