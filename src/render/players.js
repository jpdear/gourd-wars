// Drawing the stick figures (from snapshot data), plus what they hold and wear, their contact shadows,
// the Vine reeling them in and their sight. Flat and two-tone shaded (see shading.js).
// Colors: each player's own (from the snapshot, or Colorblind Mode's: gfx.js), PLAYER (palette.js) and the
// map's shade and shadow. Graphics settings (gfx.js): Player Outlines, Sight Dots, and with Colorblind Mode
// on, a shape floating over each player (with a little sign beside it while they're frozen, glued or burning).

import { BODY, CONFIG } from '../config.js'
import { BALE, TINE } from '../game/level.js'
import { boomerangPull } from '../game/powers.js'
import { PUMPKIN_TYPES, throwSpeeds } from '../game/pumpkinTypes.js'
import { PART_NAMES } from '../game/snapshot.js'
import { clock } from './anims.js'
import { DIZZY, PLAYER, STATUS, UI } from './palette.js'
import { flamesLeft, gooLeft } from './endings.js'
import { gfx, playerColor, playerShape, recolor } from './gfx.js'
import { drawBurningPlayer } from './flames.js'
import { drawHeldPumpkin, drawPumpkin } from './pumpkins.js'
import { drawShaded } from './shading.js'
import { LOOKS } from './statusLooks.js'
import { mixHex } from '../util/color.js'
import { lerp } from '../util/math.js'

const PART_HALF_LEN = {
  torso: BODY.torsoLen / 2, head: 0,
  thighL: BODY.legSeg / 2, thighR: BODY.legSeg / 2, shinL: BODY.legSeg / 2, shinR: BODY.legSeg / 2,
  armL: BODY.armSeg / 2, armR: BODY.armSeg / 2, forearmL: BODY.armSeg / 2, forearmR: BODY.armSeg / 2,
}

// Endpoints of a limb from its [x, y, angle]: [topX, topY, bottomX, bottomY]
function partEnds(part, halfLen) {
  const [x, y, a] = part
  const dx = -Math.sin(a) * halfLen, dy = Math.cos(a) * halfLen
  return [x + dx, y + dy, x - dx, y - dy]
}

// Where a snapshot player's front hand is: [x, y]
export function handOf(p) {
  const forearm = PART_NAMES.indexOf(p.facing > 0 ? 'forearmR' : 'forearmL')
  const [, , x, y] = partEnds(p.parts[forearm], PART_HALF_LEN.forearmR)
  return [x, y]
}

