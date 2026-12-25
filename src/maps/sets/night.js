// NIGHT MAPS (Night theme) — a campsite: bonfires, log piles, lantern bridges on chains.
// Maps: Ember Ring · Lantern Bridge · Log Pile · Owl Tree · Midnight Ford. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const NIGHT_MAPS = {
  // A sunken fire pit in the middle, ringed by an arch of log ledges climbing to a high perch.
  'ember-ring': {
    name: 'Ember Ring',
    theme: THEMES.night,
    platforms: [
      { x: 5.5,  y: 3.4,   w: 11,  h: 1.2 },   // campground (top 4)
      { x: 26.5, y: 3.4,   w: 11,  h: 1.2 },
      { x: 16,   y: 1.9,   w: 10,  h: 1.2 },   // the fire pit, a step down (top 2.5)
      { x: 8.5,  y: 7.25,  w: 3.5, h: 0.5 },   // the ring of ledges (top 7.5, 10.5, 13)
      { x: 23.5, y: 7.25,  w: 3.5, h: 0.5 },
      { x: 12,   y: 10.25, w: 3,   h: 0.5 },
      { x: 20,   y: 10.25, w: 3,   h: 0.5 },
      { x: 16,   y: 12.75, w: 3.5, h: 0.5 },
    ],
    spawns: [
      { x: 3.5, y: 4 }, { x: 28.5, y: 4 }, { x: 8.5, y: 7.5 }, { x: 23.5, y: 7.5 },
      { x: 12, y: 10.5 }, { x: 20, y: 10.5 },
    ],
    patches: [{ x: 12.6, y: 2.5 }, { x: 19.4, y: 2.5 }, { x: 16, y: 13 }, { x: 1.5, y: 4 }, { x: 30.5, y: 4 }],
    bales: [{ x: 10.3, y: 4 }, { x: 21.7, y: 4 }],   // logs at the pit's edge
    spikes: [],
    fires: [{ x: 16, y: 2.5, w: 2.4 }],             // the big fire in the pit
  },
  // Two cliffs and a three-plank bridge hanging from lanterns over the drop.
  'lantern-bridge': {
    name: 'Lantern Bridge',
    theme: THEMES.night,
    platforms: [
      { x: 4.5,  y: 2.5,   w: 9,  h: 3 },     // cliffs (top 4)
      { x: 27.5, y: 2.5,   w: 9,  h: 3 },
      { x: 3.5,  y: 7.25,  w: 5,  h: 0.5 },   // cliff ledges (top 7.5)
      { x: 28.5, y: 7.25,  w: 5,  h: 0.5 },
      { x: 6.5,  y: 10.25, w: 3,  h: 0.5 },   // lookouts (top 10.5)
      { x: 25.5, y: 10.25, w: 3,  h: 0.5 },
    ],
    spawns: [
      { x: 4, y: 4 }, { x: 28, y: 4 }, { x: 2.5, y: 7.5 }, { x: 29.5, y: 7.5 },
      { x: 6.5, y: 10.5 }, { x: 25.5, y: 10.5 },
    ],
    patches: [{ x: 7.5, y: 4 }, { x: 24.5, y: 4 }, { x: 5, y: 7.5 }, { x: 27, y: 7.5 }],
    bales: [{ x: 1.2, y: 4 }, { x: 30.8, y: 4 }],
    spikes: [], fires: [],
    planks: [   // the bridge (top 4, level with the cliffs)
      { x: 11.4, y: 3.85, w: 4.2, h: 0.3 },
      { x: 16,   y: 3.85, w: 4.2, h: 0.3 },
      { x: 20.6, y: 3.85, w: 4.2, h: 0.3 },
    ],
    chains: [   // two each, from lantern hooks up in the dark
      { plank: 0, ax: -1.9, ay: 0.15, hx: 9.5,  hy: 10 },
      { plank: 0, ax: 1.9,  ay: 0.15, hx: 13.3, hy: 10 },
      { plank: 1, ax: -1.9, ay: 0.15, hx: 14.1, hy: 10 },
      { plank: 1, ax: 1.9,  ay: 0.15, hx: 17.9, hy: 10 },
      { plank: 2, ax: -1.9, ay: 0.15, hx: 18.7, hy: 10 },
      { plank: 2, ax: 1.9,  ay: 0.15, hx: 22.5, hy: 10 },
    ],
  },
  // A flat campground piled with logs: two log pyramids to climb, cover everywhere.
  'log-pile': {
    name: 'Log Pile',
    theme: THEMES.night,
    platforms: [
      { x: 16,   y: 2.9,   w: 30, h: 1.2 },   // campground (top 3.5)
      { x: 4.5,  y: 6.75,  w: 4,  h: 0.5 },   // side log racks (top 7)
      { x: 27.5, y: 6.75,  w: 4,  h: 0.5 },
      { x: 16,   y: 6.95,  w: 5,  h: 0.5 },   // middle rack (top 7.2)
      { x: 16,   y: 10.55, w: 3,  h: 0.5 },   // top perch (top 10.8)
    ],
    spawns: [
      { x: 3.5, y: 3.5 }, { x: 28.5, y: 3.5 }, { x: 12.5, y: 3.5 }, { x: 19.5, y: 3.5 },
      { x: 5.2, y: 7 }, { x: 26.8, y: 7 },
    ],
    patches: [{ x: 16, y: 3.5 }, { x: 1.8, y: 3.5 }, { x: 30.2, y: 3.5 }, { x: 16, y: 7.2 }, { x: 16, y: 10.8 }],
    bales: [
      { x: 7.95, y: 3.5 }, { x: 9, y: 3.5 }, { x: 10.05, y: 3.5 }, { x: 8.45, y: 4.3 }, { x: 9.55, y: 4.3 }, { x: 9, y: 5.1 },         // left log pyramid
      { x: 21.95, y: 3.5 }, { x: 23, y: 3.5 }, { x: 24.05, y: 3.5 }, { x: 22.45, y: 4.3 }, { x: 23.55, y: 4.3 }, { x: 23, y: 5.1 },  // right log pyramid
      { x: 14.3, y: 7.2 }, { x: 17.7, y: 7.2 },   // cover on the middle rack
      { x: 3, y: 7 }, { x: 29, y: 7 },            // and on the side racks
    ],
    spikes: [], fires: [],
  },
  // A great tree in the middle: boughs climbing both sides of the trunk to the crown and the owl's perch.
  'owl-tree': {
    name: 'Owl Tree',
    theme: THEMES.night,
    platforms: [
      { x: 16,   y: 2.4,   w: 30,  h: 1.2 },               // ground (top 3)
      { x: 16,   y: 9.1,   w: 1.6, h: 5.8, wall: true },   // the trunk (on the low bough, up to the crown)
      { x: 16,   y: 5.95,  w: 7,   h: 0.5 },               // low bough (top 6.2)
      { x: 10,   y: 9.15,  w: 3,   h: 0.5 },               // branches (top 9.4)
      { x: 22,   y: 9.15,  w: 3,   h: 0.5 },
      { x: 16,   y: 12.3,  w: 6,   h: 0.6 },               // the crown (top 12.6)
      { x: 16,   y: 15.2,  w: 2,   h: 0.4 },               // the owl's perch (top 15.4)
      { x: 3.5,  y: 6.15,  w: 3.5, h: 0.5 },               // bushes (top 6.4)
      { x: 28.5, y: 6.15,  w: 3.5, h: 0.5 },
    ],
    spawns: [
      { x: 6.5, y: 3 }, { x: 25.5, y: 3 }, { x: 11, y: 3 }, { x: 21, y: 3 },
      { x: 3.5, y: 6.4 }, { x: 28.5, y: 6.4 },
    ],
    patches: [{ x: 16, y: 3 }, { x: 16, y: 15.4 }, { x: 10, y: 9.4 }, { x: 22, y: 9.4 }, { x: 1.8, y: 3 }, { x: 30.2, y: 3 }],
    bales: [{ x: 13.4, y: 6.2 }, { x: 18.6, y: 6.2 }],   // logs on the low bough
    spikes: [], fires: [],
  },
  // A river crossing: stepping stones and a drifting log raft between two banks with campfires.
  'midnight-ford': {
    name: 'Midnight Ford',
    theme: THEMES.night,
    platforms: [
      { x: 4.5,  y: 2.6,  w: 9,   h: 1.4 },   // banks (top 3.3)
      { x: 27.5, y: 2.6,  w: 9,   h: 1.4 },
      { x: 11,   y: 2.4,  w: 1.6, h: 0.8 },   // stepping stones (top 2.8, 2.4)
      { x: 14,   y: 2,    w: 1.6, h: 0.8 },
      { x: 18,   y: 2,    w: 1.6, h: 0.8 },
      { x: 21,   y: 2.4,  w: 1.6, h: 0.8 },
      { x: 3.5,  y: 6.55, w: 4,   h: 0.5 },   // bank ledges (top 6.8)
      { x: 28.5, y: 6.55, w: 4,   h: 0.5 },
      { x: 8.5,  y: 9.25, w: 2.5, h: 0.5 },   // high steps (top 9.5)
      { x: 23.5, y: 9.25, w: 2.5, h: 0.5 },
      { x: 16,   y: 9.55, w: 4,   h: 0.5 },   // over the river (top 9.8): only the raft gets you up there
    ],
    spawns: [
      { x: 1.8, y: 3.3 }, { x: 30.2, y: 3.3 }, { x: 8, y: 3.3 }, { x: 24, y: 3.3 },
      { x: 3.5, y: 6.8 }, { x: 28.5, y: 6.8 },
    ],
    patches: [{ x: 14, y: 2.4 }, { x: 18, y: 2.4 }, { x: 16, y: 9.8 }, { x: 8.5, y: 9.5 }, { x: 23.5, y: 9.5 }],
    bales: [],
    spikes: [],
    fires: [{ x: 5, y: 3.3, w: 1.2 }, { x: 27, y: 3.3, w: 1.2 }],   // campfires on the banks
    movers: [{ x: 11.5, y: 5.95, w: 3, h: 0.5, x2: 20.5, y2: 5.95, speed: 1.5, pause: 1 }],   // the log raft (top 6.2)
  },
}
