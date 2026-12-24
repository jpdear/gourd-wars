import { expect, it } from 'vitest'
import { Vec2 } from 'planck'
import { CONFIG } from '../src/config.js'
import { createGame, resetRound, setDummies, stepGame } from '../src/game/game.js'
import { emptyInput } from '../src/game/input.js'
import { coatAt } from '../src/game/level.js'
import { chainAt, damageChain } from '../src/game/planks.js'
import { explode, freezeBlast } from '../src/game/powers.js'
import { spawnPumpkin } from '../src/game/pumpkins.js'
import { PUMPKIN_TYPES } from '../src/game/pumpkinTypes.js'
import { makeSnapshot } from '../src/game/snapshot.js'
import { MAPS } from '../src/maps/builtin.js'
import { sanitizeMap } from '../src/maps/mapData.js'
import { THEMES } from '../src/maps/themes.js'
import { packSnapshot, unpackSnapshot } from '../src/net/protocol.js'

// A ground (x 0..24, top 1.5) with: a two-chain bridge, a plank on one chain (in the middle), a plank with
// no chains over the ground, and one with no chains off the end of it.
MAPS.__planks = {
  name: 'Plank test', theme: THEMES.plain,
  platforms: [{ x: 12, y: 1, w: 24, h: 1 }],
  spawns: [{ x: 2, y: 1.5 }, { x: 4, y: 1.5 }, { x: 6, y: 1.5 }, { x: 22, y: 1.5 }],
  patches: [], bales: [], spikes: [], fires: [], movers: [], cannons: [],
  planks: [{ x: 16, y: 6, w: 4, h: 0.3 }, { x: 8, y: 7, w: 3, h: 0.3 }, { x: 20, y: 5, w: 2, h: 0.3 }, { x: 29, y: 5, w: 2, h: 0.3 }],
  chains: [
    { plank: 0, ax: -1.7, ay: 0.15, hx: 14.3, hy: 10 },
    { plank: 0, ax: 1.7, ay: 0.15, hx: 17.7, hy: 10 },
    { plank: 1, ax: 0, ay: 0.15, hx: 8, hy: 11 },
  ],
}

const steps = (game, n, input = emptyInput()) => { for (let i = 0; i < n; i++) stepGame(game, [input]) }
function setup() {
  const game = createGame({ spawnsBySlot: true })
  setDummies(game, 0)
  game.mapChoice = '__planks'
  resetRound(game)
  const me = game.players[0]
  me.moveBy(0.5 - me.torso.getPosition().x, 0)   // (out of the way)
  return { game, me, bridge: game.planks[0], swing: game.planks[1] }
}
const at = body => body.getPosition()
// a ripe Classic flying into a chain's link (index), from the left, thrown as hard as it goes
const shoot = (game, chain, index, type = 'classic') => {
  const p = at(chain.links[index])
  return spawnPumpkin(game, type, new Vec2(p.x - 1, p.y), new Vec2(CONFIG.throw.maxSpeed, 0), null)
}

it('chains hold their planks up where they were placed; a plank with none falls, onto the ground or off the map', () => {
  const { game, bridge, swing } = setup()
  steps(game, 120)
  expect(at(bridge.body).y).toBeCloseTo(6, 1)
  expect(at(swing.body).y).toBeCloseTo(7, 1)
  expect(bridge.body.getAngle()).toBeCloseTo(0, 2)
  expect(at(game.planks[2].body).y).toBeCloseTo(1.65, 1)   // (lying on the ground)
  steps(game, 60)
  expect(game.planks[3].gone).toBe(true)                   // (fell past the bottom of the map)
  expect(makeSnapshot(game).planks.map(p => p.id)).toEqual([0, 1, 2])
})

it('two ripe Classic hits snap a chain at the link they hit, and the bridge drops on that side', () => {
  const { game, bridge } = setup()
  const chain = game.chains[0]
  shoot(game, chain, 8)
  steps(game, 10)
  expect(chain.broken).toBe(false)
  expect(chain.hp).toBeLessThan(CONFIG.planks.chainHealth)
  shoot(game, chain, 8)
  let snapped = false
  for (let i = 0; i < 10; i++) { steps(game, 1); snapped ||= game.events.some(e => e.type === 'chainsnap') }
  expect(chain.broken).toBe(true)
  expect(snapped).toBe(true)
  expect(chain.joins.filter(j => !j)).toHaveLength(1)   // (two pieces)
  steps(game, 60)
  expect(bridge.body.getAngle()).toBeGreaterThan(0.5)   // (its left end hangs down now: turned counterclockwise)
  const pieces = makeSnapshot(game).chains.filter(c => c.id.startsWith('0.'))
  expect(pieces).toHaveLength(2)
})

