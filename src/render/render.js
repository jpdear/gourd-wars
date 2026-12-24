// RENDER
// Draws one frame from a snapshot (snap can be null while the guest waits for the first one).
//   ui: { debug, fps, localIndex, hud (center text outside a match), debugLines,
//         locals (who's playing on this screen: [{ slot, aim, harvestKey }]: you, or in a local game everyone;
//           each gets a sight and a harvest bubble),
//         game (host only, for debug rays), message, aim (where the mouse points),
//         overlay (map editor: draws its markers instead of the HUD),
//         crosshair (the mouse is locked to the game: draw where it points),
//         damageNumbers (show them: the player's setting) }
// Every color and font the drawing uses is in palette.js (plus each map's theme and each pumpkin type's own).
// The player's graphics settings (shake, reduced motion, ...) are read from gfx.js.

import { CONFIG } from '../config.js'
import { leaders } from '../game/match.js'
import { PUMPKIN_TYPES } from '../game/pumpkinTypes.js'
import { snapPlayer } from '../game/snapshot.js'
import { MAP_SHIFT, ease, transitionCamera } from '../game/transition.js'
import { MAPS, mapDef } from '../maps/builtin.js'
import { drawBanner, drawCrosshair, drawDebug, drawHud, drawMessage, drawPopups, hudSurface } from './hud.js'
import { drawBale, drawBonfire, drawCannon, drawChains, drawGoo, drawHooks, drawIce, drawPlank, inPlankFrame } from './level.js'
import { restingPlanks } from '../game/planks.js'
import { drawContactShadows, drawGrappleVine, drawPlayer, drawSight } from './players.js'
import { drawAirstrikeTarget, drawBlackHole, drawFlyingPumpkin, drawLockOn, drawPatches, drawSticky, drawTrap } from './pumpkins.js'
import { drawEffects } from './effects.js'
import { gfx } from './gfx.js'
import { UI } from './palette.js'
import { trackEndings } from './endings.js'
import { drawFirePatches } from './flames.js'
import { drawPickupHints } from './pickups.js'
import { drawMapBase, drawWeather } from './scenery.js'

