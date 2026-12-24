// Spawns belong to nobody: each map change deals everyone a random spot (never two on one), joiners
// get a free one, and in practice you come back at a random one. A map has 4 to 8.
import { expect, it } from 'vitest'
import { addPlayer, createGame, removePlayer, resetRound, setDummies, stepGame } from '../src/game/game.js'
import { emptyInput } from '../src/game/input.js'
import { comebackSpawn, freeSpawn } from '../src/game/spawns.js'
import { MAPS } from '../src/maps/builtin.js'
import { MAP_LIMITS, MIN_SPAWNS, checkMap, duplicateMap, registerMap, sanitizeMap, unregisterMap } from '../src/maps/mapData.js'

// The Patch with 8 spawns: its 4, plus 4 more a step in toward the middle on the same floors.
function eightSpawnMap() {
  const def = duplicateMap('patch', 'Eight')
  def.spawns.push(...def.spawns.map(sp => ({ x: sp.x + (sp.x < 16 ? 1.5 : -1.5), y: sp.y })))
  return sanitizeMap(def)
}

const key = sp => `${sp.x},${sp.y}`
const allDifferent = spots => new Set(spots.map(key)).size === spots.length

it('a map keeps 4 to 8 spawns: fewer than 4 is a must-fix, more than 8 are dropped', () => {
  const def = eightSpawnMap()
  expect(def.spawns.length).toBe(MAP_LIMITS.spawns)
  expect(checkMap(def).errors).toEqual([])
  const tooMany = sanitizeMap({ ...def, spawns: [...def.spawns, ...def.spawns] })
  expect(tooMany.spawns.length).toBe(MAP_LIMITS.spawns)
  const three = { ...def, spawns: def.spawns.slice(0, 3) }
  expect(checkMap(three).errors.map(e => e.msg).join()).toMatch(`at least ${MIN_SPAWNS} spawns`)
})

it('every map change deals each player their own random spawn, and uses all of a map\'s spawns', () => {
  const def = eightSpawnMap()
  registerMap(def)
  try {
    const game = createGame()
    setDummies(game, 3)   // (4 players)
    const used = new Set()
    for (let i = 0; i < 40; i++) {
      game.mapChoice = i % 2 ? def.id : 'hayloft'
      resetRound(game)
      const spots = game.players.map(p => p.spawn)
      const map = MAPS[game.mapChoice]
      expect(allDifferent(spots)).toBe(true)
      for (const sp of spots) expect(map.spawns).toContain(sp)
      if (game.mapChoice === def.id) spots.forEach(sp => used.add(key(sp)))
    }
    expect(used.size).toBe(8)   // (random: over 20 deals, every one of the 8 comes up)
  } finally {
    unregisterMap(def.id)
  }
})

it('someone joining gets a spawn nobody else has', () => {
  const game = createGame()
  setDummies(game, 0)
  for (let i = 0; i < 20; i++) {
    for (const slot of [1, 2]) addPlayer(game, slot)
    expect(allDifferent(game.players.map(p => p.spawn))).toBe(true)
    const taken = game.players.map(p => p.spawn)
    expect(taken).not.toContain(freeSpawn(game, 3))
    for (const slot of [1, 2]) removePlayer(game, slot)   // (and again)
  }
})

it('in practice you come back at a random spawn, not one somebody is standing on', () => {
  const game = createGame()
  setDummies(game, 1)
  for (let i = 0; i < 30; i++) stepGame(game, [emptyInput(), emptyInput()])   // (stand up)
  const [me, dummy] = game.players
  const standing = dummy.spawn
  const back = new Set()
  for (let i = 0; i < 40; i++) {
    const sp = comebackSpawn(game, me)
    expect(sp).not.toBe(standing)
    back.add(key(sp))
  }
  expect(back.size).toBe(MAPS.patch.spawns.length - 1)   // (all the others come up)
})

it('tests can pin spawns by slot (no randomness)', () => {
  const game = createGame({ spawnsBySlot: true })
  setDummies(game, 3)
  game.mapChoice = 'hayloft'
  resetRound(game)
  expect(game.players.map(p => p.spawn)).toEqual(MAPS.hayloft.spawns)
})
