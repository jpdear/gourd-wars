// PLANKS & CHAINS — a map piece: wooden planks that gravity acts on (real physics bodies, like hay bales),
// held up by iron chains hanging from hooks. A plank with no chains falls when the round starts; one chain
// and it swings and tips like a hinge; two or more and it's a hanging bridge that sways and tilts under
// whoever's on it (their weight presses on it: see Player.update's hover spring). Planks never break; they
// push whatever they hit (no damage), and fall off the map if nothing's under them. Their tops are floors:
// ice, goo and fire patches coat them (see coatFloor in level.js), Chompers and Landmines plant on them.
//
// A chain is made of real links (small bodies on hinges), so it swings, goes slack and drapes. Thrown gourds
// hit its links (players go right through them); gourds, punches and blasts wear it down, and after
// CONFIG.planks.chainHealth worth it snaps at the link that took the last hit, leaving two dangling pieces
// (one from the hook, one trailing off the plank); what's left can be cut again. A Buzzsaw cuts one in a single
// go and flies on.
// Once one's cut, players in the air who touch one of its loose ends grab it and hang on (see grabChain /
// letGoChain in player.js) until they jump off, or the chain's cut between their hand and what it hangs from;
// whole chains can't be grabbed.
//
// In a map (see builtin.js): planks [{ x, y, w, h }] (where it starts, level) and chains [{ plank (its
// index), ax, ay (where on the plank, from its middle), hx, hy (the hook: on a platform or wall, or
// floating) }]. A chain's length is the distance from its hook to the plank as placed: always taut.
//
// game.planks: [{ id (its index in the map), def, body, gone (fell off the map) }]
// game.chains: [{ id (its index in the map), def, plank, hook (a static body, no shape), links ([body],
//   from the hook down), len (each link's), joins ([joint | null]: joins[0] holds link 0 to the hook,
//   joins[i] link i to link i - 1, joins[n] the plank to the last link; null once cut), rope (a rope joint
//   from the hook to the plank, so a heavy plank doesn't stretch the links; gone once cut), hp (to the next cut:
//   it starts over after each), broken (cut at least once) }]
// A link's user data: { kind: 'chain', chain, index }.
//
//   resetPlanks(game, map)                 build every plank and chain afresh (a new round)
//   updatePlanks(game)                     planks falling off the map
//   (hanging on a chain: Player.updateHang / grabChain / letGoChain in player.js)
//   damageChain(game, chain, index, amount, at)   wear a chain down (at: where it was hit)
//   cutChain(game, chain, index, at)       snap it at that link right away (a Buzzsaw)
//   blastPlanks(game, x, y, radius, damage, push)   a blast: chains in reach take damage, everything is pushed
//   chainAt(game, point, pad)              the link (if any) within pad of point: { chain, index }
//   findGrip(game, points, reach)          the loose end of a cut chain a player could grab
//   plankSnapshot(game)                    what the screen gets
//   restingPlanks(def)                     the same, for a map at rest (the editor, a map being panned away from)
//   hookMounted(platforms, x, y), chainStart(plank, chain)

import * as planck from 'planck'
import { Vec2 } from 'planck'
import { CONFIG } from '../config.js'
import { distToSegment, r3 } from '../util/math.js'

// Collision categories: players are PLAYER_BIT (see player.js) and chain links don't touch them (you
// grab a chain instead of bumping into it). Everything else is the default (1).
export const PLAYER_BIT = 0x0002
const CHAIN_BIT = 0x0004
const MAX_LINKS = 48   // a long chain gets longer links instead of more of them

// Each plank and its chains share a collision group, so a chain never snags on its own plank (or on its
// own links: they're jointed). Players use -1 .. -4 (see Player).
const plankGroup = i => -(20 + i)

// Where a chain starts on its plank as placed (world).
export const chainStart = (pl, c) => ({ x: pl.x + c.ax, y: pl.y + c.ay })

// Is a hook at (x, y) on a platform or wall (drawn as a bracket on it), or floating (a ring in the air)?
export function hookMounted(platforms, x, y) {
  return platforms.some(p => Math.abs(x - p.x) <= p.w / 2 + 0.05 && Math.abs(y - p.y) <= p.h / 2 + 0.05)
}

