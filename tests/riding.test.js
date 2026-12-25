// Spawns and pumpkin patches can ride a moving platform or a hanging plank (game/riding.js): placed on the
// piece where it starts, they go wherever it goes, in the game and in the snapshots guests draw from.
import { expect, it } from 'vitest'
import { addPlayer, createGame, resetRound, stepGame } from '../src/game/game.js'
import { emptyInput } from '../src/game/input.js'
import { makeSnapshot, patchView } from '../src/game/snapshot.js'
import { checkMap, duplicateMap, registerMap, sanitizeMap, unregisterMap } from '../src/maps/mapData.js'

// The Patch plus a moving platform (rising from y 9 to 13) and a plank on one chain (it tips), with a
// patch on each.
function ridingPatchMap() {
  const def = duplicateMap('patch', 'Riding patches')
  def.movers.push({ x: 9, y: 9, w: 3, h: 0.4, x2: 9, y2: 13, speed: 2, pause: 0 })
  def.planks.push({ x: 26, y: 13, w: 3, h: 0.3 })
  def.chains.push({ plank: 0, ax: -1.3, ay: 0.15, hx: 24.7, hy: 16.5 })
  def.patches.push({ x: 9, y: 9.2 }, { x: 27, y: 13.15 })
  return sanitizeMap(def)
}

it('a patch on a moving platform or plank is fine by the checks', () => {
  const def = ridingPatchMap()
  expect(checkMap(def).warnings.filter(w => w.kind === 'patches')).toEqual([])
  const floating = { ...def, patches: [...def.patches, { x: 9, y: 10 }] }
  expect(checkMap(floating).warnings.map(w => w.msg).join()).toMatch('isn\'t on a platform')
})

it('a patch rides its moving platform or plank, in the game and in snapshots', () => {
  const def = ridingPatchMap()
  registerMap(def)
  try {
    const game = createGame({ spawnsBySlot: true })
    for (const slot of [0, 1, 2, 3]) addPlayer(game, slot)
    game.mapChoice = def.id
    resetRound(game)
    const n = def.patches.length, onMover = game.patches[n - 2], onPlank = game.patches[n - 1]
    expect(onMover).toMatchObject({ x: 9, y: 9.2 })
    const inputs = [0, 1, 2, 3].map(() => emptyInput())
    for (let i = 0; i < 60; i++) stepGame(game, inputs)   // (1 s)
    const mover = game.movers[0].body.getPosition(), plank = game.planks[0].body
    expect(mover.y).toBeGreaterThan(10)
    expect(onMover.x).toBeCloseTo(9, 5)
    expect(onMover.y).toBeCloseTo(mover.y + 0.2, 5)
    expect(Math.abs(plank.getAngle())).toBeGreaterThan(0.05)   // (one chain: it's tipped)
    const top = plank.getWorldPoint({ x: 1, y: 0.15 })
    expect(onPlank.x).toBeCloseTo(top.x, 5)
    expect(onPlank.y).toBeCloseTo(top.y, 5)
    // guests: the same place, from the snapshot (to the 3 decimals snapshots keep)
    const snap = makeSnapshot(game)
    expect(patchView(snap, n - 2).y).toBeCloseTo(onMover.y, 2)
    expect(patchView(snap, n - 1).x).toBeCloseTo(onPlank.x, 2)
    expect(patchView(snap, n - 1).y).toBeCloseTo(onPlank.y, 2)
    // a new round: back where the map puts them
    resetRound(game)
    expect(onMover).toMatchObject({ x: 9, y: 9.2 })
    expect(game.patches[n - 1]).toMatchObject({ x: 27, y: 13.15 })
  } finally { unregisterMap(def.id) }
})
