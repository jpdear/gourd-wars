// A controller (the browser's Gamepad API) → the same actions your keybinds give (see keybinds.js),
// plus which way the right stick points (twin-stick aiming: see controls.js). Buttons are by the
// browser's "standard" layout, which Xbox, PlayStation and Switch Pro pads all use.
//
// Your controller binds (this browser): one button per action, set on the Controls tab next to your
// keys. The left stick always moves (and crouches), the right stick always aims, Start always pauses, and
// the menus always use the D-pad / A / B / LB / RB (see menuNav.js), whatever the binds.
//
// readPad reads one controller; readPads reads several as one (any of them counts: solo play and the menus).
// A local game reads each on its own (see seats.js). Browsers only show a controller once you've pressed a button on it.
import { STORAGE_KEYS, loadJSON, saveJSON } from '../util/storage.js'

// standard-layout button numbers
const A = 0, B = 1, X = 2, LB = 4, RB = 5, RT = 7, START = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15, HOME = 16
export const PAD_RESERVED = [START, HOME]   // (can't be bound: pausing, and the system's own button)
const BUTTON_COUNT = 17

// --- your binds: action → button number, or null when an action has none (its button was moved to another) ---
const PAD_DEFAULTS = { left: LEFT, right: RIGHT, jump: A, crouch: DOWN, throw: RT, harvest: X, ragdoll: B }
export const padBinds = { ...PAD_DEFAULTS }
const bindable = b => Number.isInteger(b) && b >= 0 && b < BUTTON_COUNT && !PAD_RESERVED.includes(b)

export function loadPadBinds() {
  const saved = loadJSON(STORAGE_KEYS.padBinds) || {}
  for (const action in padBinds) {
    const b = saved[action]
    if (b === null || bindable(b)) padBinds[action] = b
  }
}

// Bind a button to an action; whichever action had it loses it (left with none, so you notice).
export function setPadBind(action, button) {
  for (const other in padBinds) if (padBinds[other] === button) padBinds[other] = null
  padBinds[action] = button
  saveJSON(STORAGE_KEYS.padBinds, padBinds)
}

export function resetPadBinds() {
  Object.assign(padBinds, PAD_DEFAULTS)
  saveJSON(STORAGE_KEYS.padBinds, padBinds)
}

// --- names to show: the way that controller labels them (style: 'xbox' or 'ps') ---
const DPAD = ['D-pad ↑', 'D-pad ↓', 'D-pad ←', 'D-pad →']
const NAMES = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', ...DPAD, 'Home'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', ...DPAD, 'PS'],
}
// e.g. 'RT', '□', 'D-pad ↓'; short: as small as it goes (for the harvest bubble: '↓')
export function padButtonName(button, style = 'xbox', short = false) {
  if (button === null || button === undefined) return short ? '?' : '—'
  const name = (NAMES[style] || NAMES.xbox)[button] || `Button ${button}`
  return short ? name.replace('D-pad ', '') : name
}
const styleOf = pad => (/054c|playstation|dualshock|dualsense/i.test(pad.id || '') ? 'ps' : 'xbox')

// --- reading the controllers ---
// the left stick, for moving (x, y: down is +); whatever the binds
const STICK = { left: x => x < -0.3, right: x => x > 0.3, crouch: (x, y) => y > 0.7 }

// in the menus (see menuNav.js): the left stick pushed mostly one way counts as that D-pad direction
const MENU_BUTTONS = {
  up: { buttons: [UP], stick: (x, y) => y < -0.5 && -y > Math.abs(x) },
  down: { buttons: [DOWN], stick: (x, y) => y > 0.5 && y > Math.abs(x) },
  left: { buttons: [LEFT], stick: (x, y) => x < -0.5 && -x > Math.abs(y) },
  right: { buttons: [RIGHT], stick: (x, y) => x > 0.5 && x > Math.abs(y) },
  confirm: { buttons: [A] },
  back: { buttons: [B] },
  prevTab: { buttons: [LB] },
  nextTab: { buttons: [RB] },
}

const AIM_DEADZONE = 0.35   // the right stick has to be pushed this far (0..1) to aim (less: keep the last aim)
const MOVE_DEADZONE = 0.2   // (left stick: less than this doesn't count as using the controller)

// What one controller is doing: { actions: { left, right, ... } (by binds), menu: { up, ..., confirm, back, ... },
// aim: unit {x, y} (up is +) or null if the right stick is near the middle, start, pressed: the button numbers
// held, style: how it labels its buttons ('xbox' / 'ps'), used (anything pressed or pushed) }. A missing or
// disconnected one reads as idle.
export function readPad(pad, binds = padBinds) {
  const actions = Object.fromEntries(Object.keys(binds).map(a => [a, false]))
  const menu = Object.fromEntries(Object.keys(MENU_BUTTONS).map(a => [a, false]))
  if (!pad || !pad.connected) return { actions, menu, aim: null, start: false, pressed: [], style: null, used: false }
  const pressed = new Set()
  pad.buttons.forEach((b, i) => { if (b.pressed) pressed.add(i) })
  const down = i => pressed.has(i)
  const [lx = 0, ly = 0, rx = 0, ry = 0] = pad.axes
  for (const action in binds) if (down(binds[action]) || STICK[action]?.(lx, ly)) actions[action] = true
  for (const [name, { buttons, stick }] of Object.entries(MENU_BUTTONS)) if (buttons.some(down) || stick?.(lx, ly)) menu[name] = true
  const r = Math.hypot(rx, ry)
  const aim = r > AIM_DEADZONE ? { x: rx / r, y: -ry / r } : null
  const used = !!aim || Math.hypot(lx, ly) > MOVE_DEADZONE || pressed.size > 0
  return { actions, menu, aim, start: pressed.has(START), pressed: [...pressed], style: styleOf(pad), used }
}

// Several controllers read as one (the same shape as readPad): any of them pressing something counts,
// so whichever you pick up works. pads: what navigator.getGamepads() gives (any of them may be null).
export function readPads(pads, binds = padBinds) {
  const all = [...pads].map(p => readPad(p, binds))
  const one = readPad(null, binds)
  const pressed = new Set()
  for (const r of all) {
    for (const k in one.actions) one.actions[k] ||= r.actions[k]
    for (const k in one.menu) one.menu[k] ||= r.menu[k]
    for (const b of r.pressed) pressed.add(b)
    one.aim ||= r.aim
    one.start ||= r.start
    one.used ||= r.used
    one.style ||= r.style
  }
  return { ...one, pressed: [...pressed], style: one.style || 'xbox' }
}