// (map: the map being played)
export function resetPlanks(game, map) {
  for (const pl of game.players) pl.letGoChain()   // (their joints go with the links)
  for (const c of game.chains || []) {
    for (const link of c.links) game.world.destroyBody(link)
    game.world.destroyBody(c.hook)
  }
  for (const p of game.planks || []) if (!p.gone) game.world.destroyBody(p.body)
  game.planks = (map.planks || []).map((def, id) => buildPlank(game, def, id))
  game.chains = (map.chains || []).flatMap((def, id) => {
    const plank = game.planks[def.plank]
    return plank ? [buildChain(game, def, id, plank)] : []
  })
}

function buildPlank(game, def, id) {
  const P = CONFIG.planks
  const body = game.world.createBody({ type: 'dynamic', position: new Vec2(def.x, def.y), angularDamping: P.angularDamping, linearDamping: P.linearDamping })
  body.createFixture(new planck.Box(def.w / 2, def.h / 2), { density: P.density, friction: P.friction, filterGroupIndex: plankGroup(id) })
  const plank = { id, def, body, gone: false }
  // (a platform as far as everything else goes: you stand on it, slide down its ends, traps plant on it)
  body.setUserData({ kind: 'platform', plank, x: def.x, y: def.y, w: def.w, h: def.h })
  return plank
}

function buildChain(game, def, id, plank) {
  const P = CONFIG.planks
  const hookAt = new Vec2(def.hx, def.hy), end = chainStart(plank.def, def)
  const dx = end.x - hookAt.x, dy = end.y - hookAt.y, length = Math.max(0.05, Math.hypot(dx, dy))
  const n = Math.max(1, Math.min(MAX_LINKS, Math.round(length / P.link)))
  const len = length / n
  const angle = Math.atan2(dy, dx) + Math.PI / 2   // (each link's +y points back up the chain, toward the hook)
  const hook = game.world.createBody({ type: 'static', position: hookAt })
  const chain = { id, def, plank, hook, links: [], len, joins: [], rope: null, hp: P.chainHealth, broken: false }
  const fixture = { density: P.linkDensity, friction: 0.4, filterGroupIndex: plankGroup(def.plank), filterCategoryBits: CHAIN_BIT, filterMaskBits: 0xFFFF & ~PLAYER_BIT }
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n
    const body = game.world.createBody({ type: 'dynamic', position: new Vec2(hookAt.x + dx * k, hookAt.y + dy * k), angle, angularDamping: 0.6, linearDamping: 0.3 })
    body.createFixture(new planck.Box(P.linkWidth / 2, len / 2), fixture)
    body.setUserData({ kind: 'chain', chain, index: i })
    const above = i ? chain.links[i - 1] : hook
    chain.joins.push(game.world.createJoint(new planck.RevoluteJoint({}, above, body, new Vec2(hookAt.x + dx * i / n, hookAt.y + dy * i / n))))
    chain.links.push(body)
  }
  chain.joins.push(game.world.createJoint(new planck.RevoluteJoint({}, chain.links[n - 1], plank.body, new Vec2(end.x, end.y))))
  chain.rope = game.world.createJoint(new planck.RopeJoint({
    localAnchorA: new Vec2(0, 0), localAnchorB: plank.body.getLocalPoint(new Vec2(end.x, end.y)), maxLength: length,
  }, hook, plank.body))
  return chain
}

// A link's two ends (world): [top (toward the hook), bottom].
const linkEnds = (chain, body) => [body.getWorldPoint(new Vec2(0, chain.len / 2)), body.getWorldPoint(new Vec2(0, -chain.len / 2))]

// Planks that fell off the map are gone (and their fire, ice and goo with them: see updateCoats).
export function updatePlanks(game) {
  for (const p of game.planks) {
    if (p.gone || p.body.getPosition().y > CONFIG.killY) continue
    for (const c of game.chains) if (c.plank === p) { c.joins[c.links.length] = null; dropRope(game, c) }   // (destroyed with the body)
    for (const pl of game.players) if (pl.hang?.ropeOn === p.body) pl.dropHangRope()   // (anyone hanging off its chain: just the links now)
    game.world.destroyBody(p.body)
    p.gone = true
  }
}

