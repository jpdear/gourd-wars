// MAP EDITOR TIPS — four short first-time tips, shown one at a time in a card next to what each is
// about (the tools, the map, zoom and the right-click menu, the checks). They show the first time
// someone opens the editor; the ? button in the bar shows them again. Skip, Esc or the last Next
// ends them. They don't block anything: the editor works as normal while they're up.
//   const tips = createTips(root)   (root: the editor's element)
//   tips.startIfNew()  tips.start()  tips.stop()  tips.active
import { STORAGE_KEYS, loadText, saveText } from '../../util/storage.js'

// at: what it points at (a selector inside the editor, or null: the middle of the screen)
const TIPS = [
  { title: 'Pick a tool', at: '.tools', text: 'Build, Hazards and Gameplay each open a strip of tools. Hover any of them for its name, its key and how it works.' },
  { title: 'Build on the map', at: null, text: 'Click or drag on the map to build. Click a piece to select it: drag it to move it, its white handles resize it, and its details show bottom right.' },
  { title: 'Move around', at: '.zoom', text: 'Scroll to zoom in, and hold Space and drag to move around. Right-click a piece to copy or delete it, or the map to paste.' },
  { title: 'Ready to play?', at: '.checks', text: 'This tells you if anything needs fixing (Show me finds it). When it\'s green, Play Test to try your map, and Save it.' },
]

export function createTips(root) {
  const card = document.createElement('div')
  card.className = 'card tips'
  card.setAttribute('role', 'dialog')
  card.setAttribute('aria-label', 'Tips')
  card.hidden = true
  card.innerHTML = `<div class="tips-head"><b data-tips="title"></b><span data-tips="step"></span></div>
    <p data-tips="text"></p>
    <div class="tips-foot"><button data-tips="skip">Skip tips</button><span></span><button data-tips="back">Back</button><button data-tips="next" class="primary-soft">Next</button></div>`
  root.appendChild(card)
  const part = name => card.querySelector(`[data-tips=${name}]`)
  let step = -1

  function show() {
    const t = TIPS[step]
    part('title').textContent = t.title
    part('step').textContent = `${step + 1} of ${TIPS.length}`
    part('text').textContent = t.text
    part('back').hidden = step === 0
    part('next').textContent = step === TIPS.length - 1 ? 'Got it' : 'Next'
    card.hidden = false
    // next to what it's about: under it, kept on the screen (or in the middle)
    const el = t.at && root.querySelector(t.at)
    const r = el && el.getBoundingClientRect()
    const w = card.offsetWidth, h = card.offsetHeight
    const x = r ? r.left + r.width / 2 - w / 2 : (window.innerWidth - w) / 2
    const y = r ? r.bottom + 12 : (window.innerHeight - h) / 2
    card.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, x)) + 'px'
    card.style.top = Math.max(12, Math.min(window.innerHeight - h - 12, y)) + 'px'
    card.dataset.at = step
  }
  const tips = {
    get active() { return step >= 0 },
    start() { step = 0; saveText(STORAGE_KEYS.editorTips, 'seen'); show() },
    startIfNew() { if (!loadText(STORAGE_KEYS.editorTips)) tips.start() },
    stop() { step = -1; card.hidden = true },
  }
  const actions = {
    skip: () => tips.stop(),
    back: () => { step--; show() },
    next: () => { if (++step >= TIPS.length) tips.stop(); else show() },
  }
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-tips]')
    if (b && actions[b.dataset.tips]) { e.stopPropagation(); actions[b.dataset.tips]() }
  })
  window.addEventListener('resize', () => { if (tips.active) show() })
  return tips
}
