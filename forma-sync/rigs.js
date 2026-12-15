import {createHash} from 'node:crypto'

// Part indices refer to the approved Forma recipes. Refuse ambiguous edits:
// a reordered recipe must be reviewed before it can drive an animation.
const rigs = {
  'Mesa Chestnut Horse': {
    layout: '26e8e0c78c3551ce', joints: {
      rearLeft: [9,10,11,12], frontLeft: [13,14,15,16],
      rearRight: [20,21,22,23], frontRight: [24,25,26,27], tail: [28]
    }
  },
  'Dock Cargo Forklift': {layout: '8fbefc2a8f338311', joints: {fork: [26,28,29]}},
  'Dock Overhead Crane Beam': {layout: 'ade8efc3e92a83b5', joints: {trolley: [4,5,6,7,8,9]}}
}

export function sections(asset) {
  // These Forma assemblies use named, untransformed groups for movable parts.
  const keys = asset.name === 'Coast Banner Plane' ? ['rotor']
    : asset.name.startsWith('Coast Lowrider ') ? ['body']
    : asset.name.startsWith('Coast Dancer ') ? ['left', 'right'] : null
  if (keys) {
    const groups = {base: []}
    for (const key of keys) groups[key] = []
    for (const part of asset.parts) {
      const key = keys.includes(part.group) ? part.group : 'base'
      groups[key].push(part)
    }
    if (asset.edits?.length || Object.values(groups).some(parts => !parts.length))
      throw Error('Review animated groups for ' + asset.name)
    return groups
  }
  const rig = rigs[asset.name]
  if (!rig) return
  const parts = asset.parts
  const layout = createHash('sha256').update(JSON.stringify((parts || []).map(p => [p.type, p.at]))).digest('hex').slice(0, 16)
  if (layout !== rig.layout || asset.edits?.length)
    throw Error('Review animated parts for ' + asset.name)
  const moving = new Set(Object.values(rig.joints).flat())
  const groups = {base: parts.filter((_, i) => !moving.has(i))}
  for (const [name, indices] of Object.entries(rig.joints))
    groups[name] = indices.map(i => parts[i])
  return groups
}