function dropRope(game, chain) {
  if (chain.rope) game.world.destroyJoint(chain.rope)
  chain.rope = null
}

// A chain's pieces (cut apart wherever a join is gone), from the hook down: { from, to (its first and last link),
// anchor ('hook', 'plank' or null: what it hangs from; a whole chain hangs from both, a piece cut loose at both
// ends from neither) }.
function pieces(chain) {
  const n = chain.links.length, out = []
  for (let i = 0; i < n;) {
    let j = i
    while (j + 1 < n && chain.joins[j + 1]) j++
    const top = i === 0 && chain.joins[0], bottom = j === n - 1 && chain.joins[n] && !chain.plank.gone
    out.push({ from: i, to: j, anchor: top && bottom ? 'both' : top ? 'hook' : bottom ? 'plank' : null })
    i = j + 1
  }
  return out
}

// A cut chain's loose ends, the only places a player can grab it: the bottom of a piece hanging from the hook,
// the top of one trailing off the plank. (A whole chain has none; a piece cut loose at both ends is falling.)
// Each: { index (its link), end (+1 its top, -1 its bottom), anchor (the body that piece hangs from), local (where
// on it), length (from there along the chain to the loose end) }.
function looseEnds(chain) {
  const n = chain.links.length, ends = []
  for (const pc of pieces(chain)) {
    if (pc.anchor === 'hook') ends.push({ index: pc.to, end: -1, anchor: chain.hook, local: new Vec2(0, 0), length: (pc.to + 1) * chain.len })
    if (pc.anchor === 'plank') {
      const at = chainStart(chain.plank.def, chain.def), local = new Vec2(at.x - chain.plank.def.x, at.y - chain.plank.def.y)
      ends.push({ index: pc.from, end: 1, anchor: chain.plank.body, local, length: (n - pc.from) * chain.len })
    }
  }
  return ends
}

// Is link `index` still on a piece hanging from `anchor` (a body: the hook or the plank)?
export function stillHangs(chain, index, anchor) {
  const pc = pieces(chain).find(q => index >= q.from && index <= q.to)
  const on = { hook: chain.hook, plank: chain.plank.body }
  return !!pc && (pc.anchor === 'both' ? anchor === on.hook || anchor === on.plank : on[pc.anchor] === anchor)
}

// Wear a chain down; when it runs out it snaps there, and starts over (a piece can be cut again, further up).
export function damageChain(game, chain, index, amount, at) {
  chain.hp -= amount
  game.events.push({ type: 'clank', x: r3(at.x), y: r3(at.y) })
  if (chain.hp <= 0) cutChain(game, chain, index, at)
}

// Snap the chain at link `index`: at whichever of its ends is nearer to where it was hit (if that's already cut,
// nothing more happens). Anyone hanging on a piece this cuts off from what it hung from lets go.
export function cutChain(game, chain, index, at) {
  const [top, bottom] = linkEnds(chain, chain.links[index])
  const k = Math.hypot(at.x - top.x, at.y - top.y) <= Math.hypot(at.x - bottom.x, at.y - bottom.y) ? index : index + 1
  if (!chain.joins[k]) return
  game.world.destroyJoint(chain.joins[k])
  chain.joins[k] = null
  chain.broken = true
  chain.hp = CONFIG.planks.chainHealth   // (what's left takes as much again to cut)
  dropRope(game, chain)
  for (const pl of game.players) if (pl.hang?.chain === chain && !stillHangs(chain, pl.hang.index, pl.hang.ropeOn)) pl.letGoChain(true)
  const p = k < chain.links.length ? top : bottom
  game.events.push({ type: 'chainsnap', x: r3(p.x), y: r3(p.y) })
}

// The link nearest `point` within `pad` of its middle line (and its thickness): { chain, index, d } or null.
export function chainAt(game, point, pad) {
  let best = null
  for (const chain of game.chains) {
    chain.links.forEach((body, index) => {
      const [a, b] = linkEnds(chain, body)
      const d = distToSegment(point, a, b)
      if (d < CONFIG.planks.linkWidth / 2 + pad && (!best || d < best.d)) best = { chain, index, d }
    })
  }
  return best
}

