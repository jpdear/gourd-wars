// SUNSET MAPS (Sunset theme) — harvest fields: wide and low, short walls as corn rows, hay wagons on moving platforms.
// Maps: Harvest Row · Corn Maze · Long Furrow · Hay Wagon · Sundown Ridge. (Format: see builtin.js.)
// Redone in the map editor by hand (2026-12-25).
import { THEMES } from '../themes.js'

export const SUNSET_MAPS = {
  'harvest-row': {
    name: 'Harvest Row',
    theme: THEMES.sunset,
    platforms: [
      { x: 16, y: 2, w: 30, h: 1.6 },
      { x: 6, y: 3.5, w: 0.5, h: 1.4, wall: true },
      { x: 11, y: 3.5, w: 0.5, h: 1.4, wall: true },
      { x: 21, y: 3.5, w: 0.5, h: 1.4, wall: true },
      { x: 26, y: 3.5, w: 0.5, h: 1.4, wall: true },
      { x: 8.5, y: 6.25, w: 4, h: 0.5 },
      { x: 23.5, y: 6.25, w: 4, h: 0.5 },
      { x: 16, y: 6.75, w: 5, h: 0.5 },
      { x: 3, y: 9.25, w: 3, h: 0.5 },
      { x: 29, y: 9.25, w: 3, h: 0.5 },
      { x: 16, y: 10.25, w: 3, h: 0.5 },
    ],
    spawns: [
      { x: 3.5, y: 2.8 }, { x: 28.5, y: 2.8 }, { x: 8.5, y: 2.8 }, { x: 23.5, y: 2.8 },
      { x: 3, y: 9.5 }, { x: 29, y: 9.5 },
    ],
    patches: [
      { x: 16, y: 2.8 }, { x: 8.5, y: 6.5 }, { x: 23.5, y: 6.5 },
    ],
    bales: [
      { x: 13, y: 2.8 }, { x: 19, y: 2.8 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'corn-maze': {
    name: 'Corn Maze',
    theme: THEMES.sunset,
    platforms: [
      { x: 16, y: 1.9, w: 30, h: 1.2 },
      { x: 7, y: 5.55, w: 9, h: 0.5 },
      { x: 25, y: 5.55, w: 9, h: 0.5 },
      { x: 16, y: 9.05, w: 9, h: 0.5 },
      { x: 4, y: 9.05, w: 3, h: 0.5 },
      { x: 28, y: 9.05, w: 3, h: 0.5 },
      { x: 16, y: 12.35, w: 3, h: 0.5 },
    ],
    spawns: [
      { x: 6, y: 2.5 }, { x: 26, y: 2.5 }, { x: 6.5, y: 5.8 }, { x: 25.5, y: 5.8 },
      { x: 4, y: 9.3 }, { x: 28, y: 9.3 },
    ],
    patches: [
      { x: 16, y: 2.5 }, { x: 3.5, y: 5.8 }, { x: 28.5, y: 5.8 }, { x: 16, y: 12.6 },
    ],
    bales: [
      { x: 2, y: 2.5 }, { x: 30, y: 2.5 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'long-furrow': {
    name: 'Long Furrow',
    theme: THEMES.sunset,
    platforms: [
      { x: 6.25, y: 2.3, w: 11.5, h: 2.4 },
      { x: 25.75, y: 2.3, w: 11.5, h: 2.4 },
      { x: 16, y: 1.5, w: 8, h: 0.6 },
      { x: 3.5, y: 6.75, w: 3, h: 0.5 },
      { x: 9.75, y: 6.75, w: 3, h: 0.5 },
      { x: 16, y: 6.75, w: 3, h: 0.5 },
      { x: 22.25, y: 6.75, w: 3, h: 0.5 },
      { x: 28.5, y: 6.75, w: 3, h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 3.5 }, { x: 29.5, y: 3.5 }, { x: 8, y: 3.5 }, { x: 24, y: 3.5 },
      { x: 9.75, y: 7 }, { x: 22.25, y: 7 },
    ],
    patches: [
      { x: 13.3, y: 1.8 }, { x: 18.7, y: 1.8 }, { x: 3.5, y: 7 }, { x: 28.5, y: 7 },
    ],
    bales: [
      { x: 5, y: 3.5 }, { x: 6.05, y: 3.5 }, { x: 5.5, y: 4.3 }, { x: 11, y: 3.5 },
      { x: 27, y: 3.5 }, { x: 25.95, y: 3.5 }, { x: 26.5, y: 4.3 }, { x: 21, y: 3.5 },
    ],
    spikes: [],
    fires: [
      { x: 16, y: 1.8, w: 1.6 },
    ],
    movers: [],
    cannons: [],
    planks: [],
    chains: [],
  },
  'hay-wagon': {
    name: 'Hay Wagon',
    theme: THEMES.sunset,
    platforms: [
      { x: 5, y: 2.9, w: 9, h: 1.2 },
      { x: 27, y: 2.9, w: 9, h: 1.2 },
      { x: 4.5, y: 6.75, w: 4, h: 0.5 },
      { x: 27.5, y: 6.75, w: 4, h: 0.5 },
      { x: 8.5, y: 10.25, w: 3, h: 0.5 },
      { x: 23.5, y: 10.25, w: 3, h: 0.5 },
      { x: 16, y: 10.25, w: 4, h: 0.5 },
    ],
    spawns: [
      { x: 3, y: 3.5 }, { x: 29, y: 3.5 }, { x: 7.5, y: 3.5 }, { x: 24.5, y: 3.5 },
      { x: 4.5, y: 7 }, { x: 27.5, y: 7 },
    ],
    patches: [
      { x: 8.5, y: 10.5 }, { x: 23.5, y: 10.5 }, { x: 16, y: 10.5 },
    ],
    bales: [
      { x: 8.8, y: 3.5 }, { x: 23.2, y: 3.5 }, { x: 3, y: 7 }, { x: 29, y: 7 },
    ],
    spikes: [],
    fires: [],
    movers: [
      { x: 12, y: 3.2, w: 4, h: 0.6, x2: 20, y2: 3.2, speed: 2, pause: 1 },
      { x: 20, y: 6.7, w: 4, h: 0.6, x2: 12, y2: 6.7, speed: 2, pause: 1 },
    ],
    cannons: [],
    planks: [],
    chains: [],
  },
  'sundown-ridge': {
    name: 'Sundown Ridge',
    theme: THEMES.sunset,
    platforms: [
      { x: 4.25, y: 2.4, w: 7.5, h: 1.2 },
      { x: 27.75, y: 2.4, w: 7.5, h: 1.2 },
      { x: 10, y: 3.15, w: 4, h: 2.7 },
      { x: 22, y: 3.15, w: 4, h: 2.7 },
      { x: 16, y: 3.9, w: 8, h: 4.2 },
      { x: 4.5, y: 6.25, w: 3.5, h: 0.5 },
      { x: 27.5, y: 6.25, w: 3.5, h: 0.5 },
      { x: 16, y: 9.25, w: 4, h: 0.5 },
      { x: 9.5, y: 9.75, w: 3, h: 0.5 },
      { x: 22.5, y: 9.75, w: 3, h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 3 }, { x: 29.5, y: 3 }, { x: 10, y: 4.5 }, { x: 22, y: 4.5 },
      { x: 4.5, y: 6.5 }, { x: 27.5, y: 6.5 },
    ],
    patches: [
      { x: 16, y: 6 }, { x: 16, y: 9.5 }, { x: 6.5, y: 3 }, { x: 25.5, y: 3 },
    ],
    bales: [
      { x: 14.2, y: 6 }, { x: 17.8, y: 6 },
    ],
    spikes: [],
    fires: [],
    movers: [],
    cannons: [
      { x: 12.6, y: 6, face: 'top', aim: 140, speed: 8, every: 6, delay: 3 },
      { x: 19.4, y: 6, face: 'top', aim: 40, speed: 8, every: 6, delay: 6 },
    ],
    planks: [],
    chains: [],
  },
}
