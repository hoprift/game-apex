import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'

export const models = JSON.parse(readFileSync(new URL('./models.json', import.meta.url), 'utf8'))
export const courses = Object.keys(models)

export function candidates(library, course = 'sole') {
  const names = new Map()
  const required = new Set(models[course])
  for (const file of readdirSync(library).filter(f => /^Racing-.*\.md$/i.test(f)).sort()) {
    for (const line of readFileSync(join(library, file), 'utf8').split('\n')) {
      const [, name, source, id] = line.split('|').map(s => s.trim())
      if (!id || (course !== 'fleet' && source?.startsWith('car.js')) || !required.has(name)) continue
      if (!/^[\da-f-]{36}$/i.test(id) || (names.has(name) && names.get(name) !== id))
        throw Error('Invalid or ambiguous Forma ID for ' + name)
      names.set(name, id)
    }
  }
  return names
}
