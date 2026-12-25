// LAVA MAPS (Lava theme) — the floor is lava: bonfire floors, floating rocks, moving platforms.
// Maps: Magma Moat · Stepping Stones · Caldera · The Forge (cannons) · Eruption. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const LAVA_MAPS = {
  // A rock keep on an island, ringed by a burning moat: jump it, or get hopped out of the fire.
  'magma-moat': {
    name: 'Magma Moat',
    theme: THEMES.lava,
    platforms: [
      { x: 3.75,  y: 2.25,  w: 7.5, h: 2.5 },   // banks (top 3.5)
      { x: 28.25, y: 2.25,  w: 7.5, h: 2.5 },
      { x: 9.5,   y: 1.5,   w: 4,   h: 1 },     // moat beds (top 2), on fire
      { x: 22.5,  y: 1.5,   w: 4,   h: 1 },
      { x: 16,    y: 2.5,   w: 9,   h: 3 },     // the island (top 4)
      { x: 16,    y: 7.35,  w: 4,   h: 0.5 },   // the keep (top 7.6)
      { x: 3,     y: 6.75,  w: 4,   h: 0.5 },   // bank perches (top 7)
      { x: 29,    y: 6.75,  w: 4,   h: 0.5 },
      { x: 9.5,   y: 10.25, w: 3,   h: 0.5 },   // high rocks over the moat (top 10.5)
      { x: 22.5,  y: 10.25, w: 3,   h: 0.5 },
    ],
    spawns: [{ x: 3, y: 3.5 }, { x: 29, y: 3.5 }, { x: 13.5, y: 4 }, { x: 18.5, y: 4 }, { x: 16, y: 7.6 }],
    patches: [{ x: 16, y: 4 }, { x: 6, y: 3.5 }, { x: 26, y: 3.5 }, { x: 9.5, y: 10.5 }, { x: 22.5, y: 10.5 }],
    bales: [], spikes: [],
    fires: [{ x: 9.5, y: 2, w: 4 }, { x: 22.5, y: 2, w: 4 }],
  },
  // A river of pitchforks: hop the small rocks across, or ride the drifting one.
  'stepping-stones': {
    name: 'Stepping Stones',
    theme: THEMES.lava,
    platforms: [
      { x: 16,   y: 1.2,   w: 31,  h: 0.6 },   // riverbed under the pitchforks (top 1.5)
      { x: 2.5,  y: 3.75,  w: 4,   h: 0.5 },   // shore rocks (top 4)
      { x: 29.5, y: 3.75,  w: 4,   h: 0.5 },
      { x: 8,    y: 4.25,  w: 2,   h: 0.5 },   // low stones (top 4.5)
      { x: 24,   y: 4.25,  w: 2,   h: 0.5 },
      { x: 5,    y: 6.75,  w: 2,   h: 0.5 },   // middle stones (top 7)
      { x: 27,   y: 6.75,  w: 2,   h: 0.5 },
      { x: 12,   y: 7.05,  w: 1.8, h: 0.5 },   // (top 7.3: room to ride under)
      { x: 20,   y: 7.05,  w: 1.8, h: 0.5 },
      { x: 16,   y: 8.25,  w: 2.5, h: 0.5 },   // center stone (top 8.5)
      { x: 8,    y: 10.25, w: 2.5, h: 0.5 },   // high stones (top 10.5)
      { x: 24,   y: 10.25, w: 2.5, h: 0.5 },
      { x: 16,   y: 11.75, w: 2.5, h: 0.5 },   // top stone (top 12)
    ],
    spawns: [{ x: 2.5, y: 4 }, { x: 29.5, y: 4 }, { x: 5, y: 7 }, { x: 27, y: 7 }, { x: 16, y: 8.5 }],
    patches: [{ x: 8, y: 4.5 }, { x: 24, y: 4.5 }, { x: 8, y: 10.5 }, { x: 24, y: 10.5 }, { x: 16, y: 12 }],
    bales: [],
    spikes: [{ x: 16, y: 1.5, w: 30.6 }],
    fires: [],
    movers: [{ x: 12.5, y: 4.25, w: 2.2, h: 0.5, x2: 19.5, y2: 4.25, speed: 1.5, pause: 1 }],   // a drifting rock (top 4.5)
  },
  // A volcano's crater: high rims, a fire pit between them, and a chained bridge across it.
  caldera: {
    name: 'Caldera',
    theme: THEMES.lava,
    platforms: [
      { x: 4,     y: 3.5,   w: 8,   h: 7 },     // crater rims (top 7)
      { x: 28,    y: 3.5,   w: 8,   h: 7 },
      { x: 9.25,  y: 2.5,   w: 2.5, h: 5 },     // inner steps (top 5)
      { x: 22.75, y: 2.5,   w: 2.5, h: 5 },
      { x: 16,    y: 1,     w: 11,  h: 2 },     // crater floor (top 2), all fire
      { x: 16,    y: 10.25, w: 8,   h: 0.5 },   // overhanging rock the bridge hangs from (top 10.5)
      { x: 3,     y: 10.35, w: 3,   h: 0.5 },   // rim perches (top 10.6)
      { x: 29,    y: 10.35, w: 3,   h: 0.5 },
    ],
    spawns: [{ x: 2.5, y: 7 }, { x: 29.5, y: 7 }, { x: 6.5, y: 7 }, { x: 25.5, y: 7 }, { x: 16, y: 10.5 }],
    patches: [{ x: 9.25, y: 5 }, { x: 22.75, y: 5 }, { x: 3, y: 10.6 }, { x: 29, y: 10.6 }],
    bales: [], spikes: [],
    fires: [{ x: 13.25, y: 2, w: 5.5 }, { x: 18.75, y: 2, w: 5.5 }],
    planks: [{ x: 16, y: 5.85, w: 5, h: 0.3 }],   // the bridge over the pit (top 6)
    chains: [
      { plank: 0, ax: -2.3, ay: 0.15, hx: 13.6, hy: 10 },
      { plank: 0, ax: 2.3,  ay: 0.15, hx: 18.4, hy: 10 },
    ],
  },
  // Inside a forge: walls, a roof, the furnace in the middle, and cannons in the walls lobbing gourds into it.
  'the-forge': {
    name: 'The Forge',
    theme: THEMES.lava,
    platforms: [
      { x: 0.4,   y: 8.25,  w: 0.8,  h: 16.5, wall: true },   // walls
      { x: 31.6,  y: 8.25,  w: 0.8,  h: 16.5, wall: true },
      { x: 16,    y: 16,    w: 32,   h: 1,    wall: true },   // roof (bottom 15.5)
      { x: 16,    y: 1.25,  w: 30.4, h: 2.5 },                // forge floor (top 2.5)
      { x: 10.5,  y: 3.1,   w: 1.6,  h: 1.2 },                // anvils (top 3.7)
      { x: 21.5,  y: 3.1,   w: 1.6,  h: 1.2 },
      { x: 4.05,  y: 5.95,  w: 6.5,  h: 0.5 },                // low catwalks (top 6.2)
      { x: 27.95, y: 5.95,  w: 6.5,  h: 0.5 },
      { x: 16,    y: 5.75,  w: 6,    h: 0.5 },                // the furnace hood (top 6)
      { x: 9,     y: 9.35,  w: 5,    h: 0.5 },                // high catwalks (top 9.6)
      { x: 23,    y: 9.35,  w: 5,    h: 0.5 },
      { x: 16,    y: 12.75, w: 5,    h: 0.5 },                // crane beam (top 13)
    ],
    spawns: [{ x: 3.5, y: 2.5 }, { x: 28.5, y: 2.5 }, { x: 4, y: 6.2 }, { x: 28, y: 6.2 }, { x: 16, y: 13 }],
    patches: [{ x: 7, y: 2.5 }, { x: 25, y: 2.5 }, { x: 16, y: 6 }, { x: 9, y: 9.6 }, { x: 23, y: 9.6 }],
    bales: [], spikes: [],
    fires: [{ x: 16, y: 2.5, w: 4 }],   // the furnace
    cannons: [   // low ones lob over the catwalks to land by the furnace; high ones rake the high catwalks
      { x: 0.8,  y: 7.8,  face: 'right', aim: 28,   speed: 15, every: 5, delay: 2 },
      { x: 31.2, y: 7.8,  face: 'left',  aim: 152,  speed: 15, every: 5, delay: 4.5 },
      { x: 0.8,  y: 13.5, face: 'right', aim: -5,   speed: 15, every: 7, delay: 3.5 },
      { x: 31.2, y: 13.5, face: 'left',  aim: -175, speed: 15, every: 7, delay: 7 },
    ],
  },
  // A volcano going off: fire on both sides, rocks rising out of it, and a burning crater on top.
  eruption: {
    name: 'Eruption',
    theme: THEMES.lava,
    platforms: [
      { x: 6,     y: 1.2,   w: 10,  h: 0.6 },   // lava floors (top 1.5), all fire
      { x: 26,    y: 1.2,   w: 10,  h: 0.6 },
      { x: 16,    y: 2.25,  w: 10,  h: 4.5 },   // the volcano (tops 4.5, 6)
      { x: 16,    y: 5.25,  w: 6,   h: 1.5 },
      { x: 13.75, y: 6.75,  w: 1.5, h: 1.5 },   // crater rims (top 7.5)
      { x: 18.25, y: 6.75,  w: 1.5, h: 1.5 },
      { x: 2,     y: 4.75,  w: 3,   h: 0.5 },   // shore rocks (top 5)
      { x: 30,    y: 4.75,  w: 3,   h: 0.5 },
      { x: 9.5,   y: 8.75,  w: 3,   h: 0.5 },   // floating rocks (top 9)
      { x: 22.5,  y: 8.75,  w: 3,   h: 0.5 },
      { x: 4,     y: 11.75, w: 3,   h: 0.5 },   // high rocks (top 12)
      { x: 28,    y: 11.75, w: 3,   h: 0.5 },
      { x: 16,    y: 11.25, w: 4,   h: 0.5 },   // over the crater (top 11.5)
    ],
    spawns: [{ x: 2, y: 5 }, { x: 30, y: 5 }, { x: 12, y: 4.5 }, { x: 20, y: 4.5 }, { x: 16, y: 11.5 }],
    patches: [{ x: 4, y: 12 }, { x: 28, y: 12 }, { x: 9.5, y: 9 }, { x: 22.5, y: 9 }],
    bales: [], spikes: [],
    fires: [
      { x: 3.5,  y: 1.5, w: 5 }, { x: 8.5,  y: 1.5, w: 5 },   // left lava
      { x: 23.5, y: 1.5, w: 5 }, { x: 28.5, y: 1.5, w: 5 },   // right lava
      { x: 16,   y: 6,   w: 3 },                               // the crater
    ],
    movers: [   // rocks rising out of the lava and sinking back
      { x: 6,  y: 3, w: 2.5, h: 0.5, x2: 6,  y2: 8, speed: 1.5, pause: 1.5 },
      { x: 26, y: 3, w: 2.5, h: 0.5, x2: 26, y2: 8, speed: 1.5, pause: 1.5 },
    ],
  },
}