it('a Buzzsaw cuts a chain in one go and flies on', () => {
  const { game } = setup()
  const chain = game.chains[2]
  const saw = shoot(game, chain, 6, 'buzzsaw')
  steps(game, 8)
  expect(chain.broken).toBe(true)
  expect(saw.broken).toBe(false)
  expect(at(saw.body).x).toBeGreaterThan(at(chain.links[6]).x + 0.5)
})

it('a close blast snaps a chain; punches wear one down', () => {
  const { game } = setup()
  const chain = game.chains[2], p = at(chain.links[5])
  explode(game, p.x + 0.3, p.y, PUMPKIN_TYPES.boom.blast, 1)
  expect(chain.broken).toBe(true)
  const other = game.chains[1]
  for (let i = 0; i < 4; i++) damageChain(game, other, 3, CONFIG.punch.damage * CONFIG.planks.chainPunchMultiplier, at(other.links[3]))
  expect(other.broken).toBe(false)
  damageChain(game, other, 3, CONFIG.punch.damage * CONFIG.planks.chainPunchMultiplier, at(other.links[3]))
  expect(other.broken).toBe(true)
})

// Put the player in the air with their hand (grip point) just by (x, y).
const reachFor = (me, x, y) => { const g = me.gripPoint(); me.moveBy(x - 0.1 - g.x, y - g.y); me.setVelocity(0, 0) }
// Where a cut chain's first cut is (between link k - 1 and k), and the loose end of the piece left on the hook.
const firstCut = chain => chain.joins.indexOf(null)
const hookPieceEnd = chain => chain.links[firstCut(chain) - 1].getWorldPoint(new Vec2(0, -chain.len / 2))
// The single chain (over x 8) cut low down (link 12: a 3 m piece left hanging), and a moment to settle: { chain, tip (the hook piece's loose end) }
function cutSwing(game) {
  const chain = game.chains[2]
  damageChain(game, chain, 12, 999, at(chain.links[12]))
  steps(game, 90)
  const tip = hookPieceEnd(chain)
  return { chain, tip: { x: tip.x, y: tip.y } }
}

it('a whole chain can\'t be grabbed: players go right through it', () => {
  const { game, me } = setup()
  const link = at(game.chains[2].links[6])
  reachFor(me, link.x, link.y)
  steps(game, 5)
  expect(me.hang).toBe(null)
})

it('only a cut chain\'s loose end can be grabbed: hang on, swing, jump lets go with a hop', () => {
  const { game, me } = setup()
  const { chain, tip } = cutSwing(game)
  const middle = at(chain.links[2])
  reachFor(me, middle.x, middle.y)   // (its middle: no)
  steps(game, 3)
  expect(me.hang).toBe(null)
  reachFor(me, tip.x, tip.y)         // (its end: yes)
  steps(game, 3)
  expect(me.hang).not.toBe(null)
  expect(me.hang.chain).toBe(chain)
  steps(game, 45, { ...emptyInput(), right: true })   // pumping the swing
  expect(me.hang).not.toBe(null)
  expect(hookPieceEnd(chain).x - 8).toBeGreaterThan(0.1)
  expect(Math.hypot(at(me.torso).x - 8, at(me.torso).y - 11)).toBeLessThan(firstCut(chain) * chain.len + 1.2)   // (the rope holds our weight: the links don't stretch)
  const vy = me.torso.getLinearVelocity().y
  steps(game, 1, { ...emptyInput(), jump: true })
  expect(me.hang).toBe(null)
  expect(me.torso.getLinearVelocity().y).toBeGreaterThan(vy + 3)
  steps(game, 5)
  expect(me.hang).toBe(null)   // (not straight back on: a moment before you can grab again)
})

