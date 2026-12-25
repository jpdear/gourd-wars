// MAP EDITOR — the editor itself (tools and piece shapes are in tools.js, toolbar pictures in icons.js).
// hooks: onSave(def), onPlaytest(id), onExit()
// Its marks over the map are colored by the map's theme and EDITOR (render/palette.js).
//
// Layout: one bar along the top (Select, then the Build / Hazards / Gameplay groups, each opening a strip
// of its tools; the map's name in the middle, which opens its name / theme / spawns card; Undo, Redo,
// Play Test, Exit on the right), and the map filling the rest, with small cards floating over it: the
// checks badge (top right, opens the list of problems), the hint bar (bottom left: how the tool in use
// works) and the selected piece's details (bottom right, can be folded away). Tools are icons only; hovering
// one shows its name, key and how it works. One popover (a group's strip, the map card, the checks list)
// is open at a time.
//
// Zoom and pan: the scroll wheel (or a trackpad pinch) zooms in toward the cursor, + / − / 0 zoom in, out, and
// back to the whole map; Space + drag or a middle-button drag moves around. The little zoom card (top left)
// does the same. (The camera: how far in, and which map point is in the middle of the room under the bar.)
//
// Right-click a piece: a menu to duplicate, copy or delete it (and a few things only it can do); right-click
// the map: paste, zoom in there, fit. Copy / paste is the editor's own clipboard (Ctrl+C / Ctrl+V), kept
// between maps. First-time tips: tips.js (the ? button shows them again).
//
// Selecting several (Select tool): drag a box on empty map (it picks everything it touches), Shift+click adds or
// takes out one piece, Shift+drag always draws a box that adds (even starting on a piece), Ctrl+A picks all.
// The group moves (drag any of it, or the arrow keys), deletes, duplicates and copies together.

import { CONFIG } from '../../config.js'
import { CANNON, CANNON_FACES, cannonParts, cannonPath, clampAim, mountPoint } from '../../game/cannons.js'
import { BALE } from '../../game/level.js'
import { restingPlanks } from '../../game/planks.js'
import { PUMPKIN_TYPES, SPAWNABLE_TYPES } from '../../game/pumpkinTypes.js'
import { MAPS } from '../../maps/builtin.js'
import { MAP_LIMITS, MIN_SPAWNS, checkMap, fillSpawns, roomToStand, toRuntimeMap } from '../../maps/mapData.js'
import { THEMES, skyColor } from '../../maps/themes.js'
import { drawBale, drawBonfire, drawCannon, drawPitchforks } from '../../render/level.js'
import { EDITOR, LEVEL, font } from '../../render/palette.js'
import { drawPumpkin } from '../../render/pumpkins.js'
import { icon } from './icons.js'
import { createTips } from './tips.js'
import { EDITOR_GROUPS, EDITOR_MAP_ID, EDITOR_TOOL, EDITOR_TOOLS, PIECE_FIELDS, PIECE_KINDS, PIECE_NAMES, TOOL_KINDS, cannonSpeedAt, chainLine, drawSpawnMarker, moverEnd, onChain, pieceBox, pieceHandles } from './tools.js'
import { hexA } from '../../util/color.js'
import { clamp, r3 } from '../../util/math.js'

