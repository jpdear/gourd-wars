// MAP EDITOR (browser only)
// Edits one custom map (the MAP DATA format) right on the canvas. The map is drawn by the
// normal renderer (no players, nothing moving), and the editor draws its markers, handles
// and the piece being placed on top.

import { cannonParts } from '../../game/cannons.js'
import { BALE, TINE } from '../../game/level.js'
import { chainStart } from '../../game/planks.js'
import { SPAWN_ROOM } from '../../maps/mapData.js'
import { distToSegment } from '../../util/math.js'

export const EDITOR_MAP_ID = '__editor'   // (ids starting with __ stay out of the menus and rotation)
// Each tool: key (its shortcut letter), how (one line for the hint bar), hint (the whole story, for its tooltip).
export const EDITOR_TOOLS = [
  { id: 'select', label: 'Select', key: 'V', how: 'Click a piece to select it, or drag a box to select several.', hint: 'Click a piece to select it: drag it to move it, its white handles resize it. Drag a box (or Shift+click) to select several; Ctrl+A selects everything. Delete removes, Ctrl+D duplicates, arrows nudge.' },
  { id: 'platform', label: 'Platform', key: 'P', how: 'Drag to draw a platform (or click for a small one).', hint: 'Drag to draw a platform (or click for a small one).' },
  { id: 'wall', label: 'Wall', key: 'W', how: 'Drag to draw a wall or a ceiling.', hint: 'Drag to draw a wall or a ceiling. Walls are solid like platforms, but have no grass and don\'t count as floors.' },
  { id: 'mover', label: 'Moving Platform', key: 'M', how: 'Drag where it starts, then drag its see-through copy to where it goes.', hint: 'Drag to draw a moving platform where it starts. Then drag its see-through copy to where it goes: it slides back and forth between the two.' },
  { id: 'plank', label: 'Plank', key: 'K', how: 'Drag to draw a plank, then hang it up with the Chain tool.', hint: 'Drag to draw a plank (or click for a small one). Planks fall unless chains hold them up: use the Chain tool. One chain and it swings and tips; two or more and it\'s a hanging bridge.' },
  { id: 'chain', label: 'Chain', key: 'L', how: 'Press on a plank, then drag up to where the chain hangs from.', hint: 'Press on a plank where the chain should hold it, then drag up to where it hangs from and let go. Its hook snaps onto a platform or wall if one\'s close, or floats. Chains can be shot down, and players can grab them.' },
  { id: 'spikes', label: 'Pitchforks', key: 'F', how: 'Drag along a platform to lay a row of pitchforks.', hint: 'Drag along a platform to lay a row of pitchforks (they hurt and bounce you up).' },
  { id: 'fire', label: 'Bonfire', key: 'B', how: 'Click a platform to place a bonfire.', hint: 'Click to place a bonfire on a platform (burns, and hops you out).' },
  { id: 'cannon', label: 'Gourd Cannon', key: 'C', how: 'Click right next to a floor or wall, then drag its handle to aim.', hint: 'Click right next to a floor, wall or ceiling to mount a gourd cannon on it (it can\'t float). Drag its handle to aim it: further out fires faster. The dotted line is where its gourds go.' },
  { id: 'spawn', label: 'Spawn', key: 'S', how: 'Click a platform to add a spawn (a map has 4 to 8).', hint: 'Click to add a spawn: it lands on the platform under the cursor. A map has 4 to 8, and each map players start at random ones.' },
  { id: 'patch', label: 'Patch', key: 'G', how: 'Click a platform to plant a pumpkin patch.', hint: 'Click to plant a pumpkin patch on a platform. Select it to make it grow just one kind of pumpkin.' },
  { id: 'bale', label: 'Hay Bale', key: 'H', how: 'Click to place a hay bale (they stack).', hint: 'Click to place a hay bale. Bales stack on top of each other.' },
]
export const EDITOR_TOOL = Object.fromEntries(EDITOR_TOOLS.map(t => [t.id, t]))
// The toolbar's groups (Select sits on its own before them).
export const EDITOR_GROUPS = [
  { id: 'build', label: 'Build', tools: ['platform', 'wall', 'mover', 'plank', 'chain'] },
  { id: 'hazards', label: 'Hazards', tools: ['spikes', 'fire', 'cannon'] },
  { id: 'gameplay', label: 'Gameplay', tools: ['spawn', 'patch', 'bale'] },
]
export const PIECE_NAMES = { movers: 'Moving platform', platforms: 'Platform', spawns: 'Spawn', patches: 'Patch', bales: 'Hay bale', spikes: 'Pitchforks', fires: 'Bonfire', cannons: 'Gourd cannon', planks: 'Plank', chains: 'Chain' }
export const PIECE_KINDS = ['spawns', 'cannons', 'chains', 'patches', 'bales', 'fires', 'spikes', 'planks', 'movers', 'platforms']   // click order: top first
export const TOOL_KINDS = { spawn: 'spawns', patch: 'patches', bale: 'bales', fire: 'fires', cannon: 'cannons' }
// number fields for the selected piece: [prop, label, min, max]
export const PIECE_FIELDS = {
  platforms: [['x', 'X'], ['y', 'Y'], ['w', 'Width', 0.25, 32], ['h', 'Height', 0.25, 18]],
  spawns: [['x', 'X'], ['y', 'Y']],
  patches: [['x', 'X'], ['y', 'Y']],
  bales: [['x', 'X'], ['y', 'Y']],
  spikes: [['x', 'X'], ['y', 'Y'], ['w', 'Width', 0.3, 32]],
  fires: [['x', 'X'], ['y', 'Y'], ['w', 'Width', 0.4, 6]],
  movers: [['x', 'Start X'], ['y', 'Start Y'], ['x2', 'End X', 0, 32], ['y2', 'End Y', 0, 18], ['w', 'Width', 0.5, 32], ['h', 'Height', 0.25, 4],
    ['speed', 'Speed (m/s)', 0.5, 12], ['pause', 'Wait at ends (s)', 0, 5]],
  cannons: [['aim', 'Aim (°, 0 = right, 90 = up)', -180, 180], ['speed', 'Speed (m/s)', 4, 30], ['every', 'Seconds between shots', 0.5, 20], ['delay', 'First shot after (s)', 0, 20]],
  planks: [['x', 'X'], ['y', 'Y'], ['w', 'Width', 0.5, 32], ['h', 'Height', 0.1, 4]],
  chains: [['hx', 'Hook X', 0, 32], ['hy', 'Hook Y', 0, 18], ['ax', 'On the plank: X (from its middle)', -16, 16], ['ay', 'On the plank: Y (from its middle)', -2, 2]],
}
const CHAIN_PICK = 0.25   // how close (m) to a chain's line a click picks it
// a cannon's aim handle: out along its barrel, further for a faster shot
export const cannonHandle = c => { const { pivot, dir } = cannonParts(c), d = 0.5 + c.speed * 0.08; return { x: pivot.x + dir.x * d, y: pivot.y + dir.y * d } }
export const cannonSpeedAt = d => Math.max(4, Math.min(30, Math.round((d - 0.5) / 0.08 * 2) / 2))   // (the other way round)
export const moverEnd = m => ({ ...m, x: m.x2, y: m.y2 })   // the platform at the far end of its trip

