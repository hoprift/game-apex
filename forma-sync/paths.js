import {existsSync} from 'node:fs'
import {join, resolve} from 'node:path'

// Resolve relative to the game, regardless of the shell's working directory.
export function formaPaths(root, override = process.env.FORMA_LIBRARY) {
  const studio = ['forma', 'agent-threejs-os']
    .map(name => resolve(root, '..', name))
    .find(dir => ['package.json', 'quality.ts', 'catalog.ts', 'src/core/meta.ts']
      .every(file => existsSync(join(dir, file))) && (override || existsSync(join(dir, 'library'))))
  if (!studio) return null
  return {studio, library: override ? resolve(root, override) : join(studio, 'library')}
}
