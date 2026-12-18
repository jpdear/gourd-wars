// LEVEL PIECES — hay bales and hazards (pitchforks, bonfires) and moving platforms
// Hazards aren't physics bodies; each step we just check what overlaps them.

import * as planck from 'planck'
import { Vec2 } from 'planck'
import { BODY, CONFIG } from '../config.js'
import { currentMap } from './game.js'
import { breakPumpkin } from './pumpkins.js'
import { PUMPKIN_TYPES } from './pumpkinTypes.js'
import { ease } from './transition.js'
import { lerp, r3 } from '../util/math.js'

export const BALE = { w: 1.0, h: 0.8, density: 7, friction: 0.45 }   // ~5.6 kg: slides along at about half walking speed when pushed

// Where something coming in from the sky at x starts falling (its center; r: how far it reaches up
// from there): just above the screen, or, if the map has a roof there (anything solid along the top
// edge of the screen and wider than it's tall, like the barn's ceiling, not its walls), just under it,
// so it comes in under the roof instead of landing on it.
export function skyDrop(game, x, r) {
  const top = skyCeiling(game, x)
  return top < CONFIG.view.h ? top - r - 0.05 : top + r + 0.5
}

// How high the open sky goes at x: the top of the screen, or the underside of the roof there.
export function skyCeiling(game, x) {
  const top = CONFIG.view.h
  const roofs = currentMap(game).platforms.filter(p => p.y + p.h / 2 >= top - 0.01 && p.w > p.h && Math.abs(x - p.x) < p.w / 2)
  return roofs.length ? Math.min(...roofs.map(p => p.y - p.h / 2)) : top
}

export function resetBales(game) {
  for (const b of game.bales) game.world.destroyBody(b.body)
  game.bales = []
  for (const def of currentMap(game).bales) spawnBale(game, def.x, def.y + BALE.h / 2)
}

function spawnBale(game, x, y) {
  const body = game.world.createBody({ type: 'dynamic', position: new Vec2(x, y), angularDamping: 0.5 })
  body.createFixture(new planck.Box(BALE.w / 2, BALE.h / 2), { density: BALE.density, friction: BALE.friction })
  const bale = {
    id: game.nextBaleId++, body, hp: CONFIG.level.baleHealth, maxHp: CONFIG.level.baleHealth, broken: false,
    frozenTimer: 0,   // Frost: slippery ice block
    stickyTimer: 0,   // Splat Pie (or a Sticky Bomb's burst): glues whoever touches it
    gooKind: 'pie',   // ...whose goo it is (its color: see STATUS.goos)
    burnTimer: 0,     // on fire: s until it burns away (see fire.js)
    floatTimer: 0,    // Balloon: floating up
  }
  body.setUserData({ kind: 'bale', bale })
  game.bales.push(bale)
  return bale
}

// A pumpkin hit shoves a bale with the same push it would give a player, so heavier bales move less.
const PLAYER_MASS = 2.2
export function shoveBale(bale, dir, speed) {
  const m = PLAYER_MASS * speed
  bale.body.applyLinearImpulse(new Vec2(dir.x * m, dir.y * m), bale.body.getWorldCenter(), true)
}

