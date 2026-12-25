// MENU (the HTML card in #menu, plus the title art behind the out-of-game screens and the main menu's logo:
// see titleArt.js). Builds the rows that come from data (match length, maps, pumpkins, keybinds, feedback
// categories) and shows things; what the buttons do is in app/menus.js.

import { MATCH_MODES } from '../game/match.js'
import { PUMPKIN_TYPES, RATE_LABELS, SPAWNABLE_TYPES, SPAWN_RATES } from '../game/pumpkinTypes.js'
import { BIND_ACTIONS, keyName } from '../app/keybinds.js'
import { padButtonName } from '../app/gamepad.js'
import { CATEGORIES, LIMITS } from '../app/feedback.js'
import { GRAPHICS, canFullscreen } from '../app/graphics.js'
import { MAX_PLAYERS } from '../config.js'
import { playerColor, playerName } from '../render/gfx.js'
import { drawMapPicture } from '../render/mapPicture.js'
import { BUILTIN_MAP_IDS, MAPS, mapGroups } from '../maps/builtin.js'
import { CODE_ALPHABET, CODE_LENGTH } from '../net/protocol.js'
import { GAME_VERSION } from '../version.js'
import { createTitleArt } from './titleArt.js'

export function createMenu(onAction) {
  const root = document.getElementById('menu')
  createTitleArt(root)
  let screen = 'main'
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]')
    if (btn) { btn.blur(); onAction(btn.dataset.act) }
  })
  // match length block (on the Match Settings screen)
  for (const el of root.querySelectorAll('.match-settings')) {
    el.innerHTML = `<p class="label">Match Length</p>
      <div class="seg"><button data-act="mode:rounds">Rounds</button><button data-act="mode:wins">First To</button><button data-act="mode:endless">Endless</button></div>
      <div class="stepper"><button data-act="num-down">−</button><span data-text="match-num"></span><button data-act="num-up">+</button></div>`
  }
  // pumpkin spawn settings: one row per type, under column headings
  const rates = Object.keys(SPAWN_RATES)
  root.querySelector('.pumpkin-list').innerHTML = '<div class="pk-head"><span class="pk-name"></span><span>Enabled</span><span>Rarity</span></div>' + SPAWNABLE_TYPES.map(k => `
    <div class="pk-row" data-type="${k}">
      <span class="dot" style="background:${PUMPKIN_TYPES[k].color}"></span>
      <span class="pk-name">${PUMPKIN_TYPES[k].name}</span>
      <button class="pk-on" data-act="pk-toggle:${k}">On</button>
      <div class="seg">${rates.map(r => `<button data-act="pk-rate:${k}:${r}">${RATE_LABELS[r]}</button>`).join('')}</div>
    </div>`).join('')
  // binds: one row per action, its key and its controller button
  root.querySelector('.bind-list').innerHTML = '<div class="toggle-row bind-head"><span></span><span>Keyboard</span><span>Controller</span></div>' +
    BIND_ACTIONS.map(([action, label]) => `<div class="toggle-row"><span>${label}</span>` +
      `<button class="bind" data-act="bind:${action}"></button><button class="bind" data-act="padbind:${action}"></button></div>`).join('')
  // graphics and accessibility settings: one row each on its tab, from GRAPHICS (choices: a segmented row;
  // a slider: a range with its value), plus Fullscreen at the end of Graphics (if the browser can)
  for (const [name, spec] of Object.entries(GRAPHICS)) {
    const control = spec.slider
      ? `<div class="slider"><input type="range" min="${spec.slider.min}" max="${spec.slider.max}" step="${spec.slider.step}" data-gfx="${name}"><span data-text="gfx-${name}"></span></div>`
      : `<div class="seg">${spec.choices.map(([k, label]) => `<button data-act="gfx:${name}:${k}">${label}</button>`).join('')}</div>`
    root.querySelector(`.gfx-list[data-tab=${spec.tab}]`).insertAdjacentHTML('beforeend', `<div class="toggle-row gfx-row"><span>${spec.label}</span>${control}</div>`)
  }
  if (canFullscreen()) root.querySelector('.gfx-list[data-tab=graphics]').insertAdjacentHTML('beforeend', '<div class="toggle-row gfx-row"><span>Fullscreen</span><button data-act="fullscreen" data-text="fullscreen-label">Enter Fullscreen</button></div>')
  for (const input of root.querySelectorAll('input[data-gfx]')) input.addEventListener('input', () => onAction(`gfx:${input.dataset.gfx}:${input.value}`))
  document.addEventListener('fullscreenchange', () => { for (const el of root.querySelectorAll('[data-text=fullscreen-label]')) el.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Enter Fullscreen' })
  // The map pickers (rebuilt whenever custom maps change): a row per theme (see mapGroups), each opening to
  // its maps. Two of them: 'rot', the rotation (a theme's On/Off turns all its maps on or off, its maps turn
  // on and off one by one), and 'map', the practice map (pick one). One theme open at a time in each.
  const PICKERS = { rot: { el: '.map-rotation', label: 'Maps', toggle: true }, map: { el: '.map-select', label: 'Practice Map', toggle: false } }
  const openGroup = { rot: null, map: null }
  let groups = []
  const groupOf = id => groups.find(g => g.ids.includes(id))
  const buildMapButtons = () => {
    groups = mapGroups()
    for (const [kind, picker] of Object.entries(PICKERS)) {
      if (!groups.some(g => g.key === openGroup[kind])) openGroup[kind] = null
      for (const el of root.querySelectorAll(picker.el)) {
        el.innerHTML = `<p class="label">${picker.label} <span class="group-total" data-text="${kind}-total"></span></p><div class="map-groups">` + groups.map(g => `
          <div class="map-group" data-group="${g.key}">
            <div class="group-row">
              <button class="group-open" data-act="${kind}-open:${g.key}"><canvas data-pic="${g.ids[0]}"></canvas><span class="group-name">${g.name}</span><span class="group-count"></span><span class="caret"></span></button>
              ${picker.toggle ? `<button class="pk-on" data-act="rot-theme:${g.key}">On</button>` : ''}
            </div>
            <div class="map-chips">${g.ids.map(id => `<button data-act="${kind}:${id}"></button>`).join('')}</div>
          </div>`).join('') + '</div>'
        for (const b of el.querySelectorAll('.map-chips button')) b.textContent = MAPS[b.dataset.act.split(':')[1]].name   // (names as plain text)
        showOpen(kind)
      }
    }
  }
  const showOpen = kind => {
    for (const el of root.querySelectorAll(`${PICKERS[kind].el} .map-group`)) {
      const open = el.dataset.group === openGroup[kind]
      el.classList.toggle('open', open)
      el.querySelector('.caret').textContent = open ? '▾' : '▸'
      el.querySelector('.group-open').setAttribute('aria-expanded', open)
    }
  }
  // the themes' pictures: drawn the first time Match Settings opens (not while the game is starting up)
  const drawGroupPictures = () => { for (const c of root.querySelectorAll('.map-groups canvas:not([data-drawn])')) { drawMapPicture(c, c.dataset.pic); c.dataset.drawn = '' } }
  buildMapButtons()
  for (const el of root.querySelectorAll('.dummy-select')) {
    el.innerHTML = `<p class="label">Practice Dummies</p>
      <div class="stepper"><button data-act="dummies-down">−</button><span data-text="dummy-count"></span><button data-act="dummies-up">+</button></div>`
  }
  root.querySelector('[data-text=version]').textContent = 'v' + GAME_VERSION
  root.querySelector('.dup-builtin').innerHTML = BUILTIN_MAP_IDS.map(id => `<button data-act="dup:${id}"><canvas data-pic="${id}"></canvas><span>${MAPS[id].name}</span></button>`).join('')
  const mapCodeInput = root.querySelector('[data-input=map-code]'), exportInput = root.querySelector('[data-input=export-code]')
  const codeInput = root.querySelector('[data-input=join-code]')
  root.querySelector('.code-grid').innerHTML = [...CODE_ALPHABET].map(c => `<button data-act="code-key:${c}">${c}</button>`).join('')
  // Feedback: the category buttons, and the message's character count as you type
  root.querySelector('.feedback-cats').innerHTML = CATEGORIES.map(c => `<button data-act="feedback-cat:${c}">${c}</button>`).join('')
  const messageInput = root.querySelector('[data-input=feedback-message]')
  const nameInput = root.querySelector('[data-input=feedback-name]'), emailInput = root.querySelector('[data-input=feedback-email]')
  const systemInput = root.querySelector('[data-input=feedback-system]')
  const showCount = () => { root.querySelector('[data-text=feedback-count]').textContent = `${messageInput.value.length} / ${LIMITS.message}` }
  messageInput.addEventListener('input', showCount)
  // out of the game: the title art behind the card instead of the arena (screens that can be either,
  // like Settings, are told which by whoever opens them)
  const SOLID_SCREENS = ['main', 'play', 'couch', 'join', 'feedback', 'maps', 'import', 'export']
  codeInput.addEventListener('keydown', e => { if (e.key === 'Enter') onAction('connect') })
  return {
    get open() { return root.classList.contains('open') },
    get screen() { return screen },
    get solid() { return root.classList.contains('solid') },
    // title: in place of the screen's own data-title; solid: in place of SOLID_SCREENS
    show(name, { title, solid = SOLID_SCREENS.includes(name) } = {}) {
      screen = name
      root.classList.add('open')
      root.classList.toggle('solid', solid)
      root.dataset.screen = name
      for (const el of root.querySelectorAll('.screen')) {
        el.classList.toggle('active', el.dataset.screen === name)
        if (el.dataset.screen === name) this.setText('menu-title', title || el.dataset.title)
      }
      if (name === 'match') drawGroupPictures()
      if (name === 'join') setTimeout(() => codeInput.focus(), 0)
      if (name === 'feedback') setTimeout(() => messageInput.focus(), 0)
      if (name === 'import') { mapCodeInput.value = ''; setTimeout(() => mapCodeInput.focus(), 0) }
    },
    hide() { root.classList.remove('open') },
    setText(key, text) { for (const el of root.querySelectorAll(`[data-text=${key}]`)) el.textContent = text },
    // show/hide elements marked data-show="key"
    setShown(key, shown) { for (const el of root.querySelectorAll(`[data-show=${key}]`)) el.classList.toggle('hidden', !shown) },
    get joinCode() { return codeInput.value.trim().toUpperCase() },
    // the controller's keyboard for the code: one more character (true if there was room), or one off the end (true if there was one)
    typeJoinCode(ch) {
      if (codeInput.value.length >= CODE_LENGTH) return false
      codeInput.value += ch
      return true
    },
    deleteJoinCode() {
      if (!codeInput.value) return false
      codeInput.value = codeInput.value.slice(0, -1)
      return true
    },
    get mapCode() { return mapCodeInput.value },
    // the Feedback screen: what's typed in it, the picked category, and emptying it after a send
    // (system: whether they ticked Send System Information)
    get feedback() { return { message: messageInput.value, name: nameInput.value, email: emailInput.value, system: systemInput.checked } },
    // The local game's lobby: a seat per color (filled in its color, or waiting), and whether enough have joined.
    showCouchSeats(slots, min) {
      const seats = root.querySelector('.seats')
      const html = [...Array(MAX_PLAYERS).keys()].map(k => slots.includes(k)
        ? `<div class="seat on" style="--seat:${playerColor(k)}">${playerName(k)}</div>`
        : '<div class="seat">Press A</div>').join('')
      if (seats.innerHTML !== html) seats.innerHTML = html
      this.setText('couch-status', slots.length < min ? `Waiting for players (${min} or more)` : `${slots.length} players ready!`)
    },
    showFeedbackCategory(cat) {
      for (const b of root.querySelectorAll('[data-act^="feedback-cat:"]')) b.classList.toggle('on', b.dataset.act === 'feedback-cat:' + cat)
    },
    clearFeedback() { messageInput.value = nameInput.value = emailInput.value = ''; showCount() },
    showExportCode(code) { exportInput.value = code; setTimeout(() => exportInput.select(), 0) },
    // the My Maps grid: a tile per map (its picture, name, Play / Edit, and a ··· menu: Make a Copy, Map Code,
    // Delete). more: the map whose ··· menu is open; sure: the map whose Delete was clicked once. (Names are
    // shown as plain text: they can come from anywhere.) Draws the built-in maps' pictures too.
    showMyMaps(defs, { more = null, sure = null } = {}) {
      const list = root.querySelector('.my-maps')
      list.replaceChildren(...defs.map(d => {
        const playable = MAPS[d.id] && MAPS[d.id].playable !== false, open = more === d.id
        const tile = document.createElement('div')
        tile.className = 'map-tile' + (open ? ' more-open' : '')
        tile.innerHTML = `<div class="pic"><canvas data-pic="${d.id}"></canvas>${playable ? '' : '<span class="fix">Needs fixing</span>'}</div>
          <div class="tile-name"><span></span><button class="more" data-act="map-more:${d.id}" aria-expanded="${open}">···</button></div>
          <div class="tile-actions"><button class="primary" data-act="map-play:${d.id}"${playable ? '' : ' disabled'}>Play</button><button data-act="map-edit:${d.id}">Edit</button></div>
          ${open ? `<div class="tile-menu" role="menu"><button role="menuitem" data-act="map-copy:${d.id}">Make a Copy</button><button role="menuitem" data-act="map-code:${d.id}">Map Code</button>` +
            `<button role="menuitem" class="bad" data-act="map-delete:${d.id}">${sure === d.id ? 'Sure? Delete it' : 'Delete'}</button></div>` : ''}`
        tile.querySelector('.tile-name span').textContent = d.name
        tile.querySelector('.more').setAttribute('aria-label', `More for ${d.name}`)
        return tile
      }))
      if (!defs.length) list.innerHTML = '<p class="label note empty">No maps yet. Make one, or start from a built-in map below!</p>'
      for (const c of root.querySelectorAll('[data-screen=maps] canvas[data-pic]')) drawMapPicture(c, c.dataset.pic)
    },
    showSettings(settings) {
      for (const mode of MATCH_MODES) {
        for (const b of root.querySelectorAll(`[data-act="mode:${mode}"]`)) b.classList.toggle('on', settings.mode === mode)
      }
      for (const el of root.querySelectorAll('.match-settings .stepper')) el.classList.toggle('hidden', settings.mode === 'endless')
      this.showToggle('order-toggle', settings.shuffle)
      this.showToggle('sights-toggle', settings.sights)
      this.setText('match-num', settings.mode === 'rounds' ? `${settings.rounds} rounds` : `${settings.wins} wins`)
    },
    // an On/Off button
    showToggle(act, on) {
      for (const b of root.querySelectorAll(`[data-act="${act}"]`)) {
        b.classList.toggle('on', on)
        b.textContent = on ? 'On' : 'Off'
      }
    },
    // Settings' Controls tab: each action's key and controller button. keys, pad: the binds (keybinds.js,
    // gamepad.js); style: how to name controller buttons; waiting: 'key:jump' / 'pad:jump', the one waiting for a new one.
    showBinds({ keys, pad, style }, waiting = null) {
      const kinds = { key: { act: 'bind', binds: keys, name: keyName }, pad: { act: 'padbind', binds: pad, name: b => padButtonName(b, style) } }
      for (const [action] of BIND_ACTIONS) {
        for (const [kind, { act, binds, name }] of Object.entries(kinds)) {
          const b = root.querySelector(`[data-act="${act}:${action}"]`), wait = waiting === `${kind}:${action}`
          b.textContent = wait ? 'Press…' : name(binds[action])
          b.classList.toggle('waiting', wait)
          b.classList.toggle('unbound', (binds[action] === null || binds[action] === undefined) && !wait)
        }
      }
      // (the hint keeps its space when hidden, so the buttons under it don't jump)
      const hint = root.querySelector('[data-text=bind-hint]')
      hint.style.visibility = waiting ? '' : 'hidden'
      if (waiting) hint.textContent = waiting.startsWith('pad:') ? 'Press a controller button (Start or Esc to cancel)' : 'Press a key or mouse button (Esc to cancel)'
    },
    // the graphics and accessibility settings' current choices (values: by name, as app/graphics.js keeps them)
    showGraphics(values) {
      for (const [name, spec] of Object.entries(GRAPHICS)) {
        if (spec.slider) {
          const input = root.querySelector(`input[data-gfx=${name}]`)
          if (Number(input.value) !== values[name]) input.value = values[name]
          this.setText(`gfx-${name}`, `${values[name]}%`)
        } else for (const b of root.querySelectorAll(`[data-act^="gfx:${name}:"]`)) b.classList.toggle('on', b.dataset.act === `gfx:${name}:${values[name]}`)
      }
    },
    // the Settings screen's tabs (gameplay, controls, graphics, accessibility)
    showTab(name) {
      for (const b of root.querySelectorAll('[data-act^="settings-tab:"]')) b.classList.toggle('on', b.dataset.act === 'settings-tab:' + name)
      for (const p of root.querySelectorAll('.tab-panel')) p.classList.toggle('active', p.dataset.tab === name)
    },
    rebuildMaps: buildMapButtons,
    // the practice map: marked, and named on its theme's row (whose theme is opened if none is)
    showMap(id) {
      if (!openGroup.map && groupOf(id)) { openGroup.map = groupOf(id).key; showOpen('map') }
      for (const b of root.querySelectorAll('[data-act^="map:"]')) b.classList.toggle('on', b.dataset.act === 'map:' + id)
      for (const g of groups) this.setGroupCount('map', g.key, g.ids.includes(id) ? MAPS[id].name : `${g.ids.length} maps`)
    },
    // the rotation: which maps are on, how many of each theme's, and its On/Off (on if any of its maps are)
    showRotation(maps) {
      for (const b of root.querySelectorAll('[data-act^="rot:"]')) b.classList.toggle('on', !!maps[b.dataset.act.slice(4)])
      for (const g of groups) {
        const on = g.ids.filter(id => maps[id]).length
        this.setGroupCount('rot', g.key, `${on} of ${g.ids.length}`)
        this.showToggle(`rot-theme:${g.key}`, on > 0)
      }
      const all = groups.flatMap(g => g.ids)
      this.setText('rot-total', `${all.filter(id => maps[id]).length} of ${all.length} on`)
    },
    setGroupCount(kind, key, text) {
      for (const el of root.querySelectorAll(`${PICKERS[kind].el} [data-group="${key}"] .group-count`)) el.textContent = text   // (a custom map's name: plain text)
    },
    // open a theme's row in a picker ('rot' or 'map'), or close it if it's open
    toggleGroup(kind, key) {
      openGroup[kind] = openGroup[kind] === key ? null : key
      showOpen(kind)
    },
    showSpawnSettings(settings) {
      for (const row of root.querySelectorAll('.pk-row[data-type]')) showRarityRow(row, settings[row.dataset.type])
    },
  }
}

// One row of an Enabled / Rarity table (pumpkins): st = { on, rate }
function showRarityRow(row, st) {
  row.classList.toggle('off', !st.on)
  const toggle = row.querySelector('.pk-on')
  toggle.classList.toggle('on', st.on)
  toggle.textContent = st.on ? 'On' : 'Off'
  for (const b of row.querySelectorAll('.seg button')) b.classList.toggle('on', b.dataset.act.endsWith(':' + st.rate))
}