export function render(ctx, view, snap, effects, ui) {
  const { s, ox, oy, w, h } = view
  // During a map pan the world slides under a moving camera; the HUD and text stay put. With Reduced
  // Motion on there's no pan: the old map, a fade through the backdrop color, the new map (and nobody
  // drawn in between: they're being carried across).
  const tr = snap && snap.transition
  const cut = tr && gfx.reducedMotion
  const camX = !tr ? 0 : cut ? (tr.t < 0.5 ? -MAP_SHIFT : 0) : transitionCamera(tr.t)
  const X = x => ox + (x - camX) * s    // world
  const XS = x => ox + x * s            // screen (HUD, text)
  const Y = y => oy + (CONFIG.view.h - y) * s

  trackEndings(snap, effects)   // (goo draining away, ice shattering: see endings.js)
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(ox, oy, CONFIG.view.w * s, CONFIG.view.h * s)
  ctx.clip()
  // the world shakes while a Black Hole is open (harder as it grows) and when an airdrop lands;
  // the HUD and text stay put
  const H = PUMPKIN_TYPES.blackhole.hole
  const holeShake = snap ? H.shake * Math.min(1, Math.max(0, ...snap.holes.map(h => h.r)) / H.maxRadius) : 0
  const shake = gfx.shake * Math.max(holeShake, effects.shake ? effects.shake.amount * (1 - effects.shake.age / effects.shake.life) : 0)   // (Screen Shake: on, low or off)
  ctx.save()
  if (shake) ctx.translate((Math.random() * 2 - 1) * shake * s, (Math.random() * 2 - 1) * shake * s)

  const map = snap ? mapDef(snap.map) : MAPS.patch
  ui.theme = map.theme   // (the debug lines read their color from it)
  // ink or paper for the HUD's chips, fading from the old map's to the new one's during a pan
  ui.surface = hudSurface(map.theme, tr ? mapDef(tr.from).theme : null, tr ? ease(tr.t) : 1)
  if (tr) {   // the map we're leaving, one screen to the left
    const old = mapDef(tr.from), XO = x => X(x - MAP_SHIFT)
    drawMapBase(ctx, old, XO, Y, s, null)
    for (const c of old.cannons || []) drawCannon(ctx, c, null, XO, Y, s, old.theme.shade)
    if (old.planks?.length) drawHangingPlanks(ctx, old, restingPlanks(old), XO, Y, s)   // (as they started: they're off screen soon)
    for (const f of old.fires) drawBonfire(ctx, f, XO, Y, s, true)
  }
  drawMapBase(ctx, map, X, Y, s, snap && snap.movers)
  const cannons = map.cannons || []
  for (let i = 0; i < cannons.length; i++) drawCannon(ctx, cannons[i], snap?.cannons?.[i] ?? null, X, Y, s, map.theme.shade, !!snap?.frozenCannons?.includes(i))   // (timer: seconds to its next shot)

  if (snap) {
    const shade = map.theme.shade   // (the map's tint for two-tone shading)
    if (snap.planks) drawHangingPlanks(ctx, map, snap, X, Y, s)
    if (snap.ice) drawCoats(ctx, snap, snap.ice, drawIce, X, Y, s)   // (an Ice Bomb's icy floor)
    if (snap.goo) drawCoats(ctx, snap, snap.goo, drawGoo, X, Y, s)   // (a Sticky Bomb's sticky floor)
    for (const bale of snap.bales) drawBale(ctx, bale, X, Y, s, shade)
    drawPatches(ctx, snap, X, Y, s, shade)
    drawPickupHints(ctx, snap, ui.locals, ui.surface, X, Y, s)
    for (const st of snap.strikes) drawAirstrikeTarget(ctx, st.x, st.y, st.t, st.r, X, Y, s)   // (under the airdrop)
    for (const t of snap.traps) if (!t.bite) drawTrap(ctx, t, X, Y, s, shade)   // (on the floor: under whoever steps on it)
    for (const st of snap.stickies || []) if (!st.onPlayer) drawSticky(ctx, st, X, Y, s, shade)   // (stuck to the level or a bale)
    for (const pk of snap.pumpkins) drawFlyingPumpkin(ctx, pk, snap, X, Y, s, shade)
    const crowned = snap.match ? leaders(snap.match.scores) : []   // whoever's in the lead wears a crown
    for (const p of snap.players) if (p.grapple && !p.dead) drawGrappleVine(ctx, p, X, Y, s)
    drawContactShadows(ctx, snap, map, map.theme, X, Y, s)
    if (!cut) for (const p of snap.players) if (!p.dead) drawPlayer(ctx, p, crowned.includes(p.slot), map.theme, X, Y, s)
    for (const t of snap.traps) if (t.bite) drawTrap(ctx, t, X, Y, s, shade)   // (clamped on someone)
    for (const st of snap.stickies || []) if (st.onPlayer) drawSticky(ctx, st, X, Y, s, shade)   // (stuck on someone)
    for (const p of snap.players) if (p.lockedOn && !p.dead) drawLockOn(ctx, X(p.parts[0][0]), Y(p.parts[0][1]), s)
    for (const h of snap.holes) drawBlackHole(ctx, h.x, h.y, h.r, X, Y, s)   // (over whatever it's swallowing)
    for (const { slot, aim } of tr || !snap.sights ? [] : ui.locals) {   // (each player here: if there's something to throw)
      const me = aim && snapPlayer(snap, slot)
      if (me && !me.dead && !me.stunned && !me.frozen) drawSight(ctx, me, aim, map, snap, X, Y, s)
    }
  }
  if (snap && snap.fire) drawCoats(ctx, snap, snap.fire, (c, zs, x, y, sc) => drawFirePatches(c, zs, x, y, sc, Date.now() / 1000), X, Y, s)   // (a Fire Gourd's fire patches: in front of players too)
  for (const f of map.fires) drawBonfire(ctx, f, X, Y, s, true)   // flames in front of players

  drawEffects(ctx, effects, map.theme, X, Y, s)   // (blast clouds, particles, rings)
  drawWeather(ctx, map.theme, X, Y, s)   // (snow, embers: over everything in the world)
  drawPopups(ctx, effects, ui, X, Y, s)   // (in the world: they shake with it)
  ctx.restore()   // (the shake)
  if (cut) {   // (the fade: darkest halfway, as the map changes)
    ctx.globalAlpha = 1 - Math.abs(tr.t * 2 - 1)
    ctx.fillStyle = UI.ink   // (the menus' bark)
    ctx.fillRect(ox, oy, CONFIG.view.w * s, CONFIG.view.h * s)
    ctx.globalAlpha = 1
  }

  if (ui.overlay) { ui.overlay(ctx, X, Y, s); ctx.restore(); return }
  if (ui.debug) drawDebug(ctx, X, Y, s, ui, XS)
  if (snap) {
    drawHud(ctx, snap, ui, XS, Y, s)
    drawBanner(ctx, snap, ui, XS, Y, s)
  }

  drawMessage(ctx, ui.message, ui.surface, XS, Y, s)
  if (ui.crosshair && ui.aim) drawCrosshair(ctx, XS(ui.aim.x), Y(ui.aim.y))
  ctx.restore()
}

// Hanging planks (planks and chains: a snapshot's, or a map's at rest): chains behind, then the planks, then the hooks.
function drawHangingPlanks(ctx, map, { planks, chains }, X, Y, s) {
  if (chains) drawChains(ctx, chains, X, Y, s)
  for (const p of planks) if (map.planks[p.id]) drawPlank(ctx, p, map.planks[p.id], X, Y, s, map.theme)
  drawHooks(ctx, map, X, Y, s)
}

// Coated stretches of floor (ice, goo, fire): on the level as they are; on a plank, in its frame (see coatFloor).
function drawCoats(ctx, snap, zones, draw, X, Y, s) {
  const level = zones.filter(z => z.on === undefined)
  if (level.length) draw(ctx, level, X, Y, s)
  for (const z of zones) if (z.on !== undefined) inPlankFrame(ctx, snap.planks, z.on, X, Y, s, (XL, YL) => draw(ctx, [z], XL, YL, s))
}