// A chain from its hook to where it holds its plank: [hook, end].
export const chainLine = (c, plank) => [{ x: c.hx, y: c.hy }, plank ? chainStart(plank, c) : { x: c.hx, y: c.hy }]
// Does a click at (x, y) pick this chain? (Close to its line: its box would be far too big for a slanted one.)
export const onChain = (c, plank, x, y) => { const [a, b] = chainLine(c, plank); return distToSegment({ x, y }, a, b) < CHAIN_PICK }

// Outline of a piece (for clicking it and drawing its selection box). plank: a chain's plank.
export function pieceBox(kind, o, plank) {
  switch (kind) {
    case 'platforms': case 'movers': case 'planks': return { x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - o.h / 2, y1: o.y + o.h / 2 }
    case 'chains': {   // (needs its plank: see chainLine)
      const [a, b] = chainLine(o, plank), pad = 0.12
      return { x0: Math.min(a.x, b.x) - pad, x1: Math.max(a.x, b.x) + pad, y0: Math.min(a.y, b.y) - pad, y1: Math.max(a.y, b.y) + pad }
    }
    case 'spawns': return { x0: o.x - SPAWN_ROOM.halfW, x1: o.x + SPAWN_ROOM.halfW, y0: o.y, y1: o.y + SPAWN_ROOM.h }   // (the room it needs: see mapData.js)
    case 'patches': return { x0: o.x - 0.5, x1: o.x + 0.5, y0: o.y, y1: o.y + 0.75 }
    case 'bales': return { x0: o.x - BALE.w / 2, x1: o.x + BALE.w / 2, y0: o.y, y1: o.y + BALE.h }
    case 'spikes': return { x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y, y1: o.y + TINE.tip }
    case 'fires': return { x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y, y1: o.y + 0.9 }
    case 'cannons': {
      const { base, pivot, muzzle } = cannonParts(o), xs = [base.x - 0.45, base.x + 0.45, pivot.x, muzzle.x], ys = [base.y - 0.45, base.y + 0.45, pivot.y, muzzle.y]
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
    }
  }
}

