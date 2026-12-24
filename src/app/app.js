// GAME LOOP (browser only): sets everything up, then each frame runs the session (see session.js:
// practice, hosting or joining) and draws what it gives back.
import { CONFIG } from '../config.js'
import { createGame, resetRound } from '../game/game.js'
import { createEffects, spawnEffect, updateEffects } from '../render/effects.js'
import { render } from '../render/render.js'
import { createMenu } from '../ui/menu.js'
import { createTuningPanel } from '../ui/tuning.js'
import { lerp } from '../util/math.js'
import { aimPoint, mouseLocked, padStyle, setupControls, takeInput, takeInputs, updateGamepad, updateMouseLock, usingController } from './controls.js'
import { couchViews } from './couch.js'
import { loadPadBinds, padBinds, padButtonName } from './gamepad.js'
import { createMapEditor, loadMyMaps } from './customMaps.js'
import { binds, keyName, loadBinds } from './keybinds.js'
import { onMenuAction } from './menus.js'
import { advanceSession, holdStill, localGame, mode, sessionStatus } from './session.js'
import { graphics, loadGraphics } from './graphics.js'
import { changeDummies, dummyCount, loadSettings, prefs, showSettings } from './settings.js'
import { app, now } from './state.js'
import { resize } from './view.js'

export function boot() {
  app.canvas = document.getElementById('game')
  app.ctx = app.canvas.getContext('2d')
  loadGraphics()   // (your graphics settings: before anything's drawn)
  // the canvas only draws with a web font once it's loaded: ask for both now (the frame loop picks them
  // up when they arrive; until then it falls back to the next font in the list)
  for (const f of ['400 20px "Luckiest Guy"', '500 20px Fredoka']) document.fonts.load(f).catch(() => {})
  const game = app.game = createGame()
  window.game = game   // handy for poking at from the browser dev console
  app.effects = createEffects()
  app.tuning = createTuningPanel(game)

  // (in this order: the saved practice map may be a custom map, and the menus list them)
  loadMyMaps()
  loadSettings(game)
  loadBinds()
  loadPadBinds()
  app.menu = createMenu(onMenuAction)
  showSettings()
  app.menu.showGraphics(graphics)
  resetRound(game)   // load the saved map choice
  changeDummies(dummyCount)
  createMapEditor()

  resize()
  window.addEventListener('resize', resize)
  setupControls()

  requestAnimationFrame(frame)
  // Browsers pause requestAnimationFrame in background tabs. While hidden, a tiny
  // worker keeps the game ticking so an online match doesn't freeze or time out.
  startBackgroundTicker(() => { if (document.hidden) update(performance.now()) })
}

// --- main loop ---
let last = performance.now()

// this computer's side of the session: the input of whoever's playing here, and showing what happened
const local = {
  takeInput,
  takeInputs,
  show: events => { for (const ev of events) spawnEffect(app.effects, ev) },
}

function update(ms) {
  const { effects, ui, editor } = app
  const elapsed = Math.min(0.25, (ms - last) / 1000)
  last = ms
  ui.fps = lerp(ui.fps, 1 / Math.max(elapsed, 1e-3), 0.05)
  ui.overlay = editor.active ? editor.drawOverlay : null
  updateGamepad()
  ui.aim = aimPoint()   // (for the aim line)
  updateMouseLock()
  document.documentElement.classList.toggle('pad-mode', usingController())   // (hides the cursor: see menu.css)
  ui.crosshair = mouseLocked() && !usingController() && mode !== 'couch'   // (the real cursor is hidden while it's locked; a controller aims with the sight alone)
  ui.damageNumbers = prefs.damageNumbers
  const harvestKey = usingController() ? padButtonName(padBinds.harvest, padStyle(), true) : keyName(binds.harvest, true)   // (for the bubble over a patch you could pick)
  // who's playing on this screen: you, or in a local game everyone (each with their own sight and harvest bubble)
  ui.locals = mode === 'couch' ? couchViews() : [{ slot: ui.localIndex, aim: ui.aim, harvestKey }]
  if (editor.active) {   // the game holds still while you edit
    holdStill()
    app.snap = editor.snapshot()
    updateEffects(effects, elapsed)
    ui.message = ''
    return
  }

  const snap = app.snap = advanceSession(elapsed, local)
  updateEffects(effects, elapsed * (snap ? snap.timeScale ?? 1 : 1))   // particles slow down in slow motion

  // HUD + debug text
  const status = sessionStatus(snap, ui.localIndex)
  ui.hud = status.hud
  ui.message = now() < app.flash.until ? app.flash.text : status.wait
  const game = ui.game = localGame()
  if (ui.debug) {
    const me = game ? game.players[0] : null
    ui.debugLines = [
      `fps ${ui.fps.toFixed(0)}  ${status.debug[0]}`,
      me ? `grounded ${me.grounded}  groundDist ${me.groundDist === null ? '-' : me.groundDist.toFixed(2)}` : status.debug[1],
      me && game.players[1] ? `stun ${Math.max(0, me.stunTimer).toFixed(2)}  vx ${me.torso.getLinearVelocity().x.toFixed(1)}  ${game.players[1].name} stagger ${game.players[1].staggerMeter.toFixed(0)}/${CONFIG.damage.staggerAt}  dmg ${game.players[1].damageTaken.toFixed(0)}` : '',
      `pumpkins ${snap ? snap.pumpkins.length : 0}  particles ${effects.particles.length}`,
    ]
  }
}

function frame(ms) {
  update(ms)
  render(app.ctx, app.view, app.snap, app.effects, app.ui)
  requestAnimationFrame(frame)
}

function startBackgroundTicker(onTick) {
  try {
    const src = 'setInterval(() => postMessage(0), 1000 / 60)'
    const worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
    worker.onmessage = onTick
  } catch (e) {
    setInterval(onTick, 1000 / 60)   // fallback: slowed down in background tabs, but better than nothing
  }
}
