// PATCHES — where pumpkins grow.
//   empty → growing (green → orange) → ripe → rotten → pops → empty → ...
// An Ice Bomb can freeze the pumpkin on a patch (frozenTimer): it stops growing and rotting and can't
// be picked until it thaws.
// A patch can be on a moving platform or a hanging plank: it rides along (movePatches, riding.js; a plank's
// that falls off the map goes with it).

import { CONFIG } from '../config.js'
import { PUMPKIN_TYPES, isSuperRare, pickPumpkinType } from './pumpkinTypes.js'
import { clamp, lerp, r3 } from '../util/math.js'
import { mapDef } from '../maps/builtin.js'
import { gamePoses, ridingAt } from './riding.js'

export const PATCH_STATES = ['empty', 'growing', 'ripe', 'rotten']   // index = code sent in snapshots

export function createPatches(map) {
  // only: this patch always grows that pumpkin type (custom maps)
  // superRare: its type is set to Super Rare (it glows gold); never on an "only" patch
  // home: the map's patch (where it is on its piece: see movePatches)
  return map.patches.map(p => ({ home: p, x: p.x, y: p.y, only: p.only || null, state: 'empty', timer: 0, growth: 0, typeName: p.only || 'classic', superRare: false, frozenTimer: 0 }))
}

// Patches on moving platforms and planks: to where their piece is now (every step, and at a round's start).
export function movePatches(game) {
  const map = mapDef(game.map), poseOf = gamePoses(game)
  for (const p of game.patches) {
    const at = ridingAt(map, p.home, poseOf)
    if (at && at !== p.home) { p.x = at.x; p.y = at.y }   // (its plank gone: left where it fell, off the map)
  }
}

// A new sprout: pick what it'll be.
function pickPatchType(game, p) {
  p.typeName = p.only || pickPumpkinType(game.spawnSettings)
  p.superRare = !p.only && isSuperRare(game.spawnSettings, p.typeName)
}

// Start of a round: every patch about 2 seconds from ripe (each picks a new pumpkin type).
export function resetPatches(game) {
  for (const p of game.patches) {
    pickPatchType(game, p)
    p.state = 'growing'
    p.growth = clamp(1 - 2 / CONFIG.patch.growTime, 0, 1)
    p.timer = 0
    p.frozenTimer = 0
  }
}

export function updatePatches(game, dt) {
  const P = CONFIG.patch
  for (const p of game.patches) {
    if (p.frozenTimer > 0) { p.frozenTimer -= dt; continue }   // (frozen: everything waits)
    if (p.state === 'empty') {
      p.timer -= dt
      if (p.timer <= 0) { p.state = 'growing'; p.growth = 0; pickPatchType(game, p) }
    } else if (p.state === 'growing') {
      p.growth = Math.min(1, p.growth + dt / P.growTime)
      if (p.growth >= 1) { p.state = 'ripe'; p.timer = 0 }
    } else if (p.state === 'ripe') {
      p.timer += dt
      if (p.timer >= P.ripeTime) { p.state = 'rotten'; p.timer = 0 }
    } else if (p.state === 'rotten') {
      p.timer += dt
      if (p.timer >= P.rotTime) splatPatch(game, p)
    }
  }
}

// Patches with a pumpkin ready to pick, as pickups (see pickups.js).
export function patchPickups(game) {
  return game.patches.filter(canHarvest).map(p => ({
    key: p, x: p.x, y: p.y, at: patchPumpkin(p), time: CONFIG.patch.harvestTime,
    take: player => {
      player.holdPumpkin(p.typeName, patchPower(p), patchRipeness(p))
      emptyPatch(p)
    },
  }))
}

// An Ice Bomb freezes its pumpkin for `seconds`.
export function freezePatch(p, seconds) {
  p.frozenTimer = Math.max(p.frozenTimer, seconds)
}

export function emptyPatch(p) {
  p.state = 'empty'
  p.frozenTimer = 0
  p.growth = 0
  p.timer = CONFIG.patch.regrowTime * (0.75 + Math.random() * 0.5)
}

// The patch's pumpkin bursts (rotted, or hit by a thrown pumpkin).
export function splatPatch(game, p) {
  const { x, y } = patchPumpkin(p)
  game.events.push({ type: 'splat', x: r3(x), y: r3(y), typeName: p.typeName, ripeness: patchRipeness(p), rot: patchRot(p) })
  emptyPatch(p)
}

// These work on real patches and on the {state, growth, rot} views made from snapshots.
export const canHarvest = p => !(p.frozenTimer > 0) && (p.state === 'ripe' || (p.state === 'growing' && p.growth >= CONFIG.patch.minGrowth))
export const patchRipeness = p => (p.state === 'growing' ? p.growth : 1)
export const patchRot = p => (p.state !== 'rotten' ? 0 : p.rot !== undefined ? p.rot : p.timer / CONFIG.patch.rotTime)

export function patchPower(p) {
  if (p.state !== 'growing') return 1
  const [lo, hi] = CONFIG.patch.greenPower
  const t = (p.growth - CONFIG.patch.minGrowth) / (1 - CONFIG.patch.minGrowth)
  return r3(lerp(lo, hi, clamp(t, 0, 1)))
}

// Where the pumpkin on a patch is drawn / can be hit: it grows from a small bump.
export function patchPumpkin(p) {
  const r = PUMPKIN_TYPES[p.typeName].radius * (0.25 + 0.85 * (p.state === 'growing' ? p.growth : 1))
  return { x: p.x, y: p.y + r * 0.95, r }
}
