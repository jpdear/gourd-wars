// MIDDAY MAPS (Midday theme) — open countryside: gentle and beginner-friendly, lots of pumpkin patches.
// Maps: Rolling Hills · Orchard Steps · Picnic Bluff · Creek Crossing · Windmill Rise. (Format: see builtin.js.)
// Redone in the map editor by hand (2026-12-25).
import { THEMES } from '../themes.js'

export const MIDDAY_MAPS = {
  'rolling-hills': {
    name: 'Rolling Hills',
    theme: THEMES.paper,
    platforms: [
      { x: 16, y: 1.25, w: 30, h: 2.5 },
      { x: 8, y: 3.1, w: 7, h: 1.2 },
      { x: 24, y: 3.1, w: 7, h: 1.2 },
      { x: 8, y: 4.3, w: 3, h: 1.2 },
      { x: 24, y: 4.3, w: 3, h: 1.2 },
      { x: 16, y: 3.1, w: 4, h: 1.2 },
      { x: 3, y: 7, w: 4, h: 0.5 },
      { x: 29, y: 7, w: 4, h: 0.5 },
      { x: 16, y: 8.15, w: 5, h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 2.5 }, { x: 29.5, y: 2.5 }, { x: 12.4, y: 2.5 }, { x: 19.6, y: 2.5 },
      { x: 8, y: 4.9 }, { x: 24, y: 4.9 },
    ],
    patches: [
      { x: 5.2, y: 3.7 }, { x: 26.8, y: 3.7 }, { x: 16, y: 8.4 },
    ],
    bales: [
      { x: 10.9, y: 3.7 }, { x: 21.1, y: 3.7 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'orchard-steps': {
    name: 'Orchard Steps',
    theme: THEMES.paper,
    platforms: [
      { x: 2.75, y: 2.75, w: 4.5, h: 5.5 },
      { x: 29.25, y: 2.75, w: 4.5, h: 5.5 },
      { x: 7.5, y: 2, w: 5, h: 4 },
      { x: 24.5, y: 2, w: 5, h: 4 },
      { x: 16, y: 1.25, w: 12, h: 2.5 },
      { x: 3, y: 8.75, w: 3.5, h: 0.5 },
      { x: 29, y: 8.75, w: 3.5, h: 0.5 },
      { x: 12, y: 5.75, w: 3, h: 0.5 },
      { x: 20, y: 5.75, w: 3, h: 0.5 },
      { x: 16, y: 9.25, w: 4, h: 0.5 },
    ],
    spawns: [
      { x: 3, y: 5.5 }, { x: 29, y: 5.5 }, { x: 7.5, y: 4 }, { x: 24.5, y: 4 },
      { x: 14.6, y: 2.5 }, { x: 17.4, y: 2.5 },
    ],
    patches: [
      { x: 16, y: 2.5 }, { x: 3, y: 9 }, { x: 29, y: 9 }, { x: 16, y: 9.5 },
    ],
    bales: [
      { x: 10.6, y: 2.5 }, { x: 21.4, y: 2.5 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'picnic-bluff': {
    name: 'Picnic Bluff',
    theme: THEMES.paper,
    platforms: [
      { x: 4, y: 1.25, w: 7, h: 2.5 },
      { x: 28, y: 1.25, w: 7, h: 2.5 },
      { x: 16, y: 2.5, w: 10, h: 5 },
      { x: 16, y: 6.6, w: 3, h: 0.3 },
      { x: 4, y: 5.75, w: 3.5, h: 0.5 },
      { x: 28, y: 5.75, w: 3.5, h: 0.5 },
      { x: 8, y: 9.25, w: 2.5, h: 0.5 },
      { x: 24, y: 9.25, w: 2.5, h: 0.5 },
      { x: 16, y: 10, w: 4, h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 2.5 }, { x: 29.5, y: 2.5 }, { x: 12.4, y: 5 }, { x: 19.6, y: 5 },
      { x: 4, y: 6 }, { x: 28, y: 6 },
    ],
    patches: [
      { x: 6.3, y: 2.5 }, { x: 25.7, y: 2.5 }, { x: 16, y: 6.75 },
    ],
    bales: [
      { x: 13.6, y: 5 }, { x: 18.4, y: 5 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'creek-crossing': {
    name: 'Creek Crossing',
    theme: THEMES.paper,
    platforms: [
      { x: 6, y: 1.5, w: 11, h: 3 },
      { x: 26, y: 1.5, w: 11, h: 3 },
      { x: 4, y: 5.8, w: 3, h: 0.5 },
      { x: 28, y: 5.8, w: 3, h: 0.5 },
      { x: 10, y: 8.3, w: 5, h: 0.5 },
      { x: 22, y: 8.3, w: 5, h: 0.5 },
    ],
    spawns: [
      { x: 2, y: 3 }, { x: 30, y: 3 }, { x: 8.5, y: 3 }, { x: 23.5, y: 3 },
      { x: 4.4, y: 6.05 }, { x: 27.6, y: 6.05 },
    ],
    patches: [
      { x: 9.5, y: 8.55 }, { x: 22.5, y: 8.55 }, { x: 16, y: 10.65 },
    ],
    bales: [],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [
      { x: 16, y: 2.85, w: 8, h: 0.3 },
      { x: 16, y: 10.5, w: 3, h: 0.3 },
    ],
    chains: [
      { plank: 0, ax: -3.8, ay: 0.15, hx: 12.2, hy: 8.05 },
      { plank: 0, ax: 3.8, ay: 0.15, hx: 19.8, hy: 8.05 },
      { plank: 1, ax: -1.3, ay: 0.15, hx: 14.7, hy: 14.5 },
      { plank: 1, ax: 1.3, ay: 0.15, hx: 17.3, hy: 14.5 },
    ],
  },
  'windmill-rise': {
    name: 'Windmill Rise',
    theme: THEMES.paper,
    platforms: [
      { x: 4.75, y: 1.25, w: 8.5, h: 2.5 },
      { x: 27.25, y: 1.25, w: 8.5, h: 2.5 },
      { x: 16, y: 2, w: 8, h: 4 },
      { x: 16, y: 8, w: 2.4, h: 8, wall: true },
      { x: 16, y: 12.25, w: 5, h: 0.5 },
      { x: 4, y: 5.75, w: 3, h: 0.5 },
      { x: 28, y: 5.75, w: 3, h: 0.5 },
      { x: 7.5, y: 9.15, w: 3, h: 0.5 },
      { x: 24.5, y: 9.15, w: 3, h: 0.5 },
    ],
    spawns: [
      { x: 2, y: 2.5 }, { x: 30, y: 2.5 }, { x: 7, y: 2.5 }, { x: 25, y: 2.5 },
      { x: 13.4, y: 4 }, { x: 18.6, y: 4 },
    ],
    patches: [
      { x: 4, y: 6 }, { x: 28, y: 6 }, { x: 16, y: 12.5 },
    ],
    bales: [
      { x: 14.1, y: 12.5 }, { x: 17.9, y: 12.5 },
    ],
    spikes: [],
    fires: [],
    movers: [
      { x: 10.6, y: 2.3, w: 2, h: 0.4, x2: 10.6, y2: 10.3, speed: 1.5, pause: 1.2 },
      { x: 21.4, y: 2.3, w: 2, h: 0.4, x2: 21.4, y2: 10.3, speed: 1.5, pause: 1.2 },
    ],
    cannons: [],
    planks: [],
    chains: [],
  },
}
