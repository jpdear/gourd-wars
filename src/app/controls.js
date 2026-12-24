// Keyboard and mouse → the local player's input (see game/input.js), by your keybinds (see
// keybinds.js), plus the keys that aren't for playing: Esc (the menus) and ` (debug).
//
// With Lock Mouse on (Settings → Gameplay; off by default, since the browser shows a notice each time it
// locks), the mouse is locked to the game while you play (pointer lock: the cursor can't wander
// off onto another screen or the taskbar and take the game out of focus) and we draw a crosshair instead
// (see render/render.js). It's locked by the click that starts or resumes play (or the first click
// on the game: that click doesn't throw), and let go whenever a menu, the map editor or the tuning
// panel is up. Esc lets go too (the browser's rule) and opens the pause menu.
//
// A controller works too (see gamepad.js): its buttons count along with your keys, Start pauses, and
// the right stick aims (twin-stick: the way you push it, from your player; let go and the aim stays).
// Whichever you touched last, mouse or controller, is what aims. In the menus it gets you around
// (see menuNav.js). Every controller counts as yours, except in a local game (see couch.js): there each
// controller plays its own player, and only the players' controllers get around the menus.
import { CONFIG } from '../config.js'
import { emptyInput } from '../game/input.js'
import { snapPlayer } from '../game/snapshot.js'
import { couchMenuPads, takeCouchInputs, updateCouch } from './couch.js'
import { PAD_RESERVED, readPads } from './gamepad.js'
import { updateMenuNav } from './menuNav.js'
import { RESERVED_KEYS, binds } from './keybinds.js'
import { closeListSettings, closeMatchSettings, closeSettings, onMenuAction, openPauseMenu } from './menus.js'
import { mode } from './session.js'
import { prefs } from './settings.js'
import { app, showMessage } from './state.js'

const keys = new Set()     // held: key codes and mouse buttons ('Mouse0'-'Mouse4')
const tapped = new Set()   // pressed since the last physics step (so quick taps aren't missed)
const mouse = { x: 0, y: 0 }
const held = code => keys.has(code) || tapped.has(code)
const press = code => { keys.add(code); tapped.add(code) }

// the controller: what it's doing (read each frame), actions pressed since the last physics step,
// which way the right stick last aimed (unit, up is +), and whether it's what you're aiming with.
// Ignored: buttons held since a menu was up (the A that pressed Resume doesn't jump), until let go.
let pad = readPads([])
const padTapped = new Set()
const ignored = new Set()
let menuWasOpen = false
const padHeld = action => pad.actions[action] && !ignored.has(action)
let padAim = null
let usingPad = false
export const usingController = () => usingPad
const PAD_REACH = 30   // m: how far out the stick's aim point goes (far, so it's the same way from your shoulders as from your middle)

// Waiting for the key (or mouse button) to bind on the Controls tab: called with its code, or
// null if Esc cancelled. The clicks that come with a mouse button bound this way don't count.
let capturing = null
let swallowing = false   // (from that mouse button going down until just after it comes back up)
export function captureBind(done) { capturing = done }
function finishCapture(code) {
  const done = capturing
  capturing = null
  done(code)
}

// Waiting for the controller button to bind (the same, for your controller binds: see gamepad.js): called
// with its number, or null if cancelled (Start or Esc, or leaving Settings). Only a fresh press counts
// (not the A still down from picking the action).
let padCapturing = null
export function capturePadBind(done) { padCapturing = done }
function finishPadCapture(button) {
  const done = padCapturing
  padCapturing = null
  done(button)
}

// Stop waiting for either (picking another action to bind).
export function stopCapture() {
  if (capturing) finishCapture(null)
  if (padCapturing) finishPadCapture(null)
}

// how the controller you're using labels its buttons ('xbox' / 'ps': see gamepad.js)
export const padStyle = () => pad.style

// Esc in a menu: back out of it
// (not the Host screen: backing out of it closes the game you're hosting, so that takes its Back button)
const ESC_FROM = {
  paused: () => app.menu.hide(),
  play: () => onMenuAction('play-back'),
  couch: () => onMenuAction('couch-back'),
  join: () => onMenuAction('leave'),
  feedback: () => onMenuAction('feedback-back'),
  maps: () => onMenuAction('maps-back'),        // (the Map Editor's list: back to the main menu)
  import: () => onMenuAction('show-maps'),      // (Import a Map / Map Code: back to the list)
  export: () => onMenuAction('show-maps'),
  pumpkins: closeListSettings,
  match: closeMatchSettings,
  settings: closeSettings,
}

