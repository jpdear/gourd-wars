// DUSK MAPS (Dusk theme) — rocky canyon: pitchfork pits, narrow ledges, climbing up.
// Maps: Canyon Gap · Spire Climb · Twin Mesas · Boulder Ledges · Crumbling Steps. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const DUSK_MAPS = {
  // Two cliffs over a pitchfork canyon, joined by a swaying bridge.
  'canyon-gap': {
    name: 'Canyon Gap',
    theme: THEMES.dusk,
    platforms: [
      { x: 5.75,  y: 3.1,   w: 10.5, h: 3.8 },   // cliffs (top 5)
      { x: 26.25, y: 3.1,   w: 10.5, h: 3.8 },
      { x: 16,    y: 1.5,   w: 10,   h: 0.6 },   // canyon floor under the pitchforks (top 1.8)
      { x: 6,     y: 7.25,  w: 3,    h: 0.5 },   // rock steps (top 7.5)
      { x: 26,    y: 7.25,  w: 3,    h: 0.5 },
      { x: 12.5,  y: 9.25,  w: 3,    h: 0.5 },   // overhangs the bridge hangs from (top 9.5)
      { x: 19.5,  y: 9.25,  w: 3,    h: 0.5 },
      { x: 16,    y: 12.25, w: 3,    h: 0.5 },   // top perch (top 12.5)
    ],
    spawns: [
      { x: 3, y: 5 }, { x: 29, y: 5 }, { x: 8.5, y: 5 }, { x: 23.5, y: 5 },
      { x: 6, y: 7.5 }, { x: 26, y: 7.5 },
    ],
    patches: [{ x: 1.5, y: 5 }, { x: 30.5, y: 5 }, { x: 12.5, y: 9.5 }, { x: 19.5, y: 9.5 }, { x: 16, y: 12.5 }],
    bales: [{ x: 10.2, y: 5 }, { x: 21.8, y: 5 }],
    spikes: [{ x: 16, y: 1.8, w: 10 }],
    fires: [],
    planks: [{ x: 16, y: 4.6, w: 6, h: 0.3 }],   // the bridge (top 4.75): a jump out from either cliff
    chains: [
      { plank: 0, ax: -2.5, ay: 0.15, hx: 13.5, hy: 9 },
      { plank: 0, ax: 2.5,  ay: 0.15, hx: 18.5, hy: 9 },
    ],
  },
  // A rock spire in the middle of two pitchfork pits: zig-zag up narrow ledges to its summit.
  'spire-climb': {
    name: 'Spire Climb',
    theme: THEMES.dusk,
    platforms: [
      { x: 5.75,  y: 1.5,   w: 10.5, h: 0.6 },               // pits under the pitchforks (top 1.8)
      { x: 26.25, y: 1.5,   w: 10.5, h: 0.6 },
      { x: 16,    y: 2.4,   w: 10,   h: 1.2 },               // the base (top 3)
      { x: 16,    y: 7.5,   w: 1.2,  h: 9,   wall: true },   // the spire
      { x: 16,    y: 12.25, w: 3,    h: 0.5 },               // its summit (top 12.5)
      { x: 8,     y: 5.75,  w: 3,    h: 0.5 },               // ledges over the pits (top 6)
      { x: 24,    y: 5.75,  w: 3,    h: 0.5 },
      { x: 12.5,  y: 8.75,  w: 2.5,  h: 0.5 },               // by the spire (top 9)
      { x: 19.5,  y: 8.75,  w: 2.5,  h: 0.5 },
      { x: 5.5,   y: 9.75,  w: 3,    h: 0.5 },               // out wide (top 10)
      { x: 26.5,  y: 9.75,  w: 3,    h: 0.5 },
      { x: 9.5,   y: 12.75, w: 2.5,  h: 0.5 },               // high ledges (top 13)
      { x: 22.5,  y: 12.75, w: 2.5,  h: 0.5 },
    ],
    spawns: [
      { x: 13, y: 3 }, { x: 19, y: 3 }, { x: 8, y: 6 }, { x: 24, y: 6 },
      { x: 5.5, y: 10 }, { x: 26.5, y: 10 },
    ],
    patches: [{ x: 11.6, y: 3 }, { x: 20.4, y: 3 }, { x: 16, y: 12.5 }, { x: 9.5, y: 13 }, { x: 22.5, y: 13 }],
    bales: [],
    spikes: [{ x: 5.75, y: 1.8, w: 10.5 }, { x: 26.25, y: 1.8, w: 10.5 }],
    fires: [],
  },
  // Two flat-topped mesas over a campfire valley, a rock arch between them and a ferry up high.
  'twin-mesas': {
    name: 'Twin Mesas',
    theme: THEMES.dusk,
    platforms: [
      { x: 7.5,  y: 3.5,  w: 9,   h: 5 },     // mesas (top 6)
      { x: 24.5, y: 3.5,  w: 9,   h: 5 },
      { x: 16,   y: 2.25, w: 8,   h: 1.5 },   // the valley (top 3)
      { x: 1.5,  y: 3.25, w: 2.5, h: 0.5 },   // foothills (top 3.5)
      { x: 30.5, y: 3.25, w: 2.5, h: 0.5 },
      { x: 5,    y: 9.25, w: 3,   h: 0.5 },   // ledges over the mesas (top 9.5)
      { x: 27,   y: 9.25, w: 3,   h: 0.5 },
      { x: 16,   y: 9.35, w: 5,   h: 0.5 },   // the arch (top 9.6)
    ],
    spawns: [
      { x: 5, y: 6 }, { x: 27, y: 6 }, { x: 10, y: 6 }, { x: 22, y: 6 },
      { x: 1.5, y: 3.5 }, { x: 30.5, y: 3.5 },
    ],
    patches: [{ x: 13, y: 3 }, { x: 19, y: 3 }, { x: 16, y: 9.6 }, { x: 5, y: 9.5 }, { x: 27, y: 9.5 }],
    bales: [{ x: 7.5, y: 6 }, { x: 24.5, y: 6 }],
    spikes: [],
    fires: [{ x: 16, y: 3, w: 2 }],   // campfire in the valley
    movers: [{ x: 10, y: 12.25, w: 3, h: 0.5, x2: 22, y2: 12.25, speed: 2, pause: 1 }],   // ferry over the top (top 12.5)
  },
  // Cliff walls on both sides with ledges and boulders to climb; cannons in the walls fire across.
  'boulder-ledges': {
    name: 'Boulder Ledges',
    theme: THEMES.dusk,
    platforms: [
      { x: 0.75,  y: 9,     w: 1.5, h: 18, wall: true },   // cliff walls (all the way down)
      { x: 31.25, y: 9,     w: 1.5, h: 18, wall: true },
      { x: 16,    y: 1.9,   w: 29,  h: 1.2 },              // canyon floor (top 2.5)
      { x: 3,     y: 5.3,   w: 3,   h: 0.4 },              // low ledges (top 5.5)
      { x: 29,    y: 5.3,   w: 3,   h: 0.4 },
      { x: 8,     y: 6.7,   w: 2,   h: 1.6 },              // boulders (top 7.5)
      { x: 24,    y: 6.7,   w: 2,   h: 1.6 },
      { x: 3,     y: 9.8,   w: 3,   h: 0.4 },              // high ledges (top 10)
      { x: 29,    y: 9.8,   w: 3,   h: 0.4 },
      { x: 9,     y: 11.75, w: 2,   h: 1.5 },              // high boulders (top 12.5)
      { x: 23,    y: 11.75, w: 2,   h: 1.5 },
      { x: 16,    y: 5.25,  w: 2.5, h: 1.5 },              // boulder over the pitchforks (top 6)
      { x: 16,    y: 10.3,  w: 3,   h: 0.4 },              // high middle (top 10.5)
    ],
    spawns: [
      { x: 4, y: 2.5 }, { x: 28, y: 2.5 }, { x: 9.5, y: 2.5 }, { x: 22.5, y: 2.5 },
      { x: 3, y: 5.5 }, { x: 29, y: 5.5 },
    ],
    patches: [{ x: 16, y: 6 }, { x: 16, y: 10.5 }, { x: 9, y: 12.5 }, { x: 23, y: 12.5 }],
    bales: [{ x: 11.5, y: 2.5 }, { x: 20.5, y: 2.5 }],
    spikes: [{ x: 16, y: 2.5, w: 5 }],
    fires: [],
    cannons: [   // in the walls, firing across just over the boulders (taking turns)
      { x: 1.5,  y: 8, face: 'right', aim: 10,  speed: 11, every: 6, delay: 3 },
      { x: 30.5, y: 8, face: 'left',  aim: 170, speed: 11, every: 6, delay: 6 },
    ],
  },
  // Rock steps up to a summit over pitchforks; the last step is a plank on one chain that tips under you.
  'crumbling-steps': {
    name: 'Crumbling Steps',
    theme: THEMES.dusk,
    platforms: [
      { x: 2.5,    y: 2.85,  w: 4,    h: 3.3 },   // bottom steps (top 4.5)
      { x: 29.5,   y: 2.85,  w: 4,    h: 3.3 },
      { x: 7,      y: 3.85,  w: 2.5,  h: 5.3 },   // second steps (top 6.5)
      { x: 25,     y: 3.85,  w: 2.5,  h: 5.3 },
      { x: 16,     y: 3.35,  w: 3,    h: 4.3 },   // middle pillar (top 5.5)
      { x: 5.125,  y: 1.5,   w: 1.25, h: 0.6 },   // pit floors under the pitchforks (top 1.8)
      { x: 11.375, y: 1.5,   w: 6.25, h: 0.6 },
      { x: 20.625, y: 1.5,   w: 6.25, h: 0.6 },
      { x: 26.875, y: 1.5,   w: 1.25, h: 0.6 },
      { x: 4,      y: 8.75,  w: 2.5,  h: 0.5 },   // side ledges (top 9)
      { x: 28,     y: 8.75,  w: 2.5,  h: 0.5 },
      { x: 16,     y: 10.25, w: 4,    h: 0.5 },   // the summit (top 10.5)
      { x: 10.5,   y: 12.75, w: 2.5,  h: 0.5 },   // crags the planks hang from (top 13)
      { x: 21.5,   y: 12.75, w: 2.5,  h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 4.5 }, { x: 29.5, y: 4.5 }, { x: 7, y: 6.5 }, { x: 25, y: 6.5 },
      { x: 4, y: 9 }, { x: 28, y: 9 },
    ],
    patches: [{ x: 16, y: 5.5 }, { x: 16, y: 10.5 }, { x: 10.5, y: 13 }, { x: 21.5, y: 13 }],
    bales: [],
    spikes: [
      { x: 5.125, y: 1.8, w: 1.25 }, { x: 11.375, y: 1.8, w: 6.25 },
      { x: 20.625, y: 1.8, w: 6.25 }, { x: 26.875, y: 1.8, w: 1.25 },
    ],
    fires: [],
    planks: [   // the tipping steps (top 8.5)
      { x: 10.5, y: 8.35, w: 2.5, h: 0.3 },
      { x: 21.5, y: 8.35, w: 2.5, h: 0.3 },
    ],
    chains: [
      { plank: 0, ax: 0, ay: 0.15, hx: 10.5, hy: 12.5 },
      { plank: 1, ax: 0, ay: 0.15, hx: 21.5, hy: 12.5 },
    ],
  },
}