// A Vine reeling a player in: pulled taut from their hand to where it stuck, with a knot there.
export function drawGrappleVine(ctx, p, X, Y, s) {
  const [hx, hy] = handOf(p), [ax, ay] = p.grapple
  ctx.strokeStyle = PLAYER.grappleVine
  ctx.lineWidth = 0.05 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(X(hx), Y(hy))
  ctx.lineTo(X(ax), Y(ay))
  ctx.stroke()
  ctx.fillStyle = PUMPKIN_TYPES.vine.color
  ctx.beginPath()
  ctx.arc(X(ax), Y(ay), 0.1 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineCap = 'butt'
}

// What a player (from the snapshot) would throw right now, and how it'd fly: { x0, y0 (where it
// starts), dx, dy (which way), speed, gravity, life (s), radius, color, splitAge?, curve? }, or null.
// (splitAge: a Gourd Cluster, which splits at the top of its arc; its middle piece flies on along it.)
//   a pumpkin   from the hand (a Seed Spitter's: its seeds')
function flightOf(p, aim) {
  const [sx, sy] = partEnds(p.parts[PART_NAMES.indexOf('torso')], PART_HALF_LEN.torso)   // (the shoulders: aimed from there)
  if (p.held) {
    const type = PUMPKIN_TYPES[p.held], flying = type.throwMode === 'spray' ? PUMPKIN_TYPES.seed : type
    const [lo, hi] = throwSpeeds(type), [hx, hy] = handOf(p)
    const d = Math.hypot(aim.x - sx, aim.y - sy) || 1, dx = (aim.x - sx) / d, dy = (aim.y - sy) / d
    return {
      x0: hx + dx * 0.15, y0: hy + dy * 0.15, dx, dy, speed: lerp(lo, hi, p.charge), gravity: CONFIG.gravity * (flying.gravityScale ?? 1),
      life: flying.lifetime || Infinity, radius: flying.radius, color: type.color, splitAge: type.splitAge, curve: type.curve, pierces: type.pierces,
    }
  }
  return null
}

// What a thrown gourd would stop at: boxes { x0, x1, y0, y1 } for platforms and walls, moving
// platforms and hay bales (where this snapshot has them; bales as if upright; not for a gourd that
// pierces them) and pitchfork rows.
function sightObstacles(map, snap, pierces) {
  const box = (x, y, w, h) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 })
  const boxes = map.platforms.map(p => box(p.x, p.y, p.w, p.h))
  map.movers.forEach((m, i) => { const { x, y } = (snap.movers && snap.movers[i]) || m; boxes.push(box(x, y, m.w, m.h)) })
  if (!pierces) for (const { x, y } of snap.bales) boxes.push(box(x, y, BALE.w, BALE.h))
  for (const sp of map.spikes) boxes.push({ x0: sp.x - sp.w / 2, x1: sp.x + sp.w / 2, y0: sp.y, y1: sp.y + TINE.tip })
  for (const { id, x, y, angle } of snap.planks || []) {   // hanging planks: the box round each as it lies now (chains are too thin to count)
    const d = map.planks[id], c = Math.abs(Math.cos(angle)), sn = Math.abs(Math.sin(angle))
    if (d) boxes.push(box(x, y, d.w * c + d.h * sn, d.w * sn + d.h * c))
  }
  return boxes
}

// Your sight (only you see it, when the host has sights on): dots in the colour of what you're
// throwing, each on a paper disc so they show up on any map, along where it would fly if thrown now (so it grows while you charge), fading a little toward
// the far end, up to the first thing it would hit (planks too), where it would fizzle (Vine), or off screen (a
// Boomerang: once it's done curving, since it can come back on). A Gourd Cluster's: the whole way its
// middle piece goes (the other two fan out a little either side of it after the split).
export function drawSight(ctx, p, aim, map, snap, X, Y, s) {
  const flight = flightOf(p, aim)
  if (!flight) return
  const { x0, y0, dx, dy, speed, gravity, life, radius } = flight
  const end = Math.min(life, 4)
  const split = flight.splitAge ? Math.max(flight.splitAge, dy * speed / gravity) : Infinity   // (the top of its arc)
  const boxes = sightObstacles(map, snap, flight.pierces)
  const hits = (x, y, r) => boxes.some(b => x > b.x0 - r && x < b.x1 + r && y > b.y0 - r && y < b.y1 + r)

  // walk the arc in small steps (~5 cm), keeping a dot every 0.45 m
  const dots = [], dt = 0.05 / Math.max(speed, 1), launch = { x: dx * speed, y: dy * speed }
  let travelled = 0, nextDot = 0.45, x = x0, y = y0, vx = launch.x, vy = launch.y
  for (let t = dt; t <= end; t += dt) {
    const pull = flight.curve ? boomerangPull(flight.curve, launch, t) : null
    vx += (pull ? pull.x : 0) * dt
    vy += (pull ? pull.y : -gravity) * dt   // (a Boomerang's spin holds it up while it curves)
    const px = x, py = y
    x += vx * dt; y += vy * dt
    if (y < -1) break
    const offScreen = x < -1 || x > CONFIG.view.w + 1
    if (offScreen && !pull) break
    if (hits(x, y, t < split ? radius : PUMPKIN_TYPES.mini.radius)) break   // (the middle piece is smaller)
    travelled += Math.hypot(x - px, y - py)
    if (travelled >= nextDot && !offScreen) dots.push([x, y])
    if (travelled >= nextDot) nextDot += 0.45
  }
  dots.forEach(([x, y], i) => {
    ctx.globalAlpha = 0.9 * (1 - 0.35 * i / Math.max(dots.length, 1))   // fading a little along the way
    for (const [color, r] of SIGHT_DOT(recolor(flight.color))) {   // (ringed dark and light, so it shows on any map, whatever the gourd's color)
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(X(x), Y(y), r * gfx.sightScale * s, 0, Math.PI * 2)   // (Sight Dots: normal or large)
      ctx.fill()
    }
  })
  ctx.globalAlpha = 1
}

