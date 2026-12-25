// GRAVEYARD MAPS (Graveyard theme) — spooky: tombstone walls, crypts with ceilings, swaying planks on chains.
// Maps: Tombstone Row · Crypt Steps · Haunted Bridge · Mausoleum · Bell Tower. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const GRAVEYARD_MAPS = {
  // One long graveyard with rows of tombstones to hide behind and hop over, and ledges up above.
  'tombstone-row': {
    name: 'Tombstone Row',
    theme: THEMES.graveyard,
    platforms: [
      { x: 16,   y: 2.9,   w: 30,  h: 1.2 },              // the graveyard (top 3.5)
      { x: 6,    y: 4.2,   w: 0.8, h: 1.4, wall: true },  // tombstones
      { x: 11,   y: 4.2,   w: 0.8, h: 1.4, wall: true },
      { x: 16,   y: 4.5,   w: 1,   h: 2,   wall: true },  // the big headstone in the middle
      { x: 21,   y: 4.2,   w: 0.8, h: 1.4, wall: true },
      { x: 26,   y: 4.2,   w: 0.8, h: 1.4, wall: true },
      { x: 3.5,  y: 6.75,  w: 4,   h: 0.5 },              // low ledges (top 7)
      { x: 16,   y: 6.75,  w: 5,   h: 0.5 },
      { x: 28.5, y: 6.75,  w: 4,   h: 0.5 },
      { x: 8.5,  y: 10.25, w: 3.5, h: 0.5 },              // high ledges (top 10.5)
      { x: 23.5, y: 10.25, w: 3.5, h: 0.5 },
      { x: 16,   y: 13.35, w: 4,   h: 0.5 },              // top ledge (top 13.6)
    ],
    spawns: [{ x: 3, y: 3.5 }, { x: 29, y: 3.5 }, { x: 8.5, y: 3.5 }, { x: 23.5, y: 3.5 }, { x: 3.5, y: 7 }, { x: 28.5, y: 7 }],
    patches: [{ x: 13.5, y: 3.5 }, { x: 18.5, y: 3.5 }, { x: 16, y: 7 }, { x: 16, y: 13.6 }],
    bales: [], spikes: [], fires: [],
  },
  // Steps down into a crypt: a roof over an open grave full of pitchforks.
  'crypt-steps': {
    name: 'Crypt Steps',
    theme: THEMES.graveyard,
    platforms: [
      { x: 2.25,  y: 4.7,   w: 4.5, h: 9.4 },              // steps down from the sides (tops 9.4, 7.2, 5)
      { x: 29.75, y: 4.7,   w: 4.5, h: 9.4 },
      { x: 6.5,   y: 3.6,   w: 4,   h: 7.2 },
      { x: 25.5,  y: 3.6,   w: 4,   h: 7.2 },
      { x: 10,    y: 2.5,   w: 3,   h: 5 },
      { x: 22,    y: 2.5,   w: 3,   h: 5 },
      { x: 13,    y: 1.4,   w: 3,   h: 2.8 },              // crypt floor (top 2.8), the grave from x 14.5 to 17.5
      { x: 19,    y: 1.4,   w: 3,   h: 2.8 },
      { x: 16,    y: 0.5,   w: 3,   h: 1 },                // bottom of the grave (top 1)
      { x: 16,    y: 7.1,   w: 6,   h: 0.6 },              // crypt roof (top 7.4, 4 m over the floor)
      { x: 13.3,  y: 6,     w: 0.6, h: 1.6, wall: true },  // door lintels hanging from the roof (doorways 2.4 m)
      { x: 18.7,  y: 6,     w: 0.6, h: 1.6, wall: true },
      { x: 9.5,   y: 11.35, w: 3,   h: 0.5 },              // high ledges (top 11.6)
      { x: 22.5,  y: 11.35, w: 3,   h: 0.5 },
      { x: 16,    y: 10.75, w: 3,   h: 0.5 },              // over the crypt (top 11)
    ],
    spawns: [{ x: 2, y: 9.4 }, { x: 30, y: 9.4 }, { x: 6.5, y: 7.2 }, { x: 25.5, y: 7.2 }, { x: 12.3, y: 2.8 }, { x: 19.7, y: 2.8 }],
    patches: [{ x: 10, y: 5 }, { x: 22, y: 5 }, { x: 16, y: 7.4 }, { x: 16, y: 11 }],
    bales: [],
    spikes: [{ x: 16, y: 1, w: 3 }],
    fires: [],
  },
  // A chasm between two cliffs, crossed by a bridge of planks hanging on chains from the ledges above.
  'haunted-bridge': {
    name: 'Haunted Bridge',
    theme: THEMES.graveyard,
    platforms: [
      { x: 3.5,  y: 2.25,  w: 7, h: 4.5 },   // cliffs (top 4.5)
      { x: 28.5, y: 2.25,  w: 7, h: 4.5 },
      { x: 3,    y: 7.55,  w: 4, h: 0.5 },   // cliff ledges (top 7.8)
      { x: 29,   y: 7.55,  w: 4, h: 0.5 },
      { x: 9.5,  y: 8.75,  w: 4, h: 0.5 },   // ledges the outer planks hang from (top 9, bottom 8.5)
      { x: 22.5, y: 8.75,  w: 4, h: 0.5 },
      { x: 16,   y: 9.75,  w: 7, h: 0.5 },   // the middle ledge the inner planks hang from (top 10, bottom 9.5)
      { x: 5,    y: 11.75, w: 3, h: 0.5 },   // high ledges (top 12)
      { x: 27,   y: 11.75, w: 3, h: 0.5 },
      { x: 16,   y: 13.25, w: 3, h: 0.5 },   // top perch (top 13.5)
    ],
    spawns: [{ x: 3, y: 4.5 }, { x: 29, y: 4.5 }, { x: 3, y: 7.8 }, { x: 29, y: 7.8 }, { x: 14, y: 10 }, { x: 18, y: 10 }],
    patches: [{ x: 5.5, y: 4.5 }, { x: 26.5, y: 4.5 }, { x: 9.5, y: 9 }, { x: 22.5, y: 9 }, { x: 16, y: 13.5 }],
    bales: [], spikes: [], fires: [],
    planks: [   // the bridge (top 4.45, level with the cliffs), four planks with gaps between
      { x: 9.5,  y: 4.3, w: 3.6, h: 0.3 },
      { x: 13.8, y: 4.3, w: 3.6, h: 0.3 },
      { x: 18.2, y: 4.3, w: 3.6, h: 0.3 },
      { x: 22.5, y: 4.3, w: 3.6, h: 0.3 },
    ],
    chains: [   // two each, up to the undersides of the ledges
      { plank: 0, ax: -1.2, ay: 0.15, hx: 8.3,  hy: 8.5 },
      { plank: 0, ax: 1.2,  ay: 0.15, hx: 10.7, hy: 8.5 },
      { plank: 1, ax: -1.2, ay: 0.15, hx: 12.6, hy: 9.5 },
      { plank: 1, ax: 1.2,  ay: 0.15, hx: 15,   hy: 9.5 },
      { plank: 2, ax: -1.2, ay: 0.15, hx: 17,   hy: 9.5 },
      { plank: 2, ax: 1.2,  ay: 0.15, hx: 19.4, hy: 9.5 },
      { plank: 3, ax: -1.2, ay: 0.15, hx: 21.3, hy: 8.5 },
      { plank: 3, ax: 1.2,  ay: 0.15, hx: 23.7, hy: 8.5 },
    ],
  },
  // A mausoleum in the middle of the yard: doorways under its walls, a gallery inside, a roof to fight
  // on, and braziers burning by the doors.
  'mausoleum': {
    name: 'Mausoleum',
    theme: THEMES.graveyard,
    platforms: [
      { x: 16,   y: 2.4,   w: 30,   h: 1.2 },              // the yard (top 3)
      { x: 10.5, y: 7.9,   w: 0.8,  h: 5,   wall: true },  // walls, over doorways (2.4 m)
      { x: 21.5, y: 7.9,   w: 0.8,  h: 5,   wall: true },
      { x: 16,   y: 10.7,  w: 12.6, h: 0.6 },              // the roof (top 11)
      { x: 16,   y: 11.6,  w: 6,    h: 1.2 },              // its pediment (top 12.2)
      { x: 16,   y: 6.35,  w: 5,    h: 0.5 },              // gallery inside (top 6.6)
      { x: 3.5,  y: 6.55,  w: 4,    h: 0.5 },              // yard ledges (top 6.8)
      { x: 28.5, y: 6.55,  w: 4,    h: 0.5 },
      { x: 6.5,  y: 9.75,  w: 3,    h: 0.5 },              // up to the roof (top 10)
      { x: 25.5, y: 9.75,  w: 3,    h: 0.5 },
      { x: 2.5,  y: 12.95, w: 3,    h: 0.5 },              // high corners (top 13.2)
      { x: 29.5, y: 12.95, w: 3,    h: 0.5 },
    ],
    spawns: [{ x: 3, y: 3 }, { x: 29, y: 3 }, { x: 12.5, y: 3 }, { x: 19.5, y: 3 }, { x: 3.5, y: 6.8 }, { x: 28.5, y: 6.8 }],
    patches: [{ x: 16, y: 3 }, { x: 16, y: 6.6 }, { x: 16, y: 12.2 }, { x: 2.5, y: 13.2 }, { x: 29.5, y: 13.2 }],
    bales: [], spikes: [],
    fires: [{ x: 7.8, y: 3, w: 1.2 }, { x: 24.2, y: 3, w: 1.2 }],   // braziers outside the doors
  },
  // A bell tower: an archway at its foot, a belfry on top with the bell swinging on its chain, and
  // scaffolds hanging on chains up the sides.
  'bell-tower': {
    name: 'Bell Tower',
    theme: THEMES.graveyard,
    platforms: [
      { x: 16,   y: 1.9,  w: 28,  h: 1.4 },              // the churchyard (top 2.6)
      { x: 5,    y: 3.2,  w: 0.8, h: 1.2, wall: true },  // tombstones
      { x: 27,   y: 3.2,  w: 0.8, h: 1.2, wall: true },
      { x: 16,   y: 8.1,  w: 3,   h: 5.8, wall: true },  // the tower, over an archway (2.6 m)
      { x: 16,   y: 11.2, w: 7,   h: 0.4 },              // belfry floor (top 11.4)
      { x: 16,   y: 16.2, w: 8,   h: 0.6, wall: true },  // belfry roof (bottom 15.9)
      { x: 12.7, y: 14.9, w: 0.4, h: 2,   wall: true },  // its eaves (open sides 2.5 m)
      { x: 19.3, y: 14.9, w: 0.4, h: 2,   wall: true },
      { x: 8,    y: 5.75, w: 4,   h: 0.5 },              // low ledges (top 6)
      { x: 24,   y: 5.75, w: 4,   h: 0.5 },
      { x: 9.5,  y: 10.8, w: 3,   h: 0.4 },              // ledges by the belfry (top 11)
      { x: 22.5, y: 10.8, w: 3,   h: 0.4 },
      { x: 4.5,  y: 14,   w: 4,   h: 0.5 },              // high ledges the scaffolds hang from (top 14.25, bottom 13.75)
      { x: 27.5, y: 14,   w: 4,   h: 0.5 },
    ],
    spawns: [{ x: 3, y: 2.6 }, { x: 29, y: 2.6 }, { x: 10, y: 2.6 }, { x: 22, y: 2.6 }, { x: 9.5, y: 11 }, { x: 22.5, y: 11 }],
    patches: [{ x: 16, y: 2.6 }, { x: 13.5, y: 11.4 }, { x: 18.5, y: 11.4 }, { x: 4.5, y: 14.25 }, { x: 27.5, y: 14.25 }],
    bales: [], spikes: [], fires: [],
    planks: [
      { x: 16,   y: 13,  w: 2,   h: 0.3 },   // the bell: one chain, swings when you bump it
      { x: 4.5,  y: 9.2, w: 3.4, h: 0.3 },   // scaffolds (top 9.35)
      { x: 27.5, y: 9.2, w: 3.4, h: 0.3 },
    ],
    chains: [
      { plank: 0, ax: 0,    ay: 0.15, hx: 16,   hy: 15.9 },
      { plank: 1, ax: -1.4, ay: 0.15, hx: 3.1,  hy: 13.75 },
      { plank: 1, ax: 1.4,  ay: 0.15, hx: 5.9,  hy: 13.75 },
      { plank: 2, ax: -1.4, ay: 0.15, hx: 26.1, hy: 13.75 },
      { plank: 2, ax: 1.4,  ay: 0.15, hx: 28.9, hy: 13.75 },
    ],
  },
}