// Frost: no friction for a while, so it slides a long way.
// FLOOR COATINGS: stretches of platform top coated for a while, by kind: an Ice Bomb's `ice` (slippery: see
// Player.onIce) and a Sticky Bomb's `goo` (glues whoever stands in it, till it dries).
// game.ice, game.goo: [{ id, x0, x1, y (the top), timer (s left), plank? }]. On a hanging plank (plank: it, see
// planks.js) x0, x1 and y are in the plank's own frame (from its middle), so the coating rides along with it.
//   coatFloor(game, kind, x, y, radius, seconds)   the tops of the map's platforms (and walls, and planks) within radius of (x, y)
//   coatAt(game, kind, x, y)                       the stretch of that kind at (x, y) (feet on it), or null
//   coatPoint(z, x, y)                             (x, y) in the stretch's own frame (the world's, or its plank's)
const COAT_IDS = { ice: 'nextIceId', goo: 'nextGooId', fire: 'nextFireId' }   // (where each kind's next id comes from; fire: a Fire Gourd's patches, see fire.js)
export function coatFloor(game, kind, x, y, radius, seconds) {
  for (const p of currentMap(game).platforms) {
    const top = p.y + p.h / 2, dy = top - y
    if (Math.abs(dy) > radius) continue
    const half = Math.sqrt(radius * radius - dy * dy)
    const x0 = Math.max(p.x - p.w / 2, x - half), x1 = Math.min(p.x + p.w / 2, x + half)
    if (x1 - x0 > 0.05) game[kind].push({ id: game[COAT_IDS[kind]]++, x0, x1, y: top, timer: seconds })
  }
  for (const plank of game.planks) {   // (the same, along a plank's top, in its own frame)
    if (plank.gone) continue
    const p = plank.body.getLocalPoint(new Vec2(x, y)), top = plank.def.h / 2, dy = top - p.y
    if (Math.abs(dy) > radius) continue
    const half = Math.sqrt(radius * radius - dy * dy)
    const x0 = Math.max(-plank.def.w / 2, p.x - half), x1 = Math.min(plank.def.w / 2, p.x + half)
    if (x1 - x0 > 0.05) game[kind].push({ id: game[COAT_IDS[kind]]++, x0, x1, y: top, timer: seconds, plank })
  }
}
export const coatPoint = (z, x, y) => (z.plank ? z.plank.body.getLocalPoint(new Vec2(x, y)) : { x, y })
export const coatAt = (game, kind, x, y) => game[kind].find(z => { const p = coatPoint(z, x, y); return p.x >= z.x0 && p.x <= z.x1 && Math.abs(p.y - z.y) < 0.3 }) || null
export const onIce = (game, x, y) => !!coatAt(game, 'ice', x, y)
export function updateCoats(game, dt) {
  for (const kind of Object.keys(COAT_IDS)) {
    for (const z of game[kind]) z.timer -= dt
    game[kind] = game[kind].filter(z => z.timer > 0 && !z.plank?.gone)   // (a plank that fell off the map takes its coating with it)
  }
}

export function freezeBale(bale, seconds) {
  bale.frozenTimer = Math.max(bale.frozenTimer, seconds)
  bale.burnTimer = 0   // (it puts out a fire)
  setBaleFriction(bale, 0)
}
function setBaleFriction(bale, friction) {
  bale.body.getFixtureList().setFriction(friction)
  for (let e = bale.body.getContactList(); e; e = e.next) e.contact.resetFriction()   // touching contacts too
}

export function damageBale(game, bale, amount) {
  if (bale.broken) return
  bale.hp -= amount
  if (bale.hp <= 0) breakBale(game, bale, 'straw')
}

// how: 'straw' (smashed), 'burn' (bonfire) or 'swallow' (Black Hole)
export function breakBale(game, bale, how) {
  if (bale.broken) return
  bale.broken = true
  const p = bale.body.getPosition()
  game.events.push({ type: how, x: r3(p.x), y: r3(p.y) })
}

// Whether any part of player pl (its ends) is touching bale b.
export const touchingBale = (game, pl, b) => !pl.out && pl.parts.some(part =>
  [part.body.getWorldPoint(new Vec2(0, part.halfLen)), part.body.getWorldPoint(new Vec2(0, -part.halfLen))].some(pt => baleAt(game, pt, 0.1) === b))

// The bale (if any) at `point`, within `pad` (checked in the bale's own rotated frame).
export function baleAt(game, point, pad) {
  return game.bales.find(b => {
    if (b.broken) return false
    const lp = b.body.getLocalPoint(point)
    return Math.abs(lp.x) < BALE.w / 2 + pad && Math.abs(lp.y) < BALE.h / 2 + pad
  })
}