export function createEditor(canvas, view, hooks) {
  const root = document.getElementById('editor')
  const W = CONFIG.view.w, H = CONFIG.view.h
  let def = null            // the map being edited
  let savedJson = ''        // what was last saved (to warn about unsaved changes)
  let tool = 'select'
  let sel = null            // selected piece { kind, index }
  let group = []            // or several selected: [{ kind, index }] (then sel is null)
  let hover = null          // piece or handle under the cursor (select tool)
  let drag = null           // what the mouse is doing while held down
  let cursor = null         // { x, y, free } in meters
  let undo = [], redo = []  // map data as JSON
  let exitArmed = false     // Exit clicked once with unsaved changes
  let problems = { errors: [], warnings: [] }
  let selKey = ''           // which piece the details card was built for
  let openPop = null        // the popover that's open: a group's id, 'map' or 'checks' (or none)
  let folded = false        // the details card folded away

  const toolButton = t => `<button class="tool" data-tool="${t.id}" aria-label="${t.label}" data-tip="${t.id}">${icon(t.id)}</button>`
  root.innerHTML = `
    <div class="bar">
      <div class="tools">
        ${toolButton(EDITOR_TOOL.select)}
        <span class="sep"></span>
        ${EDITOR_GROUPS.map(g => `<div class="group" data-group="${g.id}">
          <button class="tool group-btn" data-open="${g.id}" aria-label="${g.label} tools" aria-haspopup="true" aria-expanded="false" data-tip="group:${g.id}"><span class="gi"></span>${icon('caret', 12)}</button>
          <div class="strip" role="group" aria-label="${g.label} tools">${g.tools.map(id => toolButton(EDITOR_TOOL[id])).join('')}</div>
        </div>`).join('')}
      </div>
      <div class="title">
        <button class="map-name" data-open="map" aria-haspopup="true" aria-expanded="false" title="Name, theme and spawns"><span data-ref="name"></span>${icon('caret', 12)}</button>
        <button class="save" data-ed="save" title="Save (Ctrl+S)">Save</button>
      </div>
      <div class="actions">
        <button class="icon" data-ed="tips" aria-label="Tips" data-tip="tips">${icon('help', 20)}</button>
        <button class="icon" data-ed="undo" aria-label="Undo" data-tip="undo">${icon('undo', 20)}</button>
        <button class="icon" data-ed="redo" aria-label="Redo" data-tip="redo">${icon('redo', 20)}</button>
        <button data-ed="playtest" class="primary">${icon('play', 14)}Play Test</button>
        <button data-ed="exit" class="exit">Exit</button>
      </div>
    </div>
    <div class="card map-card" data-pop="map" hidden>
      <label class="field">Name <input data-map="name" type="text" maxlength="32" spellcheck="false"></label>
      <label class="field">Theme <select data-map="theme">${Object.keys(THEMES).map(k => `<option value="${k}">${THEMES[k].name}</option>`).join('')}</select></label>
      <p class="note" data-ref="spawn-count"></p>
    </div>
    <div class="card zoom" aria-label="Zoom">
      <button class="icon" data-ed="zoom-out" aria-label="Zoom out" data-tip="zoom-out">${icon('minus', 18)}</button>
      <span class="pct" data-ref="zoom"></span>
      <button class="icon" data-ed="zoom-in" aria-label="Zoom in" data-tip="zoom-in">${icon('plus', 18)}</button>
      <button data-ed="fit" data-tip="fit">Fit</button>
    </div>
    <div class="card menu" data-pop="menu" data-ref="menu" role="menu" hidden></div>
    <div class="tip" data-ref="tip" role="tooltip" hidden><div class="tip-head"><b data-ref="tip-name"></b><kbd data-ref="tip-key"></kbd></div><p data-ref="tip-text"></p></div>
    <div class="checks">
      <button class="badge" data-open="checks" data-ref="badge" aria-haspopup="true" aria-expanded="false"></button>
      <div class="card problems" data-pop="checks" data-ref="problems" hidden></div>
    </div>
    <p class="toast" data-ref="status" role="status"></p>
    <div class="hint-bar"><b data-ref="hint-name"></b><span data-ref="hint-text"></span><span class="coords" data-ref="coords"></span></div>
    <section class="card details" data-ref="details" aria-label="Selected piece" hidden>
      <div class="details-head">
        <h3 data-ref="props-title"></h3>
        <button data-ed="duplicate" title="Copy (Ctrl+D)">Copy</button>
        <button data-ed="delete-piece" class="danger-text" title="Delete (Del)">Delete</button>
        <button class="icon fold" data-ed="fold" aria-label="Fold away" data-ref="fold">${icon('caret', 16)}</button>
      </div>
      <div data-ref="props"></div>
    </section>`
  const bar = root.querySelector('.bar'), details = root.querySelector('.details')
  const ref = name => root.querySelector(`[data-ref=${name}]`)
  const nameInput = root.querySelector('[data-map=name]'), themeSelect = root.querySelector('[data-map=theme]')
  const tips = createTips(root)

  // --- editing the map (every change goes through here, for undo) ---
  const json = () => JSON.stringify(def)
  const piece = p => p && def[p.kind] && def[p.kind][p.index]
  const plankOf = (kind, o) => (kind === 'chains' ? def.planks[o.plank] : undefined)   // (a chain's plank: where it's drawn from)
  const boxOf = (kind, o) => pieceBox(kind, o, plankOf(kind, o))
  const same = (a, b) => a.kind === b.kind && a.index === b.index
  const inGroup = p => group.some(g => same(g, p))
  const chosen = () => (group.length ? group : sel ? [sel] : [])   // what's selected, one or several
  const everything = () => PIECE_KINDS.flatMap(kind => def[kind].map((o, index) => ({ kind, index })))
  // select these (just one: the usual selection, with handles and details)
  function choose(list) {
    list = list.filter((p, i) => piece(p) && list.findIndex(q => same(p, q)) === i)
    sel = list.length === 1 ? list[0] : null
    group = list.length > 1 ? list : []
    updatePanel()
  }
  function commit(before) {
    if (before !== json()) {
      undo.push(before)
      if (undo.length > 200) undo.shift()
      redo = []
      exitArmed = false
    }
    refresh()
  }
  const change = fn => { const before = json(); fn(); commit(before) }
  // after any change: rebuild the drawn map and the checks
  function refresh() {
    for (const c of def.chains) {   // (a plank made smaller: its chains stay on it)
      const p = def.planks[c.plank]
      if (p) { c.ax = r3(clamp(c.ax, -p.w / 2, p.w / 2)); c.ay = r3(clamp(c.ay, -p.h / 2, p.h / 2)) }
    }
    MAPS[EDITOR_MAP_ID] = toRuntimeMap(def)
    canvas.style.background = skyColor(THEMES[def.theme])   // (round the map, if the window isn't its shape: its sky, not dark strips)
    problems = checkMap(def)
    if (sel && !piece(sel)) sel = null
    if (group.some(p => !piece(p))) group = []
    updatePanel()
  }
  function restore(from, to) {
    if (!from.length) return
    to.push(json())
    def = JSON.parse(from.pop())
    group = []
    exitArmed = false
    refresh()
  }
  let statusTimer = 0
  function setStatus(text, bad) {
    const el = ref('status')
    el.textContent = text
    el.classList.toggle('bad', !!bad)
    clearTimeout(statusTimer)
    if (text) statusTimer = setTimeout(() => { el.textContent = '' }, 5000)
  }

  // --- snapping ---
  const snap = (v, free) => { const g = free ? 0.05 : 0.25; return r3(Math.round(v / g) * g) }
  // the highest surface at x at or just below y (platform tops; other bales too, for stacking bales)
  function groundAt(x, y, kind, skip) {
    let best = null
    const consider = (left, right, top) => { if (x > left && x < right && top <= y + 0.5 && (best === null || top > best)) best = top }
    for (const p of def.platforms) consider(p.x - p.w / 2, p.x + p.w / 2, r3(p.y + p.h / 2))
    if (kind === 'bales') {
      def.bales.forEach((b, i) => { if (i !== skip) consider(b.x - BALE.w / 2, b.x + BALE.w / 2, r3(b.y + BALE.h)) })
      for (const m of def.movers) consider(m.x - m.w / 2, m.x + m.w / 2, r3(m.y + m.h / 2))   // (rides along)
    }
    return best
  }
  // put a piece that stands on the ground at (x, y): on the surface below, or in the air if there's none
  function placeOnGround(kind, o, x, y, free, skip) {
    o.x = clamp(snap(x, free), 0, W)
    const g = groundAt(o.x, y, kind, skip)
    o.y = clamp(g !== null ? g : snap(y, free), 0, H)
    if (kind === 'spawns') Object.assign(o, roomToStand(def, o))   // (not jammed against a wall: slid clear of it)
  }
  // mount a cannon on the floor, wall or ceiling nearest (x, y): false (and left where it was) if there's none close
  function mountCannon(o, x, y, free) {
    const m = mountPoint(def.platforms, snap(x, free), snap(y, free))
    if (!m) return false
    const fresh = o.face === undefined
    Object.assign(o, m)
    o.aim = fresh ? startAim(m) : clampAim(m.face, o.aim)
    return true
  }
  // a new cannon points out from its surface, leaning toward the middle of the map
  function startAim(m) {
    const toMiddle = m.x < W / 2 ? 1 : -1, out = CANNON_FACES[m.face]
    return clampAim(m.face, m.face === 'top' || m.face === 'bottom' ? out - toMiddle * Math.sign(out) * 45 : out + (out === 0 ? 20 : -20))
  }
  // a chain's hook at (x, y): on the side of a platform or wall if one's close, else floating right there
  function hookAt(x, y, free) {
    const m = mountPoint(def.platforms, x, y, 0.6)
    return m ? { hx: m.x, hy: m.y } : { hx: clamp(snap(x, free), 0, W), hy: clamp(snap(y, free), 0, H) }
  }
  // the spot on plank p nearest (x, y), from its middle (where a chain holds it)
  const onPlank = (p, x, y, free) => ({ ax: r3(clamp(snap(x, free) - p.x, -p.w / 2, p.w / 2)), ay: r3(clamp(snap(y, free) - p.y, -p.h / 2, p.h / 2)) })
  const plankUnder = (x, y) => def.planks.findIndex(p => Math.abs(x - p.x) <= p.w / 2 + 0.15 && Math.abs(y - p.y) <= p.h / 2 + 0.15)
  function placePiece(kind, o, x, y, free, index) {
    if (kind === 'cannons') mountCannon(o, x, y, free)
    else if (kind === 'chains') Object.assign(o, hookAt(x, y, free))
    else if (kind === 'platforms' || kind === 'movers' || kind === 'planks') {   // keep the edges on the grid
      o.x = r3(snap(x - o.w / 2, free) + o.w / 2)
      o.y = r3(snap(y - o.h / 2, free) + o.h / 2)
    } else placeOnGround(kind, o, x, y, free, index)
  }

  // --- what's under the cursor ---
  // (skip: kinds to look past)
  function hitPiece(x, y, skip = []) {
    for (const kind of PIECE_KINDS) {
      if (skip.includes(kind)) continue
      let best = null, bestArea = Infinity
      def[kind].forEach((o, index) => {
        if (kind === 'chains') { if (onChain(o, def.planks[o.plank], x, y)) best = { kind, index }; return }   // (by its line, not its box)
        const b = pieceBox(kind, o)
        const area = (b.x1 - b.x0) * (b.y1 - b.y0)
        // (smallest first, so a ledge in front of a big wall is easy to pick)
        if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && area <= bestArea) { best = { kind, index }; bestArea = area }
      })
      if (best) return best
    }
    return null
  }
  function hitHandle(x, y) {
    const o = piece(sel)
    if (!o) return null
    const r = 9 / view.s
    const h = pieceHandles(sel.kind, o, plankOf(sel.kind, o)).find(([, hx, hy]) => Math.abs(x - hx) < r && Math.abs(y - hy) < r)
    if (h) return { id: h[0], cursor: h[3] }
    if (sel.kind === 'movers' && inPieceBox('movers', moverEnd(o), x, y)) return { id: 'end', cursor: 'move' }
    return null
  }
  // With a tool other than Select, clicking a piece picks it up (switching to Select) instead of placing
  // something, except what that tool builds on: the floor a spawn goes on, the plank a chain holds, ...
  const FLOORS = ['platforms', 'movers', 'planks']
  const BUILDS_ON = { spawn: FLOORS, patch: FLOORS, fire: FLOORS, spikes: FLOORS, cannon: FLOORS, bale: [...FLOORS, 'bales'], chain: ['planks'] }
  const pickUpAt = (x, y) => (tool === 'select' ? null : hitPiece(x, y, BUILDS_ON[tool] || []))
  const inPieceBox = (kind, o, x, y) => { const b = pieceBox(kind, o); return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 }
  function dragHandle(o, orig, id, x, y, free, start) {
    if (id === 'end') {   // a mover's far end (keeping its edges on the grid, like the start)
      o.x2 = clamp(r3(snap(orig.x2 + x - start.x - o.w / 2, free) + o.w / 2), 0, W)
      o.y2 = clamp(r3(snap(orig.y2 + y - start.y - o.h / 2, free) + o.h / 2), 0, H)
    } else if (sel.kind === 'chains') {   // its hook, or where it holds its plank
      if (id === 'hook') Object.assign(o, hookAt(x, y, free))
      else if (def.planks[o.plank]) Object.assign(o, onPlank(def.planks[o.plank], x, y, free))
    } else if (sel.kind === 'platforms' || sel.kind === 'movers' || sel.kind === 'planks') {
      let x0 = orig.x - orig.w / 2, x1 = orig.x + orig.w / 2, y0 = orig.y - orig.h / 2, y1 = orig.y + orig.h / 2
      const sx = snap(x, free), sy = snap(y, free)
      if (id.includes('l')) x0 = Math.min(sx, x1 - 0.25)
      if (id.includes('r')) x1 = Math.max(sx, x0 + 0.25)
      if (id.includes('b')) y0 = Math.min(sy, y1 - 0.25)
      if (id.includes('t')) y1 = Math.max(sy, y0 + 0.25)
      Object.assign(o, { x: r3((x0 + x1) / 2), y: r3((y0 + y1) / 2), w: r3(x1 - x0), h: r3(y1 - y0) })
    } else if (sel.kind === 'spikes' || sel.kind === 'fires') {
      const [lo, hi] = sel.kind === 'fires' ? [0.4, 6] : [0.3, W]
      let x0 = orig.x - orig.w / 2, x1 = orig.x + orig.w / 2
      if (id === 'l') x0 = clamp(snap(x, free), x1 - hi, x1 - lo)
      else x1 = clamp(snap(x, free), x0 + lo, x0 + hi)
      Object.assign(o, { x: r3((x0 + x1) / 2), w: r3(x1 - x0) })
    } else if (sel.kind === 'cannons') {   // aim it at the handle; further out = faster
      const { pivot } = cannonParts(o), dx = x - pivot.x, dy = y - pivot.y
      o.aim = clampAim(o.face, Math.round(Math.atan2(dy, dx) * 180 / Math.PI))
      o.speed = cannonSpeedAt(Math.hypot(dx, dy))
    }
  }

  // --- zoom and pan ---
  const ZOOM_MAX = 4, ZOOM_STEP = 1.25
  let cam = { z: 1, u: W / 2, v: H / 2 }   // how far in (1: the whole map), and the map point in the middle (meters from the left, from the top)
  let fit = { s: 1, cx: 0, cy: 0, rw: 1, rh: 1 }   // the map fit into the room under the bar: its scale, the room's middle and size (px)
  let panning = null, spaceDown = false
  // (resize() fits the map in, then hands it here)
  function aim() {
    fit = { s: view.s, cx: view.ox + W * view.s / 2, cy: view.oy + H * view.s / 2, rw: view.w, rh: view.h - bar.offsetHeight }
    place()
  }
  function place() {
    // keep the map filling the room as far as it can: its middle can't come nearer an edge than half the room
    const s = fit.s * cam.z, hw = fit.rw / (2 * s), hh = fit.rh / (2 * s)
    cam.u = hw >= W / 2 ? W / 2 : clamp(cam.u, hw, W - hw)
    cam.v = hh >= H / 2 ? H / 2 : clamp(cam.v, hh, H - hh)
    view.s = s
    view.ox = fit.cx - cam.u * s
    view.oy = fit.cy - cam.v * s
    ref('zoom').textContent = Math.round(cam.z * 100) + '%'
    root.querySelector('[data-ed=zoom-out]').toggleAttribute('disabled', cam.z <= 1)
    root.querySelector('[data-ed=zoom-in]').toggleAttribute('disabled', cam.z >= ZOOM_MAX)
    root.querySelector('[data-ed=fit]').toggleAttribute('disabled', cam.z <= 1)
  }
  // zoom to z, keeping the map point at screen (sx, sy) where it is
  function zoomAt(z, sx, sy) {
    z = clamp(z, 1, ZOOM_MAX)
    const u = (sx - view.ox) / view.s, v = (sy - view.oy) / view.s, s = fit.s * z
    cam = { z, u: u + (fit.cx - sx) / s, v: v + (fit.cy - sy) / s }
    place()
  }
  const zoomBy = k => zoomAt(cam.z * k, fit.cx, fit.cy)
  function panBy(dx, dy) { cam.u -= dx / view.s; cam.v -= dy / view.s; place() }
  canvas.addEventListener('wheel', e => {
    if (!api.active) return
    e.preventDefault()
    if (openPop === 'menu') { openPop = null; updatePanel() }
    zoomAt(cam.z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY)   // (a trackpad pinch: ctrl + small steps)
  }, { passive: false })
  window.addEventListener('keyup', e => { if (e.code === 'Space') { spaceDown = false; if (!panning) canvas.style.cursor = '' } })
  window.addEventListener('blur', () => { spaceDown = false; panning = null })

  // --- several at once ---
  const boxRect = d => ({ x0: Math.min(d.x0, d.x1), x1: Math.max(d.x0, d.x1), y0: Math.min(d.y0, d.y1), y1: Math.max(d.y0, d.y1) })
  // every piece a box (meters) touches (a chain by its line; a mover by itself or its end copy)
  function touching(b) {
    const overlaps = r => r.x0 <= b.x1 && r.x1 >= b.x0 && r.y0 <= b.y1 && r.y1 >= b.y0
    const inside = q => q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1
    const lineTouches = ([a, e]) => { for (let t = 0; t <= 1; t += 1 / 32) if (inside({ x: a.x + (e.x - a.x) * t, y: a.y + (e.y - a.y) * t })) return true; return false }
    return everything().filter(({ kind, index }) => {
      const o = def[kind][index]
      if (kind === 'chains') return lineTouches(chainLine(o, def.planks[o.plank]))
      return overlaps(boxOf(kind, o)) || (kind === 'movers' && overlaps(boxOf('movers', moverEnd(o))))
    })
  }
  // where the group started (a move's starting point): its pieces, and the hooks of chains going with it
  // (a chain goes along if it's in the group or its plank is)
  function startGroup() {
    return {
      origs: group.map(p => ({ ...piece(p) })),
      hooks: def.chains.map((c, i) => (inGroup({ kind: 'chains', index: i }) || inGroup({ kind: 'planks', index: c.plank }) ? { hx: c.hx, hy: c.hy } : null)),
    }
  }
  // move the group (dx, dy meters from where it started), all of it kept on the map
  function shiftGroup(d, dx, dy) {
    const xs = [], ys = []
    group.forEach((p, i) => {
      const q = d.origs[i]
      if (p.kind === 'chains') return
      xs.push(q.x); ys.push(q.y)
      if (p.kind === 'movers') { xs.push(q.x2); ys.push(q.y2) }
    })
    for (const h of d.hooks) if (h) { xs.push(h.hx); ys.push(h.hy) }
    if (xs.length) {
      dx = clamp(dx, -Math.min(...xs), W - Math.max(...xs))
      dy = clamp(dy, -Math.min(...ys), H - Math.max(...ys))
    }
    group.forEach((p, i) => {
      const o = piece(p), q = d.origs[i]
      if (p.kind === 'chains') return
      o.x = r3(q.x + dx); o.y = r3(q.y + dy)
      if (p.kind === 'movers') { o.x2 = r3(q.x2 + dx); o.y2 = r3(q.y2 + dy) }
      if (p.kind === 'cannons') mountCannon(o, o.x, o.y, true)   // (onto whatever it's next to now)
    })
    def.chains.forEach((c, i) => { const h = d.hooks[i]; if (h) { c.hx = r3(h.hx + dx); c.hy = r3(h.hy + dy) } })
  }

  // --- mouse ---
  const worldAt = e => ({ x: (e.clientX - view.ox) / view.s, y: H - (e.clientY - view.oy) / view.s, free: e.shiftKey })
  function onDown(e) {
    if (!api.active) return
    if (e.button === 1 || (e.button === 0 && spaceDown)) {   // moving around
      e.preventDefault()
      panning = { x: e.clientX, y: e.clientY, button: e.button }
      canvas.style.cursor = 'grabbing'
      return
    }
    if (e.button !== 0) return
    if (openPop) { openPop = null; updatePanel(); return }   // (a click away just closes it)
    const m = worldAt(e)
    const before = json()
    if (tool === 'select') {
      const h = !e.shiftKey && hitHandle(m.x, m.y)
      if (h) { drag = { type: 'handle', id: h.id, before, orig: { ...piece(sel) }, start: m }; return }
      const hit = hitPiece(m.x, m.y), end = hit ? -1 : def.movers.findIndex(o => inPieceBox('movers', moverEnd(o), m.x, m.y))
      const box = add => ({ type: 'box', before, add, x0: m.x, y0: m.y, x1: m.x, y1: m.y, sx: e.clientX, sy: e.clientY })
      if (e.shiftKey) {   // a box that adds (just a click: adds or takes out the piece under it)
        drag = { ...box(true), on: hit || (end >= 0 ? { kind: 'movers', index: end } : null) }
        return
      }
      if (hit && inGroup(hit)) { drag = { ...startGroup(), type: 'group', before, start: m, on: hit }; return }   // moving the group
      if (end >= 0) {   // grabbing a mover's see-through end copy moves its end
        choose([{ kind: 'movers', index: end }])
        drag = { type: 'handle', id: 'end', before, orig: { ...def.movers[end] }, start: m }
        return
      }
      if (!hit) { choose([]); drag = box(false); return }   // empty map: a box
      choose([hit])
      if (sel && sel.kind === 'chains') drag = { type: 'handle', id: 'hook', before, orig: { ...piece(sel) }, start: m }   // (dragging a chain moves its hook)
      else if (sel) drag = { type: 'move', before, start: m, orig: { ...piece(sel) } }
      return
    }
    const grab = pickUpAt(m.x, m.y)
    if (grab) {   // a piece that's there already: Select it, ready to drag
      setTool('select')
      sel = grab
      updatePanel()
      drag = sel.kind === 'chains' ? { type: 'handle', id: 'hook', before, orig: { ...piece(sel) }, start: m } : { type: 'move', before, start: m, orig: { ...piece(sel) } }
      return
    }
    if (tool === 'chain') {   // pressed on a plank: drag from there up to the hook
      if (def.chains.length >= MAP_LIMITS.chains) { setStatus('That\'s as many chains as a map can have.', true); return }
      const i = plankUnder(m.x, m.y)
      if (i < 0) { setStatus('Press on a plank (where the chain should hold it), then drag up to its hook.', true); return }
      drag = { type: 'chain', before, plank: i, ...onPlank(def.planks[i], m.x, m.y, m.free), x1: m.x, y1: m.y, free: m.free }
      return
    }
    if (tool === 'platform' || tool === 'wall' || tool === 'mover' || tool === 'plank') { drag = { type: 'rect', before, x0: snap(m.x, m.free), y0: snap(m.y, m.free), x1: snap(m.x, m.free), y1: snap(m.y, m.free) }; return }
    if (tool === 'spikes') {
      if (def.spikes.length >= MAP_LIMITS.spikes) { setStatus('That\'s as many pitchfork rows as a map can have.', true); return }
      const g = groundAt(snap(m.x, m.free), m.y)
      drag = { type: 'spikes', before, x0: snap(m.x, m.free), x1: snap(m.x, m.free), y: g !== null ? g : snap(m.y, m.free) }
      return
    }
    // click-to-place pieces: place it, then keep dragging it around until the mouse comes up
    const kind = TOOL_KINDS[tool]
    if (def[kind].length >= MAP_LIMITS[kind]) { setStatus(`That's as many ${PIECE_NAMES[kind].toLowerCase()}s as a map can have.`, true); return }
    const index = def[kind].push(kind === 'fires' ? { w: 1.4 } : kind === 'cannons' ? { ...CANNON.defaults } : {}) - 1
    const o = def[kind][index]
    placePiece(kind, o, m.x, m.y, m.free, index)
    if (kind === 'cannons' && o.face === undefined) {   // nothing to mount it on
      def.cannons.pop()
      setStatus('A gourd cannon has to go on a floor, wall or ceiling: click right next to one.', true)
      return
    }
    sel = { kind, index }
    drag = { type: 'move', before, start: m, orig: { ...o } }
    refresh()
  }
  function onMove(e) {
    if (!api.active) return
    if (panning) {
      panBy(e.clientX - panning.x, e.clientY - panning.y)
      panning.x = e.clientX; panning.y = e.clientY
      return
    }
    const m = cursor = worldAt(e)
    const inside = e.target === canvas && m.x >= 0 && m.x <= W && m.y >= 0 && m.y <= H
    ref('coords').textContent = inside ? `x ${m.x.toFixed(2)}  y ${m.y.toFixed(2)}` : ''
    if (drag) {
      if (drag.type === 'move') {
        const o = piece(sel)
        placePiece(sel.kind, o, drag.orig.x + m.x - drag.start.x, drag.orig.y + m.y - drag.start.y, m.free, sel.index)
        if (sel.kind === 'movers') moveEnd(o, drag.orig)
        refresh()
      } else if (drag.type === 'handle') {
        dragHandle(piece(sel), drag.orig, drag.id, m.x, m.y, m.free, drag.start)
        refresh()
      } else if (drag.type === 'rect') { drag.x1 = snap(m.x, m.free); drag.y1 = snap(m.y, m.free) }
      else if (drag.type === 'spikes') drag.x1 = snap(m.x, m.free)
      else if (drag.type === 'chain') { drag.x1 = m.x; drag.y1 = m.y; drag.free = m.free }
      else if (drag.type === 'box') { drag.x1 = m.x; drag.y1 = m.y }
      else if (drag.type === 'group') { shiftGroup(drag, snap(m.x - drag.start.x, m.free), snap(m.y - drag.start.y, m.free)); refresh() }
    }
    // cursor shape
    let c = 'crosshair'
    if (spaceDown) { hover = null; canvas.style.cursor = 'grab'; return }
    if (tool === 'select') {
      const h = !drag && hitHandle(m.x, m.y)
      hover = drag ? null : h ? null : hitPiece(m.x, m.y)
      c = drag && drag.type === 'move' ? 'grabbing' : h ? h.cursor : hover ? 'grab' : 'default'
    } else {   // (a piece a click would pick up instead: outlined, and no ghost of what would be placed)
      hover = drag ? null : pickUpAt(m.x, m.y)
      if (hover) c = 'pointer'
    }
    canvas.style.cursor = c
  }
  // moving a mover moves its whole trip
  const moveEnd = (o, orig) => {
    o.x2 = clamp(r3(orig.x2 + o.x - orig.x), 0, W)
    o.y2 = clamp(r3(orig.y2 + o.y - orig.y), 0, H)
  }
  function onUp(e) {
    if (panning && e.button === panning.button) { panning = null; canvas.style.cursor = spaceDown ? 'grab' : ''; return }
    if (!api.active || !drag || e.button !== 0) return
    const d = drag
    drag = null
    if (d.type === 'box') {
      if (Math.abs(e.clientX - d.sx) < 4 && Math.abs(e.clientY - d.sy) < 4) {   // just a click
        if (d.add && d.on) choose(inGroup(d.on) || (sel && same(sel, d.on)) ? chosen().filter(p => !same(p, d.on)) : [...chosen(), d.on])
        return
      }
      const hits = touching(boxRect(d))
      choose(d.add ? [...chosen(), ...hits] : hits)
      return
    }
    if (d.type === 'group' && json() === d.before) { choose([d.on]); return }   // (a click on one of the group: just that one)
    if (d.type === 'rect' && tool === 'mover') {
      if (def.movers.length >= MAP_LIMITS.movers) { setStatus('That\'s as many moving platforms as a map can have.', true); return }
      const x0 = Math.min(d.x0, d.x1), x1 = Math.max(d.x0, d.x1), y0 = Math.min(d.y0, d.y1), y1 = Math.max(d.y0, d.y1)
      const m = x1 - x0 >= 0.5 && y1 - y0 >= 0.25 ? { x: r3((x0 + x1) / 2), y: r3((y0 + y1) / 2), w: r3(x1 - x0), h: r3(Math.min(4, y1 - y0)) }
        : { x: d.x0, y: r3(d.y0 - 0.25), w: 3, h: 0.5 }
      // it starts out going 5 m sideways (toward the middle); drag its end copy to change that
      Object.assign(m, { x2: r3(m.x + (m.x < W / 2 ? 5 : -5)), y2: m.y, speed: 3, pause: 1 })
      def.movers.push(m)
      setTool('select')   // (so its end copy can be dragged right away)
      sel = { kind: 'movers', index: def.movers.length - 1 }
      setStatus('Now drag the see-through copy to where it should go.')
    } else if (d.type === 'rect' && tool === 'plank') {
      if (def.planks.length >= MAP_LIMITS.planks) { setStatus('That\'s as many planks as a map can have.', true); return }
      const x0 = Math.min(d.x0, d.x1), x1 = Math.max(d.x0, d.x1), y0 = Math.min(d.y0, d.y1), y1 = Math.max(d.y0, d.y1)
      const p = x1 - x0 >= 0.5 && y1 - y0 >= 0.1 ? { x: r3((x0 + x1) / 2), y: r3((y0 + y1) / 2), w: r3(x1 - x0), h: r3(Math.min(4, y1 - y0)) }
        : { x: d.x0, y: r3(d.y0 - 0.15), w: 3, h: 0.3 }   // just a click: a 3 m plank with its top at the click
      sel = { kind: 'planks', index: def.planks.push(p) - 1 }
      if (!def.chains.some(c => c.plank === sel.index)) setStatus('Now hang it up with the Chain tool (L), or it falls when the round starts.')
    } else if (d.type === 'chain') {
      const hook = hookAt(d.x1, d.y1, d.free), end = { x: def.planks[d.plank].x + d.ax, y: def.planks[d.plank].y + d.ay }
      if (Math.hypot(hook.hx - end.x, hook.hy - end.y) < 0.3) { setStatus('Drag from the plank up to where the chain hangs from.', true); return }
      sel = { kind: 'chains', index: def.chains.push({ plank: d.plank, ax: d.ax, ay: d.ay, ...hook }) - 1 }
    } else if (d.type === 'rect') {
      const x0 = Math.min(d.x0, d.x1), x1 = Math.max(d.x0, d.x1), y0 = Math.min(d.y0, d.y1), y1 = Math.max(d.y0, d.y1)
      const wall = tool === 'wall'
      if (def.platforms.length >= MAP_LIMITS.platforms) { setStatus('That\'s as many platforms as a map can have.', true); return }
      let p
      if (x1 - x0 >= 0.25 && y1 - y0 >= 0.25) p = { x: r3((x0 + x1) / 2), y: r3((y0 + y1) / 2), w: r3(x1 - x0), h: r3(y1 - y0) }
      else if (wall) p = { x: d.x0, y: r3(d.y0 - 2), w: 0.8, h: 4 }                  // just a click: a standard wall
      else p = { x: d.x0, y: r3(d.y0 - 0.25), w: 4, h: 0.5 }                         // or a ledge with its top at the click
      if (wall) p.wall = true
      sel = { kind: 'platforms', index: def.platforms.push(p) - 1 }
    } else if (d.type === 'spikes') {
      const x0 = Math.min(d.x0, d.x1), x1 = Math.max(d.x0, d.x1)
      const sp = x1 - x0 >= 0.3 ? { x: r3((x0 + x1) / 2), y: d.y, w: r3(x1 - x0) } : { x: d.x0, y: d.y, w: 2 }
      sel = { kind: 'spikes', index: def.spikes.push(sp) - 1 }
    }
    commit(d.before)
  }
  canvas.addEventListener('mousedown', onDown)
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
  canvas.addEventListener('mouseleave', () => { cursor = null; hover = null; ref('coords').textContent = '' })

  // --- keys (all keys go here while editing) ---
  function onKey(e) {
    const mod = e.ctrlKey || e.metaKey
    if (mod && e.code === 'KeyZ') { e.preventDefault(); if (e.shiftKey) restore(redo, undo); else restore(undo, redo); return }
    if (mod && e.code === 'KeyY') { e.preventDefault(); restore(redo, undo); return }
    if (mod && e.code === 'KeyS') { e.preventDefault(); save(); return }
    if (mod && e.code === 'KeyD') { e.preventDefault(); duplicateSelected(); return }
    if (mod && e.code === 'KeyC') { e.preventDefault(); copySelected(); return }
    if (mod && e.code === 'KeyA') { e.preventDefault(); setTool('select'); choose(everything()); return }
    if (mod && e.code === 'KeyV') {   // at the cursor (if it's over the map), or in the middle
      e.preventDefault()
      const at = cursor && cursor.x >= 0 && cursor.x <= W && cursor.y >= 0 && cursor.y <= H ? cursor : { x: cam.u, y: H - cam.v }
      pasteAt(at.x, at.y)
      return
    }
    if (mod) return
    if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); deleteSelected(); return }
    if (e.code === 'Space') {   // (held: drag to move around)
      e.preventDefault()
      document.activeElement?.blur?.()
      if (!spaceDown) { spaceDown = true; hover = null; if (!panning && !drag) canvas.style.cursor = 'grab' }
      return
    }
    const zoomKey = { Equal: () => zoomBy(ZOOM_STEP), NumpadAdd: () => zoomBy(ZOOM_STEP), Minus: () => zoomBy(1 / ZOOM_STEP),
      NumpadSubtract: () => zoomBy(1 / ZOOM_STEP), Digit0: () => zoomAt(1, fit.cx, fit.cy), Numpad0: () => zoomAt(1, fit.cx, fit.cy) }[e.code]
    if (zoomKey) { e.preventDefault(); zoomKey(); return }
    if (e.code === 'Escape') {
      if (openPop) { openPop = null; updatePanel() }   // (a popover first)
      else if (tips.active) tips.stop()
      else if (drag) { def = JSON.parse(drag.before); drag = null; refresh() }
      else if (sel || group.length) choose([])
      else setTool('select')
      return
    }
    const pick = EDITOR_TOOLS.find(t => 'Key' + t.key === e.code)
    if (pick) { setTool(pick.id); return }
    const nudge = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.code]
    if (nudge && group.length) {
      e.preventDefault()
      const step = e.shiftKey ? 0.05 : 0.25
      change(() => shiftGroup(startGroup(), nudge[0] * step, nudge[1] * step))
      return
    }
    if (nudge && piece(sel)) {
      e.preventDefault()
      const step = e.shiftKey ? 0.05 : 0.25
      change(() => {
        const o = piece(sel), orig = { ...o }
        if (sel.kind === 'cannons') { mountCannon(o, o.x + nudge[0] * step, o.y + nudge[1] * step, true); return }   // (along what it's on)
        if (sel.kind === 'chains') { o.hx = r3(clamp(o.hx + nudge[0] * step, 0, W)); o.hy = r3(clamp(o.hy + nudge[1] * step, 0, H)); return }   // (its hook)
        o.x = r3(clamp(o.x + nudge[0] * step, 0, W))
        o.y = r3(clamp(o.y + nudge[1] * step, 0, H))
        if (sel.kind === 'movers') moveEnd(o, orig)
      })
    }
  }
  // (a plank's chains go with it, and the other chains are pointed at their planks' new places)
  function removePieces(list) {
    const gone = new Set(list.map(piece).filter(Boolean))
    const moved = []
    let n = 0
    def.planks.forEach((p, i) => { moved[i] = gone.has(p) ? -1 : n++ })
    def.chains = def.chains.filter(c => !gone.has(c) && moved[c.plank] >= 0).map(c => ({ ...c, plank: moved[c.plank] }))
    for (const kind of PIECE_KINDS) if (kind !== 'chains') def[kind] = def[kind].filter(o => !gone.has(o))
  }
  function deleteSelected() {
    const list = chosen().filter(piece)
    if (!list.length) return
    change(() => { removePieces(list); sel = null; group = [] })
    const short = MIN_SPAWNS - def.spawns.length   // (allowed, but it can't be played like that)
    if (short > 0) setStatus(`A map needs at least ${MIN_SPAWNS} spawns to play: add ${short} more.`, true)
  }
  function duplicateSelected() {
    if (group.length) {   // the group, 1 m over
      const c = clipOf(group)
      if (!c) { setStatus('Copy their planks to copy chains.', true); return }
      const mid = middleOf(c)
      pasteClip(c, mid.x + 1, mid.y)
      return
    }
    const o = piece(sel)
    if (!o) return
    if (def[sel.kind].length >= MAP_LIMITS[sel.kind]) { setStatus('That map has as many of those as it can.', true); return }
    if (sel.kind === 'chains') {   // a copy alongside it, on the same plank
      const p = def.planks[o.plank], copy = { ...o, hx: r3(Math.min(W, o.hx + 0.5)), ax: r3(clamp(o.ax + 0.5, -p.w / 2, p.w / 2)) }
      change(() => { sel = { kind: 'chains', index: def.chains.push(copy) - 1 } })
      return
    }
    const copy = { ...o, x: r3(Math.min(W, o.x + 1)) }
    if (sel.kind === 'planks') {   // with its chains (their hooks moved over too)
      const chains = def.chains.filter(c => c.plank === sel.index)
      if (def.chains.length + chains.length > MAP_LIMITS.chains) { setStatus('That map has as many chains as it can.', true); return }
      change(() => {
        const i = def.planks.push(copy) - 1
        for (const c of chains) def.chains.push({ ...c, plank: i, hx: r3(Math.min(W, c.hx + 1)) })
        sel = { kind: 'planks', index: i }
      })
      return
    }
    if (sel.kind === 'movers') moveEnd(copy, o)
    if (sel.kind === 'cannons' && !mountCannon(copy, o.x + 1, o.y, true)) { setStatus('No room for a copy right next to it.', true); return }
    change(() => { sel = { kind: sel.kind, index: def[sel.kind].push(copy) - 1 } })
  }
  // --- copy and paste (the editor's own clipboard: { pieces: [{ kind, o, from }], chains: [{ at, c }] },
  // where a chain's at is its plank's place in pieces) ---
  let clip = null
  // a clipboard of these pieces (planks bring all their chains; chains on their own can't be copied)
  function clipOf(list) {
    const pieces = list.filter(p => p.kind !== 'chains' && piece(p)).map(p => ({ kind: p.kind, o: JSON.parse(JSON.stringify(piece(p))), from: p.index }))
    const chains = []
    pieces.forEach((p, at) => { if (p.kind === 'planks') for (const c of def.chains) if (c.plank === p.from) chains.push({ at, c: { ...c } }) })
    return pieces.length ? { pieces, chains } : null
  }
  // the middle of what's on a clipboard
  function middleOf(c) {
    const xs = c.pieces.map(p => p.o.x), ys = c.pieces.map(p => p.o.y)
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
  }
  function copySelected() {
    const list = chosen().filter(piece)
    if (!list.length) return
    const c = clipOf(list)
    if (!c) { setStatus('Copy its plank to copy its chains.', true); return }
    clip = c
    setStatus(`Copied${c.pieces.length > 1 ? ` ${c.pieces.length} pieces` : ''}. Right-click the map (or Ctrl+V) to paste.`)
  }
  const pasteAt = (x, y) => (clip ? pasteClip(clip, x, y) : setStatus('Copy something first (right-click a piece, or Ctrl+C).', true))
  // paste a clipboard at (x, y): one piece goes there like a new one would; several keep their layout, their middle there
  function pasteClip(c, x, y) {
    const adds = { chains: c.chains.length }
    for (const p of c.pieces) adds[p.kind] = (adds[p.kind] || 0) + 1
    for (const kind in adds) {
      if (def[kind].length + adds[kind] > MAP_LIMITS[kind]) { setStatus(`That map has as many ${PIECE_NAMES[kind].toLowerCase()}s as it can.`, true); return }
    }
    const copies = c.pieces.map(p => JSON.parse(JSON.stringify(p.o)))
    x = clamp(x, 0, W); y = clamp(y, 0, H)
    if (copies.length === 1) {
      const [copy] = copies, { kind, o } = c.pieces[0]
      if (kind === 'cannons') { if (!mountCannon(copy, x, y, false)) { setStatus('A gourd cannon has to go on a floor, wall or ceiling: paste it right next to one.', true); return } }
      else placePiece(kind, copy, x, y, false, -1)
      if (kind === 'movers') moveEnd(copy, o)
    } else {
      const xs = c.pieces.flatMap(p => (p.kind === 'movers' ? [p.o.x, p.o.x2] : [p.o.x])), ys = c.pieces.flatMap(p => (p.kind === 'movers' ? [p.o.y, p.o.y2] : [p.o.y]))
      const mid = middleOf(c)
      const dx = clamp(snap(x - mid.x), -Math.min(...xs), W - Math.max(...xs)), dy = clamp(snap(y - mid.y), -Math.min(...ys), H - Math.max(...ys))
      copies.forEach((o, i) => {
        o.x = r3(o.x + dx); o.y = r3(o.y + dy)
        if (c.pieces[i].kind === 'movers') { o.x2 = r3(o.x2 + dx); o.y2 = r3(o.y2 + dy) }
        if (c.pieces[i].kind === 'cannons') mountCannon(o, o.x, o.y, true)
      })
    }
    setTool('select')
    setStatus('')
    change(() => {
      const made = copies.map((o, i) => ({ kind: c.pieces[i].kind, index: def[c.pieces[i].kind].push(o) - 1 }))
      for (const { at, c: ch } of c.chains) {
        const dx = copies[at].x - c.pieces[at].o.x, dy = copies[at].y - c.pieces[at].o.y
        def.chains.push({ ...ch, plank: made[at].index, hx: r3(clamp(ch.hx + dx, 0, W)), hy: r3(clamp(ch.hy + dy, 0, H)) })
      }
      choose(made)
    })
  }

  // --- the right-click menu: [{ label, key, act, off (greyed out), bad (red) }] ---
  let menuItems = []
  // what only some pieces can do
  const EXTRAS = {
    platforms: o => [{ label: o.wall ? 'Make it a platform' : 'Make it a wall', act: () => change(() => { if (o.wall) delete o.wall; else o.wall = true }) }],
    movers: o => [{ label: 'Swap start and end', act: () => change(() => { [o.x, o.x2] = [o.x2, o.x]; [o.y, o.y2] = [o.y2, o.y] }) }],
    planks: () => [{ label: 'Hang it with a chain', key: 'L', act: () => { setTool('chain'); setStatus('Press on the plank where the chain should hold it, then drag up.') } }],
    chains: o => [{ label: 'Select its plank', act: () => { sel = { kind: 'planks', index: o.plank }; updatePanel() } }],
  }
  const groupMenu = () => [
    { label: 'Duplicate', key: 'Ctrl+D', act: duplicateSelected },
    { label: 'Copy', key: 'Ctrl+C', act: copySelected },
    { label: `Delete ${group.length} pieces`, key: 'Del', act: deleteSelected, bad: true },
  ]
  const pieceMenu = () => [
    { label: 'Duplicate', key: 'Ctrl+D', act: duplicateSelected },
    ...(sel.kind === 'chains' ? [] : [{ label: 'Copy', key: 'Ctrl+C', act: copySelected }]),
    ...(EXTRAS[sel.kind]?.(piece(sel)) || []),
    { label: 'Delete', key: 'Del', act: deleteSelected, bad: true },
  ]
  const mapMenu = (m, sx, sy) => [
    { label: clip ? `Paste ${PIECE_NAMES[clip.kind].toLowerCase()} here` : 'Paste here', key: 'Ctrl+V', act: () => pasteAt(m.x, m.y), off: !clip },
    { label: 'Zoom in here', key: '+', act: () => zoomAt(cam.z * 2, sx, sy), off: cam.z >= ZOOM_MAX },
    { label: 'Fit the whole map', key: '0', act: () => zoomAt(1, fit.cx, fit.cy), off: cam.z <= 1 },
  ]
  function openMenu(items, sx, sy) {
    menuItems = items
    const menu = ref('menu')
    menu.replaceChildren(...items.map((it, i) => {
      const b = document.createElement('button')
      b.setAttribute('role', 'menuitem')
      b.dataset.menu = i
      b.disabled = !!it.off
      if (it.bad) b.className = 'bad'
      b.append(Object.assign(document.createElement('span'), { textContent: it.label }))
      if (it.key) b.append(Object.assign(document.createElement('kbd'), { textContent: it.key }))
      return b
    }))
    openPop = 'menu'
    updatePanel()
    menu.style.left = clamp(sx, 8, window.innerWidth - menu.offsetWidth - 8) + 'px'
    menu.style.top = clamp(sy, 8, window.innerHeight - menu.offsetHeight - 8) + 'px'
  }
  canvas.addEventListener('contextmenu', e => {
    if (!api.active) return
    e.preventDefault()
    if (drag || panning) return
    const m = worldAt(e)
    let hit = hitPiece(m.x, m.y)
    if (!hit) {   // (a mover's see-through end copy: the mover)
      const i = def.movers.findIndex(o => inPieceBox('movers', moverEnd(o), m.x, m.y))
      if (i >= 0) hit = { kind: 'movers', index: i }
    }
    if (hit && inGroup(hit)) { openMenu(groupMenu(), e.clientX, e.clientY); return }   // (the whole group)
    if (hit) { setTool('select'); choose([hit]) }
    openMenu(hit ? pieceMenu() : mapMenu(m, e.clientX, e.clientY), e.clientX, e.clientY)
  })

  function setTool(id) {
    tool = id
    hover = null
    if (id !== 'select') { sel = null; group = [] }
    updatePanel()
  }

  // --- toolbar + panel ---
  // buttons with data-ed="..." (tools have data-tool, problems in the Checks list data-problem)
  const buttonActions = {
    undo: () => restore(undo, redo),
    redo: () => restore(redo, undo),
    save: () => save(),
    playtest: () => {
      if (problems.errors.length) { setStatus('Fix the problems marked in red first.', true); return }
      save()
      hooks.onPlaytest(def.id)
    },
    exit: () => {
      if (json() !== savedJson && !exitArmed) { exitArmed = true; updatePanel(); setStatus('You have unsaved changes. Click "Discard changes" to leave without saving.', true); return }
      hooks.onExit()
    },
    'delete-piece': () => deleteSelected(),
    duplicate: () => duplicateSelected(),
    fold: () => { folded = !folded; updatePanel() },
    'zoom-in': () => zoomBy(ZOOM_STEP),
    'zoom-out': () => zoomBy(1 / ZOOM_STEP),
    fit: () => zoomAt(1, fit.cx, fit.cy),
    tips: () => { openPop = null; updatePanel(); tips.start() },
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    b.blur()
    hideTip()
    if (b.dataset.tool) { openPop = null; setTool(b.dataset.tool) }
    else if (b.dataset.open) { openPop = openPop === b.dataset.open ? null : b.dataset.open; updatePanel() }
    else if (b.dataset.ed) buttonActions[b.dataset.ed]?.()
    else if (b.dataset.menu) {   // a right-click menu item
      const it = menuItems[Number(b.dataset.menu)]
      openPop = null
      updatePanel()
      it.act()
    }
    else if (b.dataset.problem) {   // Show me: select it
      const [kind, index] = b.dataset.problem.split(':')
      openPop = null
      setTool('select')
      sel = { kind, index: Number(index) }
      updatePanel()
    }
  })

  // --- tooltips: a tool's name, key and how it works (and the groups', Undo's, Redo's) ---
  const TIPS = {
    undo: ['Undo', 'Ctrl+Z', ''], redo: ['Redo', 'Ctrl+Shift+Z', ''],
    'zoom-in': ['Zoom in', '+', 'Or scroll the mouse wheel over the map: it zooms toward the cursor.'],
    'zoom-out': ['Zoom out', '−', ''],
    tips: ['Tips', '', 'See the first-time tips again.'],
    fit: ['Fit', '0', 'Show the whole map. Zoomed in, hold Space and drag (or drag with the middle button) to move around.'],
  }
  function tipFor(id) {
    const t = EDITOR_TOOL[id]
    if (t) return [t.label, t.key, t.hint]
    const g = id.startsWith('group:') && EDITOR_GROUPS.find(g => 'group:' + g.id === id)
    if (g) return [g.label, '', g.tools.map(t => EDITOR_TOOL[t].label).join(' · ')]
    return TIPS[id]
  }
  function showTip(b) {
    const [name, key, text] = tipFor(b.dataset.tip)
    const tip = ref('tip')
    ref('tip-name').textContent = name
    ref('tip-key').textContent = key
    ref('tip-key').hidden = !key
    ref('tip-text').textContent = text
    ref('tip-text').hidden = !text
    tip.hidden = false
    const r = b.getBoundingClientRect()
    tip.style.left = clamp(r.left, 8, window.innerWidth - tip.offsetWidth - 8) + 'px'
    tip.style.top = r.bottom + 8 + 'px'
  }
  const hideTip = () => { ref('tip').hidden = true }
  root.addEventListener('mouseover', e => {
    const b = e.target.closest('[data-tip]')
    if (!b || (b.dataset.open && openPop === b.dataset.open)) return hideTip()   // (not over its own open strip)
    showTip(b)
  })
  root.addEventListener('mouseout', e => { if (!e.relatedTarget?.closest?.('[data-tip]')) hideTip() })
  nameInput.addEventListener('change', () => change(() => { def.name = nameInput.value.replace(/[\u0000-\u001f]/g, '').slice(0, 32).trim() || 'Custom map' }))
  themeSelect.addEventListener('change', () => change(() => { def.theme = themeSelect.value }))
  details.addEventListener('change', e => {
    const el = e.target, o = piece(sel)
    if (!o || !el.dataset.prop) return
    const prop = el.dataset.prop
    change(() => {
      if (prop === 'only') { if (el.value) o.only = el.value; else delete o.only; return }
      if (prop === 'wall') { if (el.checked) o.wall = true; else delete o.wall; return }
      const f = PIECE_FIELDS[sel.kind].find(f => f[0] === prop)
      const v = Number(el.value)
      if (Number.isFinite(v)) o[prop] = r3(clamp(v, f[2] ?? 0, f[3] ?? (prop === 'x' ? W : H)))
      if (sel.kind === 'cannons') o.aim = clampAim(o.face, o.aim)   // (it can't aim into what it's on)
    })
  })

  function save() {
    def.name = def.name || 'Custom map'
    hooks.onSave(JSON.parse(json()))
    savedJson = json()
    exitArmed = false
    updatePanel()
    setStatus(problems.errors.length ? 'Saved. It can\'t be played until the red problems are fixed.' : 'Saved!')
  }

  // Everything around the map, to match the map and what's going on.
  function updatePanel() {
    for (const b of root.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === tool)
    for (const g of EDITOR_GROUPS) {   // (a group shows the tool in use if it's one of its own)
      const el = root.querySelector(`[data-group=${g.id}]`), btn = el.querySelector('.group-btn'), mine = g.tools.includes(tool)
      const shows = mine ? tool : g.tools[0], gi = btn.querySelector('.gi')
      if (gi.dataset.shows !== shows) { gi.dataset.shows = shows; gi.innerHTML = icon(shows) }
      btn.classList.toggle('on', mine)
      el.classList.toggle('open', openPop === g.id)
    }
    for (const b of root.querySelectorAll('[data-open]')) b.setAttribute('aria-expanded', openPop === b.dataset.open)
    for (const el of root.querySelectorAll('[data-pop]')) el.hidden = openPop !== el.dataset.pop
    bar.querySelector('[data-ed=undo]').disabled = !undo.length
    bar.querySelector('[data-ed=redo]').disabled = !redo.length
    const saved = json() === savedJson, saveBtn = bar.querySelector('[data-ed=save]')
    saveBtn.textContent = saved ? 'Saved' : 'Save'
    saveBtn.classList.toggle('dirty', !saved)
    const exit = bar.querySelector('[data-ed=exit]')
    exit.textContent = exitArmed ? 'Discard changes' : 'Exit'
    exit.classList.toggle('danger', exitArmed)

    // the map card
    ref('name').textContent = def.name
    if (document.activeElement !== nameInput) nameInput.value = def.name
    themeSelect.value = def.theme
    ref('spawn-count').textContent = `Spawns: ${def.spawns.length} (a map has ${MIN_SPAWNS} to ${MAP_LIMITS.spawns}; each map, players start at random ones)`

    // the hint bar: how the tool works, or what you can do with what's selected
    const o = piece(sel), t = EDITOR_TOOL[tool], n = group.length
    ref('hint-name').textContent = n ? `${n} pieces` : o ? PIECE_NAMES[sel.kind] : t.label
    ref('hint-text').textContent = n ? 'Drag any of them to move them all. Shift+click adds or takes one out.'
      : o ? 'Drag to move it, or its white handles to resize. Arrows nudge it (Shift: finer).'
      : t.how + (tool === 'select' ? '' : ' Hold Shift for fine placement.')

    // the selected piece's details (rebuilt only when the selection changes, so typing isn't interrupted)
    details.hidden = !o && !n
    details.classList.toggle('folded', folded)
    ref('fold').setAttribute('aria-label', folded ? 'Open' : 'Fold away')
    const key = n ? 'group' : o ? `${sel.kind}:${sel.index}` : ''
    if (n) ref('props-title').textContent = `${n} pieces`   // (several: just what's in it, Copy and Delete)
    if (key !== selKey) {
      selKey = key
      if (n) ref('props').replaceChildren()
      else if (o) {
        ref('props-title').textContent = PIECE_NAMES[sel.kind]
        let html = `<div class="nums">${PIECE_FIELDS[sel.kind].map(([prop, label]) =>
          `<label>${label}<input type="number" step="0.25" data-prop="${prop}"></label>`).join('')}</div>`
        if (sel.kind === 'platforms') html += '<label class="check"><input type="checkbox" data-prop="wall"> Wall / ceiling</label>'
        if (sel.kind === 'patches') {
          html += `<label class="field">Grows <select data-prop="only"><option value="">Any (see Pumpkins)</option>${
            SPAWNABLE_TYPES.map(k => `<option value="${k}">Only ${PUMPKIN_TYPES[k].name}</option>`).join('')}</select></label>`
        }
        ref('props').innerHTML = html
      }
    }
    if (o && !n) {
      for (const el of ref('props').querySelectorAll('[data-prop]')) {
        if (el === document.activeElement) continue
        if (el.type === 'checkbox') el.checked = !!o[el.dataset.prop]
        else if (el.tagName === 'SELECT') el.value = o.only || ''
        else el.value = o[el.dataset.prop]
      }
    }

    // the checks: a badge (ready / warnings / problems), opening the list (each with Show me)
    const { errors, warnings } = problems
    const badge = ref('badge'), level = errors.length ? 'err' : warnings.length ? 'warn' : 'ok'
    const count = (n, what) => `${n} ${what}${n > 1 ? 's' : ''}`
    const text = errors.length ? count(errors.length, 'problem') + (warnings.length ? ` · ${count(warnings.length, 'warning')}` : '')
      : warnings.length ? count(warnings.length, 'warning') : 'Ready to play'
    if (badge.dataset.text !== text) {
      badge.dataset.text = text
      badge.className = 'badge ' + level
      badge.innerHTML = icon(level === 'ok' ? 'check' : 'warn', 16) + '<span></span>'
      badge.lastChild.textContent = text
    }
    const list = ref('problems')
    list.replaceChildren()
    const add = (p, cls) => {
      const row = document.createElement('div')
      row.className = 'problem ' + cls
      const msg = document.createElement('span')
      msg.textContent = p.msg
      row.appendChild(msg)
      if (p.kind && p.index >= 0 && def[p.kind][p.index]) {
        const b = document.createElement('button')
        b.textContent = 'Show me'
        b.dataset.problem = `${p.kind}:${p.index}`
        row.appendChild(b)
      }
      list.appendChild(row)
    }
    errors.forEach(p => add(p, 'err'))
    warnings.forEach(p => add(p, 'warn'))
    if (!list.childElementCount) {
      const p = document.createElement('p')
      p.className = 'problem ok'
      p.textContent = 'All good: ready to play!'
      list.appendChild(p)
    }
  }

  // --- drawing on top of the map ---
  function drawOverlay(ctx, X, Y, s) {
    const theme = THEMES[def.theme]
    // grid: a line every meter, stronger every 4 (zoomed in far enough: faint quarter-meter lines too, what it snaps to)
    ctx.lineWidth = 1
    if (s >= 80) {
      ctx.strokeStyle = hexA(theme.ink, 0.035)
      ctx.beginPath()
      for (let i = 0.25; i < W; i += 0.25) if (i % 1) { ctx.moveTo(X(i), Y(0)); ctx.lineTo(X(i), Y(H)) }
      for (let j = 0.25; j < H; j += 0.25) if (j % 1) { ctx.moveTo(X(0), Y(j)); ctx.lineTo(X(W), Y(j)) }
      ctx.stroke()
    }
    for (let i = 0; i <= W; i++) {
      ctx.strokeStyle = hexA(theme.ink, i % 4 ? 0.06 : 0.14)
      ctx.beginPath(); ctx.moveTo(X(i), Y(0)); ctx.lineTo(X(i), Y(H)); ctx.stroke()
    }
    for (let j = 0; j <= H; j++) {
      ctx.strokeStyle = hexA(theme.ink, j % 4 ? 0.06 : 0.14)
      ctx.beginPath(); ctx.moveTo(X(0), Y(j)); ctx.lineTo(X(W), Y(j)); ctx.stroke()
    }
    // markers: spawns, what a patch grows
    def.spawns.forEach(sp => drawSpawnMarker(ctx, sp, theme.ink, X, Y, s))
    def.cannons.forEach((c, i) => drawCannonPath(ctx, c, sel && sel.kind === 'cannons' && sel.index === i, X, Y, s))
    for (const m of def.movers) {   // where each moving platform goes: a see-through copy + an arrow
      const e = moverEnd(m)
      ctx.fillStyle = hexA(theme.platform, 0.3)
      ctx.fillRect(X(e.x - e.w / 2), Y(e.y + e.h / 2), e.w * s, e.h * s)
      ctx.setLineDash([5, 4])
      ctx.strokeStyle = hexA(theme.ink, 0.6)
      ctx.lineWidth = 1.5
      ctx.strokeRect(X(e.x - e.w / 2), Y(e.y + e.h / 2), e.w * s, e.h * s)
      ctx.setLineDash([])
      const len = Math.hypot(m.x2 - m.x, m.y2 - m.y)
      if (len > 0.6) {
        const ux = (m.x2 - m.x) / len, uy = (m.y2 - m.y) / len, hx = m.x2 - ux * 0.15, hy = m.y2 - uy * 0.15
        ctx.strokeStyle = ctx.fillStyle = hexA(theme.ink, 0.7)
        ctx.beginPath(); ctx.moveTo(X(m.x), Y(m.y)); ctx.lineTo(X(hx), Y(hy)); ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(X(hx), Y(hy))
        ctx.lineTo(X(hx - ux * 0.45 - uy * 0.25), Y(hy - uy * 0.45 + ux * 0.25))
        ctx.lineTo(X(hx - ux * 0.45 + uy * 0.25), Y(hy - uy * 0.45 - ux * 0.25))
        ctx.fill()
      }
    }
    ctx.font = font('text', 0.28 * s, 600)
    ctx.textAlign = 'center'
    for (const pt of def.patches) {
      if (!pt.only) continue
      ctx.fillStyle = theme.ink
      ctx.fillText(PUMPKIN_TYPES[pt.only].name, X(pt.x), Y(pt.y + 1.05))
    }
    // problems: red/amber outlines on the pieces they're about
    const outline = (kind, index, color, dash, pad = 0.08) => {
      const o = def[kind] && def[kind][index]
      if (!o) return
      if (kind === 'chains') {   // (along its line)
        const [a, e] = chainLine(o, def.planks[o.plank])
        ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = Math.max(ctx.lineWidth, 0.12 * s); ctx.lineCap = 'round'
        ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(X(a.x), Y(a.y)); ctx.lineTo(X(e.x), Y(e.y)); ctx.stroke(); ctx.globalAlpha = 1
        ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineWidth = 2
        return
      }
      const b = boxOf(kind, o)
      ctx.setLineDash(dash)
      ctx.strokeStyle = color
      ctx.strokeRect(X(b.x0 - pad), Y(b.y1 + pad), (b.x1 - b.x0 + 2 * pad) * s, (b.y1 - b.y0 + 2 * pad) * s)
      ctx.setLineDash([])
    }
    ctx.lineWidth = 2
    for (const p of problems.warnings) outline(p.kind, p.index, EDITOR.warning, [5, 4])
    for (const p of problems.errors) outline(p.kind, p.index, EDITOR.error, [5, 4])
    if (hover && !(sel && same(hover, sel)) && !inGroup(hover)) { ctx.lineWidth = 1.5; outline(hover.kind, hover.index, EDITOR.hover, []) }
    // several selected: each outlined (no handles); a box being drawn, and what it would pick
    ctx.lineWidth = 2
    for (const p of group) outline(p.kind, p.index, EDITOR.select, [], 0.1)
    if (drag && drag.type === 'box') {
      const b = boxRect(drag)
      ctx.lineWidth = 1.5
      for (const p of touching(b)) if (!inGroup(p) && !(sel && same(p, sel))) outline(p.kind, p.index, EDITOR.hover, [])
      ctx.fillStyle = hexA(EDITOR.select, 0.1)
      ctx.fillRect(X(b.x0), Y(b.y1), (b.x1 - b.x0) * s, (b.y1 - b.y0) * s)
      ctx.strokeStyle = EDITOR.select
      ctx.setLineDash([6, 4])
      ctx.strokeRect(X(b.x0), Y(b.y1), (b.x1 - b.x0) * s, (b.y1 - b.y0) * s)
      ctx.setLineDash([])
    }
    // selection + handles
    const o = piece(sel)
    if (o) {
      ctx.lineWidth = 2
      outline(sel.kind, sel.index, EDITOR.select, [], 0.1)
      if (sel.kind === 'cannons') {   // a line out to the aim handle
        const { pivot } = cannonParts(o), [[, hx, hy]] = pieceHandles('cannons', o)
        ctx.strokeStyle = EDITOR.select
        ctx.beginPath(); ctx.moveTo(X(pivot.x), Y(pivot.y)); ctx.lineTo(X(hx), Y(hy)); ctx.stroke()
      }
      for (const [, hx, hy] of pieceHandles(sel.kind, o, plankOf(sel.kind, o))) {
        ctx.fillStyle = EDITOR.handle
        ctx.strokeStyle = EDITOR.handleEdge
        ctx.lineWidth = 1.5
        ctx.fillRect(X(hx) - 5, Y(hy) - 5, 10, 10)
        ctx.strokeRect(X(hx) - 5, Y(hy) - 5, 10, 10)
      }
    }
    // the piece being drawn
    if (drag && drag.type === 'rect') {
      const x0 = Math.min(drag.x0, drag.x1), x1 = Math.max(drag.x0, drag.x1), y0 = Math.min(drag.y0, drag.y1), y1 = Math.max(drag.y0, drag.y1)
      ctx.fillStyle = hexA(tool === 'wall' ? theme.wall : tool === 'plank' ? LEVEL.plank.wood : theme.platform, 0.55)
      ctx.fillRect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s)
      ctx.strokeStyle = EDITOR.select
      ctx.lineWidth = 2
      ctx.strokeRect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s)
    } else if (drag && drag.type === 'chain') {   // the chain being hung: from the plank to where its hook would go
      const p = def.planks[drag.plank], hook = hookAt(drag.x1, drag.y1, drag.free)
      ctx.strokeStyle = EDITOR.select; ctx.lineWidth = 0.06 * s; ctx.setLineDash([0.12 * s, 0.1 * s])
      ctx.beginPath(); ctx.moveTo(X(p.x + drag.ax), Y(p.y + drag.ay)); ctx.lineTo(X(hook.hx), Y(hook.hy)); ctx.stroke(); ctx.setLineDash([])
      ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(X(hook.hx), Y(hook.hy), 0.1 * s, 0, Math.PI * 2); ctx.stroke()
    } else if (drag && drag.type === 'spikes') {
      const x0 = Math.min(drag.x0, drag.x1), x1 = Math.max(drag.x0, drag.x1)
      ctx.globalAlpha = 0.6
      drawPitchforks(ctx, { x: (x0 + x1) / 2, y: drag.y, w: Math.max(0.3, x1 - x0) }, X, Y, s)
      ctx.globalAlpha = 1
    } else if (!drag && cursor && tool !== 'select' && !hover) {
      // where a click would put it
      const ghost = { w: 1.4, length: 2.6, ...(tool === 'cannon' && CANNON.defaults) }
      const kind = TOOL_KINDS[tool]
      if (kind) {
        placePiece(kind, ghost, cursor.x, cursor.y, cursor.free, -1)
        ctx.globalAlpha = 0.5
        if (kind === 'spawns') drawSpawnMarker(ctx, ghost, theme.ink, X, Y, s)
        else if (kind === 'patches') drawPumpkin(ctx, X(ghost.x), Y(ghost.y + 0.32), 0.3 * s, 0, PUMPKIN_TYPES.classic)
        else if (kind === 'bales') drawBale(ctx, { x: ghost.x, y: ghost.y + BALE.h / 2, angle: 0, health: 1 }, X, Y, s)
        else if (kind === 'fires') { drawBonfire(ctx, ghost, X, Y, s, false); drawBonfire(ctx, ghost, X, Y, s, true) }
        else if (kind === 'cannons' && ghost.face !== undefined) { drawCannon(ctx, ghost, null, X, Y, s); drawCannonPath(ctx, ghost, true, X, Y, s) }
        ctx.globalAlpha = 1
      } else {
        ctx.fillStyle = EDITOR.select
        ctx.beginPath(); ctx.arc(X(snap(cursor.x, cursor.free)), Y(snap(cursor.y, cursor.free)), 4, 0, Math.PI * 2); ctx.fill()
      }
    }
  }

  // where a cannon's gourds go: a dotted line (stronger for the selected one)
  function drawCannonPath(ctx, c, strong, X, Y, s) {
    ctx.fillStyle = strong ? EDITOR.cannonPath.strong : EDITOR.cannonPath.faint
    cannonPath(c, def.platforms).forEach((p, i) => {
      if (i % 3) return
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), (strong ? 0.05 : 0.04) * s, 0, Math.PI * 2); ctx.fill()
    })
  }

  const api = {
    active: false,
    get dirty() { return json() !== savedJson },
    open(d) {
      def = JSON.parse(JSON.stringify(d))
      def.cannons = def.cannons || []   // (maps from before cannons)
      def.planks = def.planks || []     // (...and planks)
      def.chains = def.chains || []
      fillSpawns(def)   // (at least four, so they can't go missing)
      while (def.spawns.length < MIN_SPAWNS) def.spawns.push({ x: 5 + 7 * def.spawns.length, y: 4 })
      savedJson = json()
      tool = 'select'; sel = null; hover = null; drag = null; undo = []; redo = []; exitArmed = false; selKey = ''; openPop = null
      cam = { z: 1, u: W / 2, v: H / 2 }; panning = null; spaceDown = false
      api.active = true
      root.classList.add('open')
      setStatus('')
      refresh()
      tips.startIfNew()   // (the first time: the tips)
    },
    close() {
      api.active = false
      openPop = null
      tips.stop()
      root.classList.remove('open')
      canvas.style.cursor = ''
      canvas.style.background = ''
      delete MAPS[EDITOR_MAP_ID]
    },
    // room the toolbar takes up (the map is fit into the rest; the cards float over it)
    insets() {
      return { top: api.active ? bar.offsetHeight : 0, right: 0 }
    },
    // after the map's been fit into the window: zoom and pan it (the view's scale and offsets) as the camera says
    aim,
    // what render() draws: the map with its bales and ripe patches, no players
    snapshot() {
      return {
        time: 0, map: EDITOR_MAP_ID, players: [], pumpkins: [], holes: [], strikes: [], traps: [], cannons: [], movers: def.movers.map(m => ({ x: m.x, y: m.y })),
        bales: def.bales.map((b, i) => ({ id: i, x: b.x, y: b.y + BALE.h / 2, angle: 0, health: 1, frozen: false, sticky: false, floating: false })),
        patches: def.patches.map(p => ({ state: 'ripe', growth: 1, rot: 0, typeName: p.only || 'classic', superRare: false })),
        ...restingPlanks(def),
        timeScale: 1, transition: null, match: null,
      }
    },
    drawOverlay,
    onKey,
  }
  return api
}
