// Where the arena goes on the screen.
import { CONFIG } from '../config.js'
import { pixelRatio } from '../render/gfx.js'
import { app } from './state.js'

// Fit the arena (CONFIG.view, in meters) into the window, under the map editor's toolbar (which then zooms and pans it).
// (Call it whenever either changes size.)
export function resize() {
  const { canvas, ctx, view } = app
  const dpr = pixelRatio()   // (the screen's, or 1 with Sharpness on Performance)
  view.w = window.innerWidth
  view.h = window.innerHeight
  canvas.width = view.w * dpr
  canvas.height = view.h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const inset = app.editor.insets()
  const w = view.w - inset.right, h = view.h - inset.top
  view.s = Math.min(w / CONFIG.view.w, h / CONFIG.view.h)
  view.ox = (w - CONFIG.view.w * view.s) / 2
  view.oy = inset.top + (h - CONFIG.view.h * view.s) / 2
  if (app.editor.active) app.editor.aim()   // (its zoom and pan)
}
