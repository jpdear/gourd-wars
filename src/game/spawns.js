// SPAWNS — where players start. A map's spawn spots (4 to 8) belong to nobody: each time the map
// changes, everyone gets a random one (never two on one spot), someone joining gets a random free one,
// and in practice you come back at a random one each time (not one somebody is standing on).
// (Random through Math.random, like the rest of the game, so the replay test's seed covers it.)
// A spot can be on a moving platform or a hanging plank: you start wherever that piece is right now (see
// spawnPoint, riding.js), and in practice you don't come back on a plank that's fallen off the map.
// game.spawnsBySlot (tests: createGame({ spawnsBySlot: true })): no randomness, slot n starts at spot n.

import { mapDef } from '../maps/builtin.js'
import { gamePoses, ridingAt } from './riding.js'

const CLEAR = 2   // m: a spot with someone this close isn't a good one to come back at

const spotsOf = game => mapDef(game.map).spawns
const bySlot = (spots, slot) => spots[slot % spots.length]
const pick = list => list[Math.floor(Math.random() * list.length)]

// Where a spot is right now: one on a moving platform or a plank has gone where that piece went (null: its
// plank fell off the map); any other spot is just itself (the same object).
export const spawnPoint = (game, sp) => ridingAt(mapDef(game.map), sp, gamePoses(game))

// A shuffled copy (Fisher–Yates).
function shuffled(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// The map just changed to one with these spots: a spot for each player (by position in game.players),
// all different. (More players than spots, which the checks don't allow: they double up.)
export function dealSpawns(game, spots) {
  if (game.spawnsBySlot) return game.players.map(p => bySlot(spots, p.index))
  const deck = shuffled(spots)
  return game.players.map((p, i) => deck[i % deck.length])
}

// Someone new in this slot: a random spot nobody else has (or any, if they're all taken).
export function freeSpawn(game, slot) {
  const spots = spotsOf(game)
  if (game.spawnsBySlot) return bySlot(spots, slot)
  const taken = new Set(game.players.filter(p => p.index !== slot).map(p => p.spawn))
  const free = spots.filter(sp => !taken.has(sp))
  return pick(free.length ? free : spots)
}

// Practice, back after falling or a hazard: a random spot with nobody standing near it (or any).
export function comebackSpawn(game, who) {
  const spots = spotsOf(game)
  if (game.spawnsBySlot) return bySlot(spots, who.index)
  const near = at => game.players.some(p => {
    if (p === who || p.dead) return false
    const c = p.torso.getPosition()
    return Math.hypot(c.x - at.x, c.y - at.y) < CLEAR
  })
  const there = spots.filter(sp => spawnPoint(game, sp))   // (not on a plank that's gone)
  const clear = there.filter(sp => !near(spawnPoint(game, sp)))
  return pick(clear.length ? clear : there.length ? there : spots)
}
