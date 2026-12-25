// MAP PICTURES — a small still picture of a map, for My Maps' tiles: drawn by the game's own renderer,
// with nobody on it and nothing happening. Each map's is kept until the map changes, so the menu opens fast.
//   drawMapPicture(canvas, id)   draws map id's picture into the canvas (sized to fit: CSS scales it)
import { CONFIG } from '../config.js'
import { MAPS } from '../maps/builtin.js'
import { stillSnapshot } from '../game/snapshot.js'
import { createEffects } from './effects.js'
import { render } from './render.js'

const W = 320, H = W * CONFIG.view.h / CONFIG.view.w   // (CSS px: the tiles are smaller, so it stays sharp)
const kept = new Map()   // id → { key, canvas }

function paint(id, map, dpr) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const view = { s: W / CONFIG.view.w, ox: 0, oy: 0, w: W, h: H }
  render(ctx, view, stillSnapshot(id, map), createEffects(), { overlay: () => {}, locals: [] })   // (overlay: no HUD)
  return canvas
}

export function drawMapPicture(target, id) {
  const map = MAPS[id]
  if (!map) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const key = `${dpr}|${JSON.stringify({ ...map, theme: map.theme.name })}`
  let pic = kept.get(id)
  if (!pic || pic.key !== key) { pic = { key, canvas: paint(id, map, dpr) }; kept.set(id, pic) }
  target.width = pic.canvas.width
  target.height = pic.canvas.height
  target.getContext('2d').drawImage(pic.canvas, 0, 0)
}