it('your feet on a floor don\'t make you let go: swinging into a ledge, you stay on', () => {
  MAPS.__ledge = { ...MAPS.__planks, platforms: [{ x: 12, y: 1, w: 24, h: 1 }, { x: 12.3, y: 2.25, w: 1.2, h: 0.7 }],
    planks: [{ x: 10, y: 3, w: 2, h: 0.3 }], chains: [{ plank: 0, ax: 0, ay: 0.15, hx: 10, hy: 7.5 }] }
  const game = createGame({ spawnsBySlot: true })
  setDummies(game, 0)
  game.mapChoice = '__ledge'
  resetRound(game)
  const me = game.players[0], chain = game.chains[0]
  damageChain(game, chain, 13, 999, at(chain.links[13]))
  steps(game, 90)
  const tip = hookPieceEnd(chain)
  reachFor(me, tip.x, tip.y)
  steps(game, 2)
  expect(me.hang).not.toBe(null)
  let footDown = false
  for (let i = 0; i < 90; i++) {
    stepGame(game, [{ ...emptyInput(), right: true }])   // swinging toward the ledge
    footDown ||= me.feetDown()
  }
  expect(footDown).toBe(true)   // (a foot came down on the ledge...)
  expect(me.hang).not.toBe(null)   // (...and we're still on)
})

it('nothing knocks you off a chain (hits, crouching, swinging into things, the floor): only jumping, or a cut between your hand and the hook', () => {
  const { game, me } = setup()
  const { chain, tip } = cutSwing(game)
  reachFor(me, tip.x, tip.y)
  steps(game, 3)
  expect(me.hang).not.toBe(null)
  me.takeHit(game, 5, 0.5, at(me.torso))
  me.stun(0.5)
  steps(game, 10, { ...emptyInput(), crouch: true })
  expect(me.hang).not.toBe(null)
  damageChain(game, chain, 1, 999, at(chain.links[1]))   // cut further up, between the hand and the hook
  expect(me.hang).toBe(null)
})

it('a cut below your hand (on the plank\'s piece, past where you hang from) doesn\'t drop you; a cut piece can be cut again', () => {
  const { game, me } = setup()
  const { chain, tip } = cutSwing(game)
  reachFor(me, tip.x, tip.y)
  steps(game, 3)
  expect(me.hang).not.toBe(null)
  const n = chain.links.length
  damageChain(game, chain, n - 1, 999, at(chain.links[n - 1]))   // the plank's piece, cut again
  expect(chain.joins.filter(j => !j).length).toBe(2)
  expect(me.hang).not.toBe(null)
})

it('standing on one end of a plank on one chain tips it', () => {
  const { game, me, swing } = setup()
  me.moveBy(9.1 - at(me.torso).x, 7.15 + CONFIG.player.hoverHeight + 0.35 - at(me.torso).y)
  steps(game, 30)
  expect(swing.body.getAngle()).toBeLessThan(-0.15)   // (right end down)
})

it("an Ice Bomb ices a plank's top (riding along with it), and the snapshot says which plank", () => {
  const { game, bridge } = setup()
  freezeBlast(game, 16, 6.5, PUMPKIN_TYPES.icebomb.chill, 1)
  const z = game.ice.find(q => q.plank === bridge)
  expect(z).toBeTruthy()
  expect(coatAt(game, 'ice', 16, 6.16)).toBe(z)
  const snap = makeSnapshot(game)
  expect(snap.ice.find(q => q.on === 0)).toBeTruthy()
})

it('maps keep their planks and chains clean; snapshots pack and unpack them', () => {
  const def = sanitizeMap({
    name: 'x', platforms: [], spawns: [],
    planks: [{ x: 5, y: 5, w: 2, h: 0.3 }],
    chains: [{ plank: 0, ax: 9, ay: 0.15, hx: 5, hy: 9 }, { plank: 3, ax: 0, ay: 0, hx: 1, hy: 1 }, { plank: 'a' }],
  })
  expect(def.chains).toHaveLength(1)
  expect(def.chains[0].ax).toBe(1)   // (kept on the plank)
  const { game } = setup()
  steps(game, 2)
  const snap = makeSnapshot(game), back = unpackSnapshot(JSON.parse(JSON.stringify(packSnapshot(snap))))
  expect(back.planks).toEqual(snap.planks)
  expect(back.chains).toEqual(snap.chains)
  expect(chainAt(game, at(game.chains[0].links[3]), 0.05).chain).toBe(game.chains[0])
})