// One dot of the sight, from the outside in: [color, radius (m)].
const SIGHT_DOT = color => [[UI.ink, 0.11], [UI.paper, 0.088], [color, 0.068]]

// Where a part of a snapshot player is: its [x, y, angle] by name.
const part = (p, name) => p.parts[PART_NAMES.indexOf(name)]

// The limbs in the order they're drawn: the far side (away from the viewer: the L parts when facing
// right) first, in a darker shade, then the torso, then the near legs, then the near arms (in front
// of everything, since that's the hand holding things). [part name, near?]
const LIMB_ORDER = side => {
  const far = side > 0 ? 'L' : 'R', near = side > 0 ? 'R' : 'L'
  return [[`thigh${far}`, false], [`shin${far}`, false], [`arm${far}`, false], [`forearm${far}`, false], ['torso', true],
    [`thigh${near}`, true], [`shin${near}`, true], [`arm${near}`, true], [`forearm${near}`, true]]
}

// A flat stick figure (see docs/style-guide.html): round-capped limbs, the far ones darker, a round
// head, and two-tone shading in the map's shade tint (theme.shade); the eye (or X eyes while ragdolled)
// and anything it's wearing go on top, unshaded. Frozen and glued: as statusLooks.js draws them;
// floating: carried off by a balloon.
export function drawPlayer(ctx, p, crowned, theme, X, Y, s) {
  const own = playerColor(p.slot, p.color), color = p.frozen ? LOOKS.playerFrozen.tint(own) : own
  const far = mixHex(color, '#000000', 0.18)
  const limbs = LIMB_ORDER(p.facing).map(([name, near]) => [partEnds(part(p, name), PART_HALF_LEN[name]), name === 'torso' ? 0.16 : 0.11, near])
  const [hx, hy] = part(p, 'head')
  const figure = (c, one, pad = 0) => {   // (one: everything in that one color, for the silhouette; pad: m fatter all round, for the outline)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (const [[x1, y1, x2, y2], width, near] of limbs) {
      c.strokeStyle = one || (near ? color : far)
      c.lineWidth = (width + 2 * pad) * s
      c.beginPath()
      c.moveTo(X(x1), Y(y1))
      c.lineTo(X(x2), Y(y2))
      c.stroke()
    }
    c.fillStyle = one || color
    c.beginPath()
    c.arc(X(hx), Y(hy), (BODY.headR + pad) * s, 0, Math.PI * 2)
    c.fill()
  }
  if (gfx.outlines) figure(ctx, PLAYER.outline, OUTLINE)   // (Player Outlines: the figure, fatter and dark, under it)
  // the box around it: every limb's ends and the head, plus 0.3 m
  const xs = [hx], ys = [hy]
  for (const [[x1, y1, x2, y2]] of limbs) xs.push(x1, x2), ys.push(y1, y2)
  const pad = 0.3 + BODY.headR
  drawShaded(ctx, {
    draw: c => figure(c),
    silhouette: figure,
    details: c => drawFace(c, p, hx, hy, X, Y, s),
    box: [X(Math.min(...xs) - pad), Y(Math.max(...ys) + pad), X(Math.max(...xs) + pad), Y(Math.min(...ys) - pad)],
    shift: 0.04 * s,
    tint: theme.shade,
  })
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'

  const fire = p.burning ? 1 : flamesLeft('p' + p.slot)   // (on fire, or just put out: its flames dying down)
  if (fire) drawBurningPlayer(ctx, Object.fromEntries(['torso', 'thighL', 'thighR', 'armL', 'armR'].map(name => [name, partEnds(part(p, name), PART_HALF_LEN[name])])), X, Y, s, clock.now(), fire)
  const drain = p.glued ? null : gooLeft('p' + p.slot)   // (just come unglued: its goo draining away)
  if (p.frozen || p.glued || drain) {
    const ta = part(p, 'torso')[2], g = { head: [hx, hy], up: [-Math.sin(ta), Math.cos(ta)], facing: p.facing, limbs: limbs.map(([ends, width]) => [...ends, width]), feet: ['shinL', 'shinR'].map(name => partEnds(part(p, name), PART_HALF_LEN[name]).slice(2)) }
    if (p.frozen) LOOKS.playerFrozen.over(ctx, g, X, Y, s, clock.now())
    if (p.glued) LOOKS.playerGlued(ctx, g, X, Y, s, clock.now(), STATUS.goos[p.goo || 'pie'])
    else if (drain) LOOKS.playerGlued(ctx, g, X, Y, s, clock.now(), STATUS.goos[drain.goo], drain.k)
  }
  if (p.floating) {   // a balloon carrying them off
    ctx.strokeStyle = PLAYER.balloonString
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(X(hx), Y(hy + BODY.headR))
    ctx.lineTo(X(hx), Y(hy + 0.75))
    ctx.stroke()
    drawPumpkin(ctx, X(hx), Y(hy + 0.95), 0.2 * s, 0, PUMPKIN_TYPES.balloon, null, theme.shade)
  }
  if (crowned) drawCrown(ctx, part(p, 'head'), theme, X, Y, s)
  if (p.dazed) drawDizzyStars(ctx, X(hx), Y(hy + 0.3), s)
  const shape = playerShape(p.slot)
  if (shape) drawShapeMark(ctx, shape, own, [p.frozen && 'frozen', (p.glued || drain) && 'glued', fire && 'burning'].filter(Boolean), X(hx), Y(hy + (p.floating ? 1.45 : 0.68)), s)

  if (p.held) drawHeldPumpkin(ctx, p, X, Y, s, theme.shade)
}

