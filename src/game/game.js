// WORLD & LEVEL — creating the game world, stepping it, players coming and going, loading
// maps and resetting rounds.

import * as planck from 'planck'
import { Vec2 } from 'planck'
import { CONFIG, MAX_PLAYERS, PLAYER_COLORS, PLAYER_COLOR_NAMES } from '../config.js'
import { emptyInput } from './input.js'
import { buildMover, buildPitchforks, recordHazardContact, resetBales, updateBales, updateCoats, updateHazards, updateMovers } from './level.js'
import { buildCannon, resetCannons, updateCannons } from './cannons.js'
import { updateMatch } from './match.js'
import { createPatches, movePatches, resetPatches, updatePatches } from './patches.js'
import { Player } from './player.js'
import { updateAirstrikes, updateBlackHoles } from './powers.js'
import { handlePumpkinContacts, piercesThrough, recordPumpkinContact, updatePumpkins } from './pumpkins.js'
import { defaultSpawnSettings } from './pumpkinTypes.js'
import { updateTransition } from './transition.js'
import { clearTraps, updateTraps } from './traps.js'
import { clearStickies, updateStickies } from './stickies.js'
import { updateFire } from './fire.js'
import { resetPlanks, updatePlanks } from './planks.js'
import { dealSpawns, freeSpawn, spawnPoint } from './spawns.js'
import { MAPS, mapDef } from '../maps/builtin.js'

// opts.spawnsBySlot: tests only (slot n always starts at spawn n: see spawns.js)
export function createGame(opts = {}) {
  const world = new planck.World({ gravity: new Vec2(0, -CONFIG.gravity) })
  // events: things that happened this step that the screen should show (e.g. splats)
  // match: null = practice rules (nobody dies, no rounds); see match.js
  // spawnSettings: which pumpkin types grow and how often (the host's menu replaces this object)
  // map: the loaded map; mapChoice: the one to load at the next round reset (set from the menu)
  // roundTime: seconds since the round started
  // movers: moving platforms { def, body }; moverTime: how far along their trips they are
  // cannons: gourd cannons { def, timer } (see cannons.js)
  // holes: open Black Holes; strikes: Airstrike targets waiting for their airdrop (see powers.js)
  // traps: Chompers planted on the floor or biting someone (see traps.js)
  // ice, goo, fire: icy / sticky / burning stretches of floor an Ice Bomb / Sticky Bomb / Fire Gourd left (see coatFloor in level.js)
  // stickies: Sticky Bombs stuck to something, burning down (see stickies.js)
  // planks, chains: hanging planks and the chains holding them up (see planks.js)
  const game = {
    world, time: 0, players: [], pumpkins: [], patches: [], bales: [], planks: [], chains: [], holes: [], strikes: [], traps: [], ice: [], goo: [], fire: [], stickies: [], contacts: [], events: [],
    nextPumpkinId: 1, nextBaleId: 1, nextHoleId: 1, nextStrikeId: 1, nextTrapId: 1, nextIceId: 1, nextGooId: 1, nextFireId: 1, nextStickyId: 1,
    match: null, spawnSettings: defaultSpawnSettings(), sights: false,
    map: null, mapChoice: 'patch', mapBodies: [], movers: [], cannons: [], moverTime: 0, hazardHits: [], roundTime: 0,
    timeScale: 1,       // < 1 = slow motion (after a round's last knockout)
    joining: [],        // slots waiting to jump in at the start of the next round
    transition: null,   // the pan to a new map: { from, elapsed, duration, starts }
    spawnsBySlot: !!opts.spawnsBySlot,
  }

  addPlayer(game, 0)
  addPlayer(game, 1, { dummy: true })

  // Can't change bodies in the middle of a physics step, so just record contacts here.
  world.on('begin-contact', contact => {
    recordPumpkinContact(game, contact.getFixtureA(), contact.getFixtureB())
    recordPumpkinContact(game, contact.getFixtureB(), contact.getFixtureA())
    recordHazardContact(game, contact.getFixtureA(), contact.getFixtureB())
    recordHazardContact(game, contact.getFixtureB(), contact.getFixtureA())
  })
  // Pumpkins don't physically shove players; the knockback comes only from applyHit(),
  // so it follows our numbers (damage, stagger, ripeness) instead of raw collision physics.
  // (And a piercing one goes right through bales too: see PIERCES in pumpkins.js.)
  world.on('pre-solve', contact => {
    const a = contact.getFixtureA().getBody().getUserData(), b = contact.getFixtureB().getBody().getUserData()
    const pk = a && a.kind === 'pumpkin' ? a.pumpkin : b && b.kind === 'pumpkin' ? b.pumpkin : null
    const other = pk && (a.kind === 'pumpkin' ? b : a)
    if (pk && other && (other.kind === 'player' || piercesThrough(pk, other))) contact.setEnabled(false)
    // (the top links of a chain don't rub on the platform or wall their hook is on)
    const link = a && a.kind === 'chain' ? [a, contact.getFixtureB()] : b && b.kind === 'chain' ? [b, contact.getFixtureA()] : null
    if (link && link[0].index < 2 && link[1].getBody().isStatic()) contact.setEnabled(false)
  })
  resetRound(game)
  return game
}

// ---------------------------------------------------------------------
// PLAYERS COMING AND GOING — game.players holds whoever is here, sorted by slot.
// ---------------------------------------------------------------------
const playerInSlot = (game, slot) => game.players.find(p => p.index === slot)

