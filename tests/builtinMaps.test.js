// Every built-in map passes the map editor's checks (no problems, no warnings: spawns on floors and clear of
// hazards, everything in jumping reach, ...), fits the map limits, and is grouped by theme in MAPS.
import { describe, expect, it } from 'vitest'
import { BUILTIN_MAP_IDS, MAPS, mapGroups } from '../src/maps/builtin.js'
import { MAP_LIMITS, checkMap, duplicateMap, registerMap, unregisterMap } from '../src/maps/mapData.js'
import { THEMES } from '../src/maps/themes.js'

// (the first six were made before the checks, and Hay Box's planks are out of reach on purpose: they keep
// their warnings)
const KEEP_WARNINGS = ['patch', 'hayloft', 'field', 'pit', 'camp', 'testing', 'hay-box']
const KINDS = ['platforms', 'spawns', 'patches', 'bales', 'spikes', 'fires', 'movers', 'cannons', 'planks', 'chains']

describe('built-in maps', () => {
  for (const id of BUILTIN_MAP_IDS) {
    it(`${id} (${MAPS[id].name}) passes the checks`, () => {
      const map = MAPS[id]
      const { errors, warnings } = checkMap(map)
      expect(errors.map(e => e.msg)).toEqual([])
      if (!KEEP_WARNINGS.includes(id)) expect(warnings.map(w => `${w.msg} (${w.kind} ${w.index})`)).toEqual([])
      expect(map.spawns.length).toBeGreaterThanOrEqual(4)
      for (const k of KINDS) expect(map[k].length, k).toBeLessThanOrEqual(MAP_LIMITS[k])
      for (const k of KINDS) for (const o of map[k]) {
        for (const [a, max] of [['x', 32], ['y', 18], ['x2', 32], ['y2', 18], ['hx', 32], ['hy', 18]]) {
          if (o[a] !== undefined) { expect(o[a], `${k}.${a}`).toBeGreaterThanOrEqual(0); expect(o[a], `${k}.${a}`).toBeLessThanOrEqual(max) }
        }
      }
      for (const c of map.chains) expect(map.planks[c.plank], 'chain plank').toBeTruthy()
    })
  }
  it('has unique names, a known theme each, and goes theme by theme', () => {
    const names = BUILTIN_MAP_IDS.map(id => MAPS[id].name)
    expect(new Set(names).size).toBe(names.length)
    const order = Object.values(THEMES)
    const seen = BUILTIN_MAP_IDS.map(id => order.indexOf(MAPS[id].theme))
    expect(seen.every(i => i >= 0)).toBe(true)
    expect([...seen].sort((a, b) => a - b)).toEqual(seen)   // (themes never go backward)
  })
})

it('the map pickers group the maps by theme, in the rotation\'s order, with custom maps last', () => {
  expect(mapGroups().flatMap(g => g.ids)).toEqual(BUILTIN_MAP_IDS)
  expect(mapGroups().map(g => g.key)).toEqual(Object.keys(THEMES))
  const mine = duplicateMap('pit', 'Mine')
  registerMap(mine)
  try {
    const last = mapGroups().at(-1)
    expect(last).toMatchObject({ key: 'mine', name: 'My Maps', ids: [mine.id] })
  } finally { unregisterMap(mine.id) }
})
