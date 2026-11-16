// Getting around the menus with a controller (see gamepad.js for its buttons): the D-pad or left stick
// moves a highlight to the nearest button that way (on whatever screen is up: no per-screen setup), A
// presses it, B backs out (like Esc), LB / RB flip through the Settings tabs, and left / right moves a
// slider. The highlight starts on a screen's first button (or, coming back to a screen, the one you were
// on), and only shows while you're using the controller (picking it back up: the first press just shows it).

const REPEAT_DELAY = 400, REPEAT_EVERY = 120   // ms: holding a direction keeps moving
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

// Which of rects is next from `from` going dir ('up', ...), or -1 if none is that way. Rects: { x, y, w, h }
// on screen (y down). Up / down: the next row that way, and in it the one closest across. Left / right:
// the next one along in your row (none past the end: it doesn't wrap onto another row).
export function nextRect(from, rects, dir) {
  const [dx, dy] = DIRS[dir]
  const mid = r => [r.x + r.w / 2, r.y + r.h / 2], [cx, cy] = mid(from)
  const way = rects.map((r, i) => {
    const [rx, ry] = mid(r)
    return { i, along: (rx - cx) * dx + (ry - cy) * dy, across: dx ? Math.abs(ry - cy) : Math.abs(rx - cx), r }
  }).filter(c => c.along >= 4)   // (in the same row or column counts as beside, not past)
  if (dx) {
    const inRow = way.filter(({ r }) => r.y < from.y + from.h && from.y < r.y + r.h)
    return inRow.length ? inRow.reduce((a, b) => (b.along < a.along ? b : a)).i : -1
  }
  if (!way.length) return -1
  const rowAt = Math.min(...way.map(c => c.along))
  return way.filter(c => c.along <= rowAt + 12).reduce((a, b) => (b.across < a.across ? b : a)).i   // (12px: a row's things can sit a bit unevenly)
}

let current = null       // the highlighted element
let lastRect = null      // (where it was: if it goes away, the nearest one to there takes over)
let lastScreen = null
const onScreen = new Map()   // screen → what was highlighted on it last (to come back to)
let was = {}             // the buttons last frame (to act once per press)
let heldDir = null, nextRepeat = 0
let wasShown = false

const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }
const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
// (data-pad-skip: not for the controller, e.g. the join code's box: it has its own keyboard)
const items = root => [...root.querySelectorAll('.screen.active :is(button, input, textarea)')].filter(el => !el.disabled && !el.hasAttribute('data-pad-skip') && visible(el))

function highlight(el) {
  if (current && current !== el) {
    current.classList.remove('pad-focus')
    if (document.activeElement === current) current.blur()   // (a text box we'd gone into)
  }
  current = el
  if (el) {
    onScreen.set(lastScreen, el)
    lastRect = rectOf(el)
    el.scrollIntoView({ block: 'nearest' })
  }
}

// Each frame while a menu's up. pad: readPads(...).menu; shown: whether to show the highlight (you're on
// the controller); screen: the menu's; opened: it just came up (buttons already held don't count till
// pressed again: holding B as Start pauses doesn't back right out); back: what B does (like Esc).
export function updateMenuNav(pad, { shown, screen, opened, back }) {
  if (opened) { was = { ...pad }; heldDir = Object.keys(DIRS).find(d => pad[d]) || null; nextRepeat = Infinity }
  const root = document.getElementById('menu')
  const list = items(root)
  if (screen !== lastScreen) {
    lastScreen = screen
    const back = onScreen.get(screen)
    highlight(list.includes(back) ? back : list[0] || null)
  } else if (!list.includes(current)) highlight((lastRect && nextNear(lastRect, list)) || list[0] || null)
  if (current) current.classList.toggle('pad-focus', shown)
  const revealing = shown && !wasShown   // (this press only shows where you are)
  wasShown = shown
  const before = was
  const pressed = b => pad[b] && !before[b]
  was = { ...pad }

  const dir = Object.keys(DIRS).find(d => pad[d]) || null
  const t = performance.now()
  const step = dir && (dir !== heldDir || t >= nextRepeat)
  if (dir !== heldDir) nextRepeat = t + REPEAT_DELAY
  else if (step) nextRepeat = t + REPEAT_EVERY
  heldDir = dir
  if (step && current && !revealing) move(dir, list)

  if (pressed('confirm') && current && !revealing) press(current)
  if (pressed('back')) back()
  if ((pressed('prevTab') || pressed('nextTab')) && !revealing) {
    const tab = flipTab(root, pressed('nextTab') ? 1 : -1)
    if (tab) highlight(tab)
  }
}

// the one nearest to a rect (when the highlighted one went away: rebuilt, or hidden)
function nextNear(rect, list) {
  const c = r => [r.x + r.w / 2, r.y + r.h / 2], [x, y] = c(rect)
  let best = null, bestD = Infinity
  for (const el of list) {
    const [ex, ey] = c(rectOf(el)), d = Math.hypot(ex - x, ey - y)
    if (d < bestD) { bestD = d; best = el }
  }
  return best
}

function move(dir, list) {
  if (current.type === 'range' && (dir === 'left' || dir === 'right')) {
    if (dir === 'left') current.stepDown(); else current.stepUp()
    current.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }
  const others = list.filter(el => el !== current)
  const i = nextRect(rectOf(current), others.map(rectOf), dir)
  if (i >= 0) highlight(others[i])
}

// A: press a button (or tick a box); a text box: go into it, to type
function press(el) {
  if (el.matches('input[type=range]')) return
  if (el.matches('textarea, input:not([type=checkbox])')) el.focus()
  else el.click()
}

// LB / RB: the tab before or after (the screen's tab row, if it has one): gives its button
function flipTab(root, by) {
  const tabs = [...root.querySelectorAll('.screen.active .tabs button')]
  if (!tabs.length) return null
  const at = tabs.findIndex(b => b.classList.contains('on'))
  const tab = tabs[(at + by + tabs.length) % tabs.length]
  tab.click()
  return tab
}

// Move the highlight to this screen's button for an action (e.g. on to Join once the code's typed).
export function highlightAct(act) {
  const el = document.querySelector(`#menu .screen.active [data-act="${act}"]`)
  if (el) highlight(el)
}