// A loose end a player could grab (see looseEnds): the nearest to any of `points` within `reach`.
// { chain, index, body (its link), local (the very end, in the link's frame), rope ({ body, local, length }: what
// that piece hangs from, so the player's weight hangs on it instead of stretching the links) } or null.
export function findGrip(game, points, reach) {
  let best = null
  for (const chain of game.chains) {
    if (!chain.broken) continue   // (whole chains can't be grabbed)
    for (const e of looseEnds(chain)) {
      const body = chain.links[e.index], local = new Vec2(0, e.end * chain.len / 2), tip = body.getWorldPoint(local)
      for (const p of points) {
        const d = Math.hypot(p.x - tip.x, p.y - tip.y)
        if (d < reach && (!best || d < best.d)) best = { d, chain, index: e.index, body, local: { x: local.x, y: local.y }, rope: { body: e.anchor, local: e.local, length: e.length } }
      }
    }
  }
  return best
}

// A blast at (x, y): chains in reach take damage (more the closer their nearest link is), and planks and
// links are pushed straight out from it, harder the closer they are (push: m/s at the center).
export function blastPlanks(game, x, y, radius, damage, push) {
  const away = pos => {
    const dx = pos.x - x, dy = pos.y - y, d = Math.hypot(dx, dy)
    return { f: 1 - d / radius, dx: d > 0.01 ? dx / d : 0, dy: d > 0.01 ? dy / d : 1 }
  }
  const shove = (body, a) => { const m = body.getMass() * push * a.f; body.applyLinearImpulse(new Vec2(a.dx * m, a.dy * m), body.getWorldCenter(), true) }
  for (const chain of game.chains) {
    let near = null
    chain.links.forEach((body, index) => {
      const a = away(body.getPosition())
      if (a.f <= 0) return
      shove(body, a)
      if (!near || a.f > near.f) near = { f: a.f, index, at: body.getPosition() }
    })
    if (near) damageChain(game, chain, near.index, damage * near.f * CONFIG.planks.chainBlastMultiplier, near.at)
  }
  for (const p of game.planks) {
    if (p.gone) continue
    const a = away(p.body.getPosition())
    if (a.f > 0) shove(p.body, a)
  }
}

// --- what the screen gets (see snapshot.js) ---

// Planks: { id, x, y, angle }. Chains, in pieces (a cut chain is two): { id ('chain.firstLink'), pts ([x, y,
// x, y, ...]: from the top of its first link down through each link's bottom end) }.
export function plankSnapshot(game) {
  const planks = game.planks.filter(p => !p.gone).map(p => {
    const pos = p.body.getPosition()
    return { id: p.id, x: r3(pos.x), y: r3(pos.y), angle: r3(p.body.getAngle()) }
  })
  const chains = []
  for (const chain of game.chains) {
    let piece = null
    chain.links.forEach((body, i) => {
      if (!piece || !chain.joins[i]) {
        piece = { id: chain.id + '.' + i, pts: [] }
        const top = body.getWorldPoint(new Vec2(0, chain.len / 2))
        piece.pts.push(r3(top.x), r3(top.y))
        chains.push(piece)
      }
      const bottom = body.getWorldPoint(new Vec2(0, -chain.len / 2))
      piece.pts.push(r3(bottom.x), r3(bottom.y))
    })
  }
  return { planks, chains: chains.filter(c => c.pts.some((v, i) => i % 2 && v > CONFIG.killY)) }   // (pieces that fell off the map: gone)
}

// The same, for a map at rest (the map editor; a map being panned away from): planks where they start,
// chains straight from their hooks.
export function restingPlanks(def) {
  const planks = (def.planks || []).map((p, id) => ({ id, x: p.x, y: p.y, angle: 0 }))
  const chains = (def.chains || []).flatMap((c, id) => {
    const p = def.planks?.[c.plank]
    if (!p) return []
    const end = chainStart(p, c), n = Math.max(1, Math.min(MAX_LINKS, Math.round(Math.hypot(end.x - c.hx, end.y - c.hy) / CONFIG.planks.link)))
    return [{ id: id + '.0', pts: Array.from({ length: n + 1 }, (_, i) => [c.hx + (end.x - c.hx) * i / n, c.hy + (end.y - c.hy) * i / n]).flat() }]   // (link by link)
  })
  return { planks, chains }
}