const backOut = () => { if (ESC_FROM[app.menu.screen]) ESC_FROM[app.menu.screen]() }

// B in a menu: like Esc, but on these screens it does this first (true: that was it)
const PAD_BACK_FIRST = {
  join: () => app.menu.deleteJoinCode(),   // (a character off the code; once it's empty, Back)
  couch: () => true,   // (the lobby: B gets that player up, see couch.js)
}
const padBack = () => PAD_BACK_FIRST[app.menu.screen]?.() || backOut()

// Start in a menu, by screen (on the rest: nothing)
const START_IN = {
  paused: () => app.menu.hide(),
  couch: () => onMenuAction('couch-start'),
  join: () => onMenuAction('connect'),
}

const canLockMouse = () => prefs.lockMouse && !!app.canvas.requestPointerLock
const playing = () => !app.menu.open && !app.editor.active && !app.ui.debug
export const mouseLocked = () => document.pointerLockElement === app.canvas
let lockWorks = true   // (false after the browser turned us down: clicks throw again, instead of only locking)
let unlockedAt = -Infinity   // (when the browser let go of the mouse: Esc may arrive too, just after)

function lockMouse() {
  if (!canLockMouse() || mouseLocked() || !playing()) return
  const p = app.canvas.requestPointerLock()
  if (p && p.catch) p.catch(() => {})   // (reported by pointerlockerror too)
}

// Each frame: let go of the mouse if a menu (or the editor, or the tuning panel) came up.
export function updateMouseLock() {
  if (mouseLocked() && !(playing() && prefs.lockMouse)) document.exitPointerLock()
}