// Colorblind Mode's mark: the player's shape, in their color with a dark edge, floating over their head at
// (x, y) px; beside it, a little white sign for each state they're in (so it isn't only told by color).
const OUTLINE = 0.035   // m: Player Outlines' width
const MARK = { r: 0.18, edge: 0.04, sign: 0.12, gap: 0.08 }   // m
const SHAPE_PATHS = {
  circle: (c, x, y, r) => c.arc(x, y, r * 0.9, 0, Math.PI * 2),
  triangle: (c, x, y, r) => { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * 1.05, y + r * 0.75); c.lineTo(x - r * 1.05, y + r * 0.75); c.closePath() },
  square: (c, x, y, r) => c.rect(x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64),
  diamond: (c, x, y, r) => { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 0.9, y); c.lineTo(x, y + r * 1.15); c.lineTo(x - r * 0.9, y); c.closePath() },
}
const STATE_SIGNS = {
  frozen: (c, x, y, r) => {   // a snowflake: three crossed bars
    c.lineWidth = r * 0.32; c.lineCap = 'round'; c.beginPath()
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r) }
    c.stroke(); c.lineCap = 'butt'
  },
  glued: (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r * 1.2); c.quadraticCurveTo(x + r * 0.95, y + r * 0.1, x, y + r); c.quadraticCurveTo(x - r * 0.95, y + r * 0.1, x, y - r * 1.2); c.fill() },   // a drop
  burning: (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r * 1.25); c.quadraticCurveTo(x + r * 1.1, y - r * 0.1, x + r * 0.55, y + r); c.lineTo(x - r * 0.55, y + r); c.quadraticCurveTo(x - r * 1.1, y - r * 0.1, x, y - r * 1.25); c.fill() },   // a flame
}
function drawShapeMark(ctx, shape, color, states, x, y, s) {
  const r = MARK.r * s, signs = states.length, sr = MARK.sign * s, step = 2 * sr + MARK.gap * s
  const x0 = x - signs * step / 2   // (the shape shifts left to make room for the signs on its right)
  ctx.beginPath(); SHAPE_PATHS[shape](ctx, x0, y, r + MARK.edge * s); ctx.fillStyle = PLAYER.outline; ctx.fill()
  ctx.beginPath(); SHAPE_PATHS[shape](ctx, x0, y, r); ctx.fillStyle = color; ctx.fill()
  states.forEach((st, i) => {
    const sx = x0 + r + MARK.gap * s + sr + i * step
    ctx.fillStyle = PLAYER.outline; ctx.beginPath(); ctx.arc(sx, y, sr + MARK.edge * s, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = ctx.strokeStyle = PLAYER.eye
    STATE_SIGNS[st](ctx, sx, y, sr * 0.75)
  })
}

// Which way a player looks: toward where they're aiming (p.aim), on the side they face: [angle above
// level (radians, negative = down), and that as a unit [x, y] (world: y up)]. limits: how far the angle
// may go ([down, up]; the eye stops there so it never ends up on the bottom or top of the head).
const EYE_LIMITS = [-25 * Math.PI / 180, 50 * Math.PI / 180]
function lookDir(p, hx, hy, limits = [-Math.PI / 2, Math.PI / 2]) {
  const dx = p.aim ? p.aim[0] - hx : 1, dy = p.aim ? p.aim[1] - hy : 0
  const a = Math.min(limits[1], Math.max(limits[0], Math.atan2(dy, Math.abs(dx) || 1e-6)))
  return [p.facing * Math.cos(a), Math.sin(a)]
}

// The eye: white with a dark pupil, both looking where they aim: the eye moves around the front of the
// head (up to EYE_LIMITS), the pupil to the eye's edge toward the aim itself (so it still looks right
// down when the eye has stopped). White X eyes while ragdolled.
function drawFace(ctx, p, hx, hy, X, Y, s) {
  const [ex0, ey0] = lookDir(p, hx, hy, EYE_LIMITS), [lx, ly] = lookDir(p, hx, hy)
  const ex = X(hx + ex0 * 0.065), ey = Y(hy + 0.015 + ey0 * 0.065)
  if (p.stunned) {
    const d = 0.035 * s
    ctx.strokeStyle = PLAYER.eye
    ctx.lineWidth = 0.03 * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(ex - d, ey - d); ctx.lineTo(ex + d, ey + d)
    ctx.moveTo(ex + d, ey - d); ctx.lineTo(ex - d, ey + d)
    ctx.stroke()
    ctx.lineCap = 'butt'
  } else {
    ctx.fillStyle = PLAYER.eye
    ctx.beginPath()
    ctx.arc(ex, ey, 0.05 * s, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = PLAYER.pupil
    ctx.beginPath()
    ctx.arc(ex + lx * 0.018 * s, ey - ly * 0.018 * s, 0.026 * s, 0, Math.PI * 2)
    ctx.fill()
  }

}

// Little yellow stars circling over something dazed (flat: no edge).
function drawDizzyStars(ctx, x, y, s) {
  const t = clock.now() * 3
  ctx.fillStyle = DIZZY.star
  for (let i = 0; i < 3; i++) {
    const a = t + i * 2.1, depth = Math.sin(a)   // (going round: smaller at the back)
    star(ctx, x + Math.cos(a) * 0.24 * s, y + depth * 0.06 * s, (0.06 + 0.015 * depth) * s, t * 2 + i)
  }
}

// A filled five-pointed star centered at (x, y), r px to its points, turned by `turn` radians.
function star(ctx, x, y, r, turn = 0) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = turn - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  ctx.closePath()
  ctx.fill()
}

// A little gold crown sitting on a head ([x, y, angle]), tilting with it: flat and shaded, with a jewel.
function drawCrown(ctx, head, theme, X, Y, s) {
  const [hx, hy, a] = head
  const ux = -Math.sin(a), uy = Math.cos(a)   // the head's up direction
  const P = (along, up) => [X(hx + ux * up + uy * along), Y(hy + uy * up - ux * along)]
  const base = BODY.headR - 0.02, w = 0.2, h = 0.22
  const pts = [[-w, base], [-w, base + h], [-w / 2, base + h * 0.55], [0, base + h * 1.1], [w / 2, base + h * 0.55], [w, base + h], [w, base]].map(([al, up]) => P(al, up))
  const shape = (c, color) => {
    c.fillStyle = color
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    c.fill()
  }
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), m = 0.1 * s
  drawShaded(ctx, {
    draw: c => shape(c, PLAYER.crown.gold),
    silhouette: shape,
    details: c => {
      const [jx, jy] = P(0, base + h * 0.32)
      c.fillStyle = PLAYER.crown.jewel
      c.beginPath()
      c.arc(jx, jy, 0.035 * s, 0, Math.PI * 2)
      c.fill()
    },
    box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m],
    shift: 0.04 * s,
    tint: theme.shade,
  })
}

