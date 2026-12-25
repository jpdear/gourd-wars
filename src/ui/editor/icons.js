// MAP EDITOR ICONS — the toolbar's pictures: flat line drawings (24×24, drawn in the button's text color),
// one per tool (by tool id) plus a few for the toolbar itself. icon(name, size) → an <svg> string.

const PATHS = {
  select: 'M6 3l12 9-5.5 1.2L15 19l-2.5 1.2-2.6-5.8L6 18z',
  platform: 'M3 9h18v5H3z',
  wall: 'M9 3h6v18H9z',
  mover: 'M8 11h8v3H8zM2 12.5h3M19 12.5h3M4 10.5l-2 2 2 2M20 10.5l2 2-2 2',
  plank: 'M3 16h18v3H3zM8 16l2-11M16 16l-2-11',
  chain: 'M9.5 14.5l5-5M7 12l-2 2a3 3 0 0 0 5 5l2-2M17 12l2-2a3 3 0 0 0-5-5l-2 2',
  spikes: 'M3 20h18M5 20l2-9 2 9M10 20l2-9 2 9M15 20l2-9 2 9',
  fire: 'M12 3c3 3.5 5 6 5 9a5 5 0 0 1-10 0c0-2 .8-3.3 2-4.3.2 1.8 1 2.8 2 3.3-.4-3 .3-5.7 1-8zM5 21l14-2.5M19 21L5 18.5',
  cannon: 'M4 17.5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M8.5 14.5l9-6.5 2.5 3.5-9 6.5',
  spawn: 'M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 7v7M7.5 10h9M12 14l-3.5 6M12 14l3.5 6',
  patch: 'M5 14a7 5.5 0 1 0 14 0a7 5.5 0 1 0-14 0M12 8.5V5.5l2.5-1.5M12 8.5v11',
  bale: 'M4 8h16v11H4zM4 13.5h16M9.5 8v11M14.5 8v11',
  undo: 'M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',
  redo: 'M15 5l5 5-5 5M20 10H10a5 5 0 0 0 0 10h3',
  caret: 'M7 10l5 5 5-5',
  minus: 'M6 12h12',
  help: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.5',
  plus: 'M12 6v12M6 12h12',
  check: 'M5 12.5l4.5 4.5L19 7',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
}
const FILLED = { play: 'M8 5l11 7-11 7z' }

export function icon(name, size = 22) {
  const filled = FILLED[name]
  const d = filled || PATHS[name]
  if (!d) return ''
  const paint = filled ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${paint} aria-hidden="true"><path d="${d}"/></svg>`
}