export function setupControls() {
  const { canvas, ui, menu, editor, tuning } = app
  window.addEventListener('keydown', e => {
    if (capturing) {
      e.preventDefault()
      if (e.code === 'Escape') finishCapture(null)
      else if (!RESERVED_KEYS.includes(e.code)) finishCapture(e.code)
      return
    }
    if (padCapturing && e.code === 'Escape') {
      e.preventDefault()
      finishPadCapture(null)
      return
    }
    // typing a code, a map name, feedback, ...: keys are for the text box (but Esc still backs out of a menu screen)
    const box = e.target.closest && e.target.closest('input, textarea, select')
    if (box && !(e.code === 'Escape' && menu.open && box.closest('#menu'))) return
    if (editor.active) { editor.onKey(e); return }
    if (e.code === 'Backquote') {
      ui.debug = !ui.debug
      tuning.setVisible(ui.debug)
    }
    if (e.code === 'Escape') {
      if (performance.now() - unlockedAt < 300) return   // (this Esc let go of the mouse: that already opened the pause menu)
      if (!menu.open) openPauseMenu()
      else backOut()
    }
    // (no scrolling the page, and no browser shortcuts on your keys while you play; Ctrl/Cmd ones still work)
    const bound = playing() && !e.ctrlKey && !e.metaKey && Object.values(binds).includes(e.code)
    if (bound || ['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault()
    press(e.code)
  })
  window.addEventListener('keyup', e => keys.delete(e.code))
  window.addEventListener('blur', () => keys.clear())
  window.addEventListener('mousemove', e => {
    if (e.movementX || e.movementY) usingPad = false
    if (!mouseLocked()) { mouse.x = e.clientX; mouse.y = e.clientY; return }
    const { view } = app   // locked: move our own cursor, kept over the arena
    mouse.x = Math.min(Math.max(mouse.x + e.movementX, view.ox), view.ox + CONFIG.view.w * view.s)
    mouse.y = Math.min(Math.max(mouse.y + e.movementY, view.oy), view.oy + CONFIG.view.h * view.s)
  })
  window.addEventListener('mousedown', e => {
    if (!capturing) return
    e.preventDefault()
    e.stopPropagation()
    swallowing = true
    finishCapture('Mouse' + e.button)
  }, true)
  window.addEventListener('mouseup', () => { if (swallowing) setTimeout(() => { swallowing = false }) }, true)   // (its click comes right after)
  for (const type of ['click', 'auxclick', 'contextmenu']) {
    window.addEventListener(type, e => {
      if (capturing || swallowing) { e.preventDefault(); e.stopPropagation() }
    }, true)
  }
  canvas.addEventListener('mousedown', e => {
    usingPad = false
    if (e.button !== 0) e.preventDefault()   // (no middle-click scrolling)
    if (e.button === 0 && canLockMouse() && lockWorks && !mouseLocked() && playing()) return   // (just grabbing the mouse: see the click below)
    press('Mouse' + e.button)
  })
  // a click on the game, or on a menu button that starts or resumes play (its action has run by now)
  window.addEventListener('click', lockMouse)
  document.addEventListener('pointerlockchange', () => {
    if (mouseLocked()) { lockWorks = true; return }
    unlockedAt = performance.now()
    if (playing()) openPauseMenu()   // (Esc, or the window lost focus)
  })
  document.addEventListener('pointerlockerror', () => { lockWorks = false })
  window.addEventListener('mouseup', e => {
    keys.delete('Mouse' + e.button)
    if (e.button === 3 || e.button === 4) e.preventDefault()   // (the side buttons: not back/forward in the browser)
  })
  canvas.addEventListener('contextmenu', e => e.preventDefault())
  window.addEventListener('gamepadconnected', () => showMessage('Controller connected'))
}

// Each frame: read the controller. Start opens the pause menu (or closes it); in a menu, it gets you
// around (B, while waiting for a key to bind: cancel, like Esc; waiting for a controller button: that's it).
// Then a local game gets its turn (after the menus: the A that pressed Open Lobby joins).
export function updateGamepad() {
  const pads = navigator.getGamepads ? [...navigator.getGamepads()] : []
  updatePad(pads)
  updateCouch(pads, mode === 'couch')
}

function updatePad(pads) {
  const { menu, editor } = app
  const was = pad
  pad = readPads(mode === 'couch' ? couchMenuPads(pads) : pads)
  if (mode === 'couch' && readPads(pads).used) usingPad = true   // (a spare controller still shows the highlight)
  for (const action of ignored) if (!pad.actions[action]) ignored.delete(action)
  for (const action in pad.actions) {
    if (pad.actions[action] && (menu.open || editor.active)) ignored.add(action)
    if (padHeld(action)) padTapped.add(action)
  }
  if (pad.aim) padAim = pad.aim
  if (pad.used) usingPad = true
  if (editor.active) return
  if (pad.start && !was.start) {
    if (!menu.open) openPauseMenu()
    else START_IN[menu.screen]?.()
  }
  const opened = menu.open && !menuWasOpen
  menuWasOpen = menu.open
  if (padCapturing && !(menu.open && menu.screen === 'settings')) finishPadCapture(null)
  if (!menu.open) return
  if (padCapturing) {
    const button = pad.pressed.find(b => !was.pressed.includes(b) && !PAD_RESERVED.includes(b))
    if (pad.start && !was.start) finishPadCapture(null)
    else if (button !== undefined) finishPadCapture(button)
  } else if (capturing) { if (pad.menu.back && !was.menu.back) finishCapture(null) }
  else updateMenuNav(pad.menu, { shown: usingPad, screen: menu.screen, opened, back: padBack })
}

// Forget what's held (e.g. coming back from the map editor).
export function clearControls() {
  keys.clear()
  tapped.clear()
  padTapped.clear()
}

// Where you're aiming, in arena meters: where the mouse points, or out from your player the way the
// right stick last pointed (until it has, or while you're not in the game: still the mouse).
let lastAim = { x: 0, y: 0 }
export function aimPoint() {
  const me = usingPad && padAim && app.snap && snapPlayer(app.snap, app.ui.localIndex)
  if (me) {
    const [x, y] = me.parts[0]   // (the torso)
    return (lastAim = { x: x + padAim.x * PAD_REACH, y: y + padAim.y * PAD_REACH })
  }
  if (usingPad && padAim) return lastAim   // (dead, or waiting to join in: keep aiming where you were)
  const { view } = app
  return (lastAim = { x: (mouse.x - view.ox) / view.s, y: CONFIG.view.h - (mouse.y - view.oy) / view.s })
}

// The input of everyone playing on this computer for one physics step, by slot: yours, or in a local game
// each controller's player's.
export function takeInputs() {
  if (mode !== 'couch') return [takeInput()]
  takeInput()   // (the keyboard's taps: used up, unused)
  return takeCouchInputs()
}

// Your input for one physics step. Keys tapped since the last step count as pressed, and are used
// up by this (so a quick tap between two steps isn't missed, and counts once).
export function takeInput() {
  const input = readInput()
  tapped.clear()
  padTapped.clear()
  return input
}

function readInput() {
  const { x: aimX, y: aimY } = aimPoint()
  if (app.menu.open) return { ...emptyInput(), aimX, aimY }   // no controls while the menu is up
  return {
    ...Object.fromEntries(Object.keys(binds).map(action => [action, held(binds[action]) || padHeld(action) || padTapped.has(action)])),
    aimX, aimY,
  }
}