export function updateBales(game, dt) {
  for (const b of game.bales) {
    if (b.broken) continue
    if (b.body.getPosition().y < CONFIG.killY) { b.broken = true; continue }
    if (b.frozenTimer > 0 && (b.frozenTimer -= dt) <= 0) setBaleFriction(b, BALE.friction)
    if (b.floatTimer > 0) {   // drift up like a floated player
      b.floatTimer -= dt
      const lift = CONFIG.gravity + (1.8 - b.body.getLinearVelocity().y) * 4
      b.body.applyForceToCenter(new Vec2(0, b.body.getMass() * lift), true)
    }
    if (b.stickyTimer > 0) {   // anyone touching the goo gets glued
      b.stickyTimer -= dt
      for (const pl of game.players) {
        if (pl.out) continue
        if (touchingBale(game, pl, b)) pl.glue(PUMPKIN_TYPES.pie.glue, b.gooKind)
      }
    }
    // bonfires burn them (pitchforks and blades break them by touch): they catch fire (burning a while: see
    // fire.js), or with CONFIG.fire.bonfireIgnites off, burn away at once
    for (const [cx, cy] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      if (!inFire(game, b.body.getWorldPoint(new Vec2(cx * BALE.w / 2, cy * BALE.h / 2)), 0)) continue
      if (CONFIG.fire.bonfireIgnites) { if (!(b.burnTimer > 0)) b.burnTimer = CONFIG.fire.baleBurn } else breakBale(game, b, 'burn')
      break
    }
  }
  for (const b of game.bales) if (b.broken) game.world.destroyBody(b.body)
  game.bales = game.bales.filter(b => !b.broken)
}

// Pitchforks are solid: a wooden bar with a row of steel tines. Touching them hurts and bounces you up.
export const TINE = { spacing: 0.24, halfW: 0.06, base: 0.12, tip: 0.55 }
// Where a pitchfork row's tines stand: as many as fit, evenly spaced, centered on the bar.
export function pitchforkTines(sp) {
  const n = Math.max(1, Math.floor(sp.w / TINE.spacing))
  return Array.from({ length: n }, (_, i) => sp.x + (i - (n - 1) / 2) * TINE.spacing)
}
export function buildPitchforks(game, sp) {
  const body = game.world.createBody({ type: 'static' })
  body.createFixture(new planck.Box(sp.w / 2, TINE.base / 2, new Vec2(sp.x, sp.y + TINE.base / 2), 0), { friction: 0.8 })
  for (const x of pitchforkTines(sp)) {
    body.createFixture(new planck.Polygon([new Vec2(x - TINE.halfW, sp.y + TINE.base), new Vec2(x + TINE.halfW, sp.y + TINE.base), new Vec2(x, sp.y + TINE.tip)]), { friction: 0.8 })
  }
  body.setUserData({ kind: 'hazard', hazard: 'spikes' })
  return body
}

// Moving platforms: kinematic boxes that follow their trip exactly. Each step their velocity is set
// to land on the spot where they should be, so whatever stands on them is carried smoothly.
export function buildMover(game, m) {
  const body = game.world.createBody({ type: 'kinematic', position: new Vec2(m.x, m.y) })
  body.createFixture(new planck.Box(m.w / 2, m.h / 2), { friction: 0.8 })
  body.setUserData({ kind: 'platform', mover: true })
  return body
}
// where a mover is t seconds into the round: wait, glide over (easing in and out), wait, glide back
function moverPos(m, t) {
  const travel = Math.hypot(m.x2 - m.x, m.y2 - m.y) / m.speed
  if (travel < 1e-6) return { x: m.x, y: m.y }
  let u = t % (2 * (travel + m.pause)), f
  if (u < m.pause) f = 0
  else if ((u -= m.pause) < travel) f = ease(u / travel)
  else if ((u -= travel) < m.pause) f = 1
  else f = 1 - ease((u - m.pause) / travel)
  return { x: lerp(m.x, m.x2, f), y: lerp(m.y, m.y2, f) }
}
export function updateMovers(game, dt) {
  if (!game.transition) game.moverTime += dt   // (they wait at the start during the pan)
  for (const m of game.movers) {
    const to = moverPos(m.def, game.moverTime), at = m.body.getPosition()
    m.body.setLinearVelocity(new Vec2((to.x - at.x) / dt, (to.y - at.y) / dt))
  }
}