// Contact shadows: a flat ellipse in the map's shadow color on the floor under each living player, drawn
// before the players. The floor: the highest platform, moving platform (where it is now) or lying-flat
// hay bale top that's under any part of the body (not just one foot, so a foot over the edge doesn't
// lose it) and no higher than its lowest point. The shadow spans the body (head, torso, legs: long for
// someone lying down), shrinks and fades as they rise (gone SHADOW.fade m up), and is cut off at the
// floor's ends so it never hangs in the air.
const SHADOW = { minHalf: 0.3, depth: 0.045, fade: 1.6, shrink: 0.5, slack: 0.05 }   // m (shrink: how much smaller it gets at the top)
const SHADOW_PARTS = ['torso', 'head', 'thighL', 'thighR', 'shinL', 'shinR']   // (not the arms: a punch shouldn't stretch it)
export function drawContactShadows(ctx, snap, map, theme, X, Y, s) {
  const floors = map.platforms.map(({ x, y, w, h }) => ({ x0: x - w / 2, x1: x + w / 2, top: y + h / 2 }))
  map.movers.forEach((m, i) => { const { x, y } = (snap.movers && snap.movers[i]) || m; floors.push({ x0: x - m.w / 2, x1: x + m.w / 2, top: y + m.h / 2 }) })
  for (const b of snap.bales) {   // (only while lying flat or on its side: a tipped one has no flat top)
    const q = ((b.angle % Math.PI) + Math.PI) % Math.PI, side = Math.abs(q - Math.PI / 2) < 0.1
    if (!side && Math.min(q, Math.PI - q) > 0.1) continue
    const w = side ? BALE.h : BALE.w, h = side ? BALE.w : BALE.h
    floors.push({ x0: b.x - w / 2, x1: b.x + w / 2, top: b.y + h / 2 })
  }
  ctx.save()
  ctx.fillStyle = theme.shadow
  const alpha = ctx.globalAlpha
  for (const p of snap.players) {
    if (p.dead) continue
    let x0 = Infinity, x1 = -Infinity, low = Infinity
    for (const name of SHADOW_PARTS) {
      const [ax, ay, bx, by] = partEnds(part(p, name), PART_HALF_LEN[name])
      x0 = Math.min(x0, ax, bx); x1 = Math.max(x1, ax, bx); low = Math.min(low, ay, by)
    }
    let floor = null
    for (const f of floors) if (f.x1 >= x0 && f.x0 <= x1 && f.top <= low + SHADOW.slack && (!floor || f.top > floor.top)) floor = f
    if (!floor) continue
    const k = 1 - Math.max(0, low - floor.top) / SHADOW.fade   // (1 on the floor, 0 at fade m up)
    if (k <= 0) continue
    const cx = (x0 + x1) / 2, half =Math.max(SHADOW.minHalf, (x1 - x0) / 2) * (1 - SHADOW.shrink * (1 - k))
    ctx.save()
    ctx.beginPath()
    ctx.rect(X(floor.x0), Y(floor.top) - SHADOW.depth * s, (floor.x1 - floor.x0) * s, 2 * SHADOW.depth * s)
    ctx.clip()
    ctx.globalAlpha = alpha * k
    ctx.beginPath()
    ctx.ellipse(X(cx), Y(floor.top), half * s, SHADOW.depth * s * (0.6 + 0.4 * k), 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