// Resize handles of a piece: [id, x, y, cursor] (plank: a chain's plank)
export function pieceHandles(kind, o, plank) {
  if (kind === 'movers') return [...pieceHandles('platforms', o), ['end', o.x2, o.y2, 'move']]
  if (kind === 'chains') { const [a, b] = chainLine(o, plank); return [['hook', a.x, a.y, 'move'], ['end', b.x, b.y, 'move']] }
  if (kind === 'platforms' || kind === 'planks') {
    const b = pieceBox(kind, o), mx = o.x, my = o.y
    return [['tl', b.x0, b.y1, 'nwse-resize'], ['t', mx, b.y1, 'ns-resize'], ['tr', b.x1, b.y1, 'nesw-resize'], ['r', b.x1, my, 'ew-resize'],
      ['br', b.x1, b.y0, 'nwse-resize'], ['b', mx, b.y0, 'ns-resize'], ['bl', b.x0, b.y0, 'nesw-resize'], ['l', b.x0, my, 'ew-resize']]
  }
  if (kind === 'spikes' || kind === 'fires') return [['l', o.x - o.w / 2, o.y + 0.3, 'ew-resize'], ['r', o.x + o.w / 2, o.y + 0.3, 'ew-resize']]
  if (kind === 'cannons') { const h = cannonHandle(o); return [['aim', h.x, h.y, 'crosshair']] }
  return []
}

// A stand-in stick figure where a player starts.
// a spawn: a stick figure in the map's ink (spawns belong to nobody: no color, no number)
export function drawSpawnMarker(ctx, sp, color, X, Y, s) {
  ctx.strokeStyle = color
  ctx.lineWidth = 0.1 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(X(sp.x - 0.25), Y(sp.y)); ctx.lineTo(X(sp.x), Y(sp.y + 0.75)); ctx.lineTo(X(sp.x + 0.25), Y(sp.y))   // legs
  ctx.moveTo(X(sp.x), Y(sp.y + 0.75)); ctx.lineTo(X(sp.x), Y(sp.y + 1.4))                                      // body
  ctx.moveTo(X(sp.x - 0.3), Y(sp.y + 0.8)); ctx.lineTo(X(sp.x), Y(sp.y + 1.3)); ctx.lineTo(X(sp.x + 0.3), Y(sp.y + 0.8))   // arms
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(X(sp.x), Y(sp.y + 1.62), 0.22 * s, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineCap = 'butt'
}