export function addPlayer(game, slot, opts = {}) {
  if (playerInSlot(game, slot)) return playerInSlot(game, slot)
  const p = new Player(game.world, { index: slot, name: PLAYER_COLOR_NAMES[slot], color: PLAYER_COLORS[slot], spawn: freeSpawn(game, slot) })
  p.isDummy = !!opts.dummy
  if (spawnPoint(game, p.spawn) !== p.spawn) p.respawn(game)   // (its spot is on a moving platform or plank: wherever that is now)
  game.players.push(p)
  game.players.sort((a, b) => a.index - b.index)
  if (game.match) game.match.scores[slot] = 0   // (a fresh start)
  return p
}

export function removePlayer(game, slot) {
  game.joining = game.joining.filter(s => s !== slot)
  const p = playerInSlot(game, slot)
  if (!p) return
  p.destroy()
  game.players = game.players.filter(q => q !== p)
  for (const pk of game.pumpkins) if (pk.owner === p) pk.owner = null
  const isMine = body => { const ud = body.getUserData(); return ud && ud.player === p }
  game.hazardHits = game.hazardHits.filter(h => !isMine(h.body))
  game.contacts = game.contacts.filter(c => !isMine(c.other))
  if (game.match) game.match.scores[slot] = 0
}

// Someone joins: right away outside a match, otherwise at the start of the next round.
export function queuePlayer(game, slot) {
  if (!game.match) addPlayer(game, slot)
  else if (!game.joining.includes(slot) && !playerInSlot(game, slot)) game.joining.push(slot)
}

// Practice: n dummies in slots 1..n.
export function setDummies(game, n) {
  for (const p of game.players.filter(p => p.isDummy)) removePlayer(game, p.index)
  for (let slot = 1; slot <= n && slot < MAX_PLAYERS; slot++) if (!playerInSlot(game, slot)) addPlayer(game, slot, { dummy: true })
}

// Swap the level: platforms, pitchforks, moving platforms, cannons, patches and spawn points (bales come with resetRound).
export function loadMap(game, id) {
  if (!MAPS[id]) id = 'patch'
  const map = MAPS[id]
  for (const body of game.mapBodies) game.world.destroyBody(body)
  game.mapBodies = map.platforms.map(p => {
    const body = game.world.createBody({ type: 'static', position: new Vec2(p.x, p.y) })
    body.createFixture(new planck.Box(p.w / 2, p.h / 2), { friction: 0.8 })
    body.setUserData({ kind: 'platform', ...p })
    return body
  })
  for (const sp of map.spikes) game.mapBodies.push(buildPitchforks(game, sp))
  game.movers = map.movers.map(def => ({ def, body: buildMover(game, def) }))
  game.mapBodies.push(...game.movers.map(m => m.body))
  const cannons = map.cannons || []
  game.cannons = cannons.map(def => ({ def, timer: def.delay, frozenTimer: 0 }))
  game.mapBodies.push(...cannons.map(def => buildCannon(game, def)))
  game.map = id
  game.patches = createPatches(map)
  const spots = dealSpawns(game, map.spawns)   // (a random spot each: see spawns.js)
  game.players.forEach((p, i) => { p.spawn = spots[i] })
}

export const currentMap = game => mapDef(game.map)

// Fresh start: (the chosen map), everyone back at their spawn with empty hands, bales rebuilt,
// patches almost ripe.
export function resetRound(game) {
  if (game.map !== game.mapChoice) loadMap(game, game.mapChoice)
  for (const pk of game.pumpkins) game.world.destroyBody(pk.body)
  game.pumpkins = []
  game.holes = []
  game.strikes = []
  game.ice = []
  game.goo = []
  game.fire = []
  clearTraps(game)
  clearStickies(game)
  resetBales(game)
  resetPlanks(game, currentMap(game))
  game.roundTime = 0
  game.moverTime = 0
  for (const m of game.movers) { m.body.setTransform(new Vec2(m.def.x, m.def.y), 0); m.body.setLinearVelocity(new Vec2(0, 0)) }
  resetCannons(game)
  for (const p of game.players) p.respawn(game)
  movePatches(game)
  resetPatches(game)
}

export function stepGame(game, inputs) {
  game.time += CONFIG.dt                  // real time (also the network clock)
  const dt = CONFIG.dt * game.timeScale   // game time (slower during slow motion)
  game.roundTime += dt
  // being carried to the next map: you can aim but not move or attack
  if (game.transition) inputs = inputs.map(i => ({ ...emptyInput(), aimX: i.aimX, aimY: i.aimY }))
  for (const p of game.players) p.update(inputs[p.index] || emptyInput(), dt, game)   // (inputs by slot)
  updateTransition(game, CONFIG.dt)
  updateMovers(game, dt)
  updateCannons(game, dt)
  updateBlackHoles(game, dt)
  updateAirstrikes(game, dt)
  game.world.step(dt, 10, 8)
  movePatches(game)   // (the ones riding moving platforms and planks)
  handlePumpkinContacts(game)
  updatePumpkins(game, dt)
  updateTraps(game, dt)
  updateStickies(game, dt)
  updateHazards(game, dt)
  updateFire(game, dt)
  updateBales(game, dt)
  updatePlanks(game)
  updateCoats(game, dt)
  updatePatches(game, dt)
  for (const p of game.players) p.checkDeath(dt, game)
  updateMatch(game, CONFIG.dt)
}