export function recordHazardContact(game, fixture, other) {
  const ud = fixture.getBody().getUserData()
  if (ud && ud.kind === 'hazard') game.hazardHits.push({ body: other.getBody(), hazard: ud.hazard })
}

// Pitchforks: damage (once in a while, however many tines you touch) and a pop up off them. No
// stagger (it'd flop you right back onto them).
function spikePlayer(game, pl) {
  if (pl.out || pl.spikeTimer > 0) return
  const L = CONFIG.level, pos = pl.torso.getPosition()
  pl.spikeTimer = L.spikeCooldown
  pl.takeHit(game, L.spikeDamage, 0, pos)
  if (pl.out) return   // (that knocked them out)
  pl.popUp(L.spikeBounce, 0.25)
  game.events.push({ type: 'hit', x: r3(pos.x), y: r3(pos.y - 0.8) })
}

// Bonfires are just a zone (flames).
const fireBox = f => ({ x0: f.x - f.w / 2, x1: f.x + f.w / 2, y0: f.y, y1: f.y + 0.9 })
const inBox = (b, p, pad) => p.x > b.x0 - pad && p.x < b.x1 + pad && p.y > b.y0 - pad && p.y < b.y1 + pad
export const inFire = (game, p, pad) => currentMap(game).fires.some(f => inBox(fireBox(f), p, pad))

// Whatever touched a pitchfork this step: players get hurt, pumpkins and bales break. Bonfires burn
// players and pop them out.
export function updateHazards(game, dt) {
  for (const pl of game.players) pl.spikeTimer = Math.max(0, pl.spikeTimer - dt)
  for (const { body } of game.hazardHits) {
    const ud = body.getUserData()
    if (!ud) continue
    if (ud.kind === 'player') spikePlayer(game, ud.player)
    else if (ud.kind === 'pumpkin') breakPumpkin(game, ud.pumpkin)
    else if (ud.kind === 'bale') breakBale(game, ud.bale, 'straw')
  }
  game.hazardHits.length = 0

  const L = CONFIG.level
  for (const pl of game.players) {
    if (pl.dead || game.transition) continue   // (being carried across a map: no bonfires)
    pl.hopCooldown = Math.max(0, pl.hopCooldown - dt)
    const burning = pl.parts.some(part => {
      const r = part.name === 'head' ? BODY.headR : part.name === 'torso' ? BODY.torsoHalfW : BODY.limbHalfW
      return [part.body.getWorldPoint(new Vec2(0, part.halfLen)), part.body.getPosition(), part.body.getWorldPoint(new Vec2(0, -part.halfLen))]
        .some(pt => inFire(game, pt, r))
    })
    if (!burning || pl.ko) { pl.fireTimer = 0.2; continue }   // (so the first touch burns right away)
    if (CONFIG.fire.bonfireIgnites) pl.ignite()   // (and they're on fire: see fire.js)
    pl.fireTimer += dt
    const pos = pl.torso.getPosition()
    if (pl.fireTimer >= 0.2) {
      pl.fireTimer -= 0.2
      pl.takeHit(game, L.fireDps * 0.2, 0.6, pos)
      game.events.push({ type: 'burn', x: r3(pos.x), y: r3(pos.y - 0.5), small: true })
    }
    if (pl.hopCooldown <= 0) {   // pop up out of the flames
      pl.popUp(L.fireHop, 0.25)
      pl.hopCooldown = 0.35
    }
  }
}
