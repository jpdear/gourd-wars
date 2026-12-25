// SUNSET MAPS (Sunset theme) — harvest fields: wide and low, short walls as corn rows, hay wagons on moving platforms.
// Maps: Harvest Row · Corn Maze · Long Furrow · Hay Wagon · Sundown Ridge. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const SUNSET_MAPS = {
  // One long field cut by rows of corn to hop over, with ledges above.
  'harvest-row': {
    name: 'Harvest Row',
    theme: THEMES.sunset,
    platforms: [
      { x: 16,   y: 2,    w: 30,  h: 1.6 },               // the field (top 2.8)
      { x: 6,    y: 3.5,  w: 0.5, h: 1.4, wall: true },   // corn rows (top 4.2)
      { x: 11,   y: 3.5,  w: 0.5, h: 1.4, wall: true },
      { x: 21,   y: 3.5,  w: 0.5, h: 1.4, wall: true },
      { x: 26,   y: 3.5,  w: 0.5, h: 1.4, wall: true },
      { x: 8.5,  y: 6.25, w: 4,   h: 0.5 },               // ledges (top 6.5)
      { x: 23.5, y: 6.25, w: 4,   h: 0.5 },
      { x: 16,   y: 6.75, w: 5,   h: 0.5 },               // middle ledge (top 7)
      { x: 3,    y: 9.25, w: 3,   h: 0.5 },               // high sides (top 9.5)
      { x: 29,   y: 9.25, w: 3,   h: 0.5 },
      { x: 16,   y: 10.25, w: 3,  h: 0.5 },               // top perch (top 10.5)
    ],
    spawns: [
      { x: 3.5, y: 2.8 }, { x: 28.5, y: 2.8 }, { x: 8.5, y: 2.8 }, { x: 23.5, y: 2.8 },
      { x: 3, y: 9.5 }, { x: 29, y: 9.5 },
    ],
    patches: [{ x: 16, y: 2.8 }, { x: 8.5, y: 6.5 }, { x: 23.5, y: 6.5 }, { x: 16, y: 10.5 }],
    bales: [{ x: 13, y: 2.8 }, { x: 19, y: 2.8 }],
    spikes: [], fires: [],
  },
  // Three tiers of field, each split up by corn rows.
  'corn-maze': {
    name: 'Corn Maze',
    theme: THEMES.sunset,
    platforms: [
      { x: 16,   y: 1.9,  w: 30,  h: 1.2 },               // the ground (top 2.5)
      { x: 7,    y: 5.55, w: 9,   h: 0.5 },               // middle tier (top 5.8)
      { x: 25,   y: 5.55, w: 9,   h: 0.5 },
      { x: 16,   y: 9.05, w: 9,   h: 0.5 },               // top tier (top 9.3)
      { x: 4,    y: 9.05, w: 3,   h: 0.5 },               // side perches (top 9.3)
      { x: 28,   y: 9.05, w: 3,   h: 0.5 },
      { x: 16,   y: 12.35, w: 3,  h: 0.5 },               // the crown (top 12.6)
      { x: 13.5, y: 3.3,  w: 0.5, h: 1.6, wall: true },   // corn rows on the ground (top 4.1)
      { x: 18.5, y: 3.3,  w: 0.5, h: 1.6, wall: true },
      { x: 9,    y: 6.5,  w: 0.5, h: 1.4, wall: true },   // on the middle tier (top 7.2)
      { x: 23,   y: 6.5,  w: 0.5, h: 1.4, wall: true },
      { x: 12.2, y: 9.9,  w: 0.5, h: 1.2, wall: true },   // at the ends of the top tier (top 10.5)
      { x: 19.8, y: 9.9,  w: 0.5, h: 1.2, wall: true },
    ],
    spawns: [
      { x: 6, y: 2.5 }, { x: 26, y: 2.5 }, { x: 6.5, y: 5.8 }, { x: 25.5, y: 5.8 },
      { x: 4, y: 9.3 }, { x: 28, y: 9.3 },
    ],
    patches: [{ x: 16, y: 2.5 }, { x: 3.5, y: 5.8 }, { x: 28.5, y: 5.8 }, { x: 16, y: 9.3 }, { x: 16, y: 12.6 }],
    bales: [{ x: 2, y: 2.5 }, { x: 30, y: 2.5 }],
    spikes: [], fires: [],
  },
  // Two wide, low fields with a burning furrow between them and a row of plots above.
  'long-furrow': {
    name: 'Long Furrow',
    theme: THEMES.sunset,
    platforms: [
      { x: 6.25,  y: 2.3,  w: 11.5, h: 2.4 },   // fields (top 3.5)
      { x: 25.75, y: 2.3,  w: 11.5, h: 2.4 },
      { x: 16,    y: 1.5,  w: 8,    h: 0.6 },   // the furrow (top 1.8)
      { x: 3.5,   y: 6.75, w: 3,    h: 0.5 },   // the row of plots (top 7)
      { x: 9.75,  y: 6.75, w: 3,    h: 0.5 },
      { x: 16,    y: 6.75, w: 3,    h: 0.5 },
      { x: 22.25, y: 6.75, w: 3,    h: 0.5 },
      { x: 28.5,  y: 6.75, w: 3,    h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 3.5 }, { x: 29.5, y: 3.5 }, { x: 8, y: 3.5 }, { x: 24, y: 3.5 },
      { x: 9.75, y: 7 }, { x: 22.25, y: 7 },
    ],
    patches: [{ x: 13.3, y: 1.8 }, { x: 18.7, y: 1.8 }, { x: 3.5, y: 7 }, { x: 28.5, y: 7 }, { x: 16, y: 7 }],
    bales: [
      { x: 5, y: 3.5 }, { x: 6.05, y: 3.5 }, { x: 5.5, y: 4.3 }, { x: 11, y: 3.5 },       // left field: stack + furrow edge
      { x: 27, y: 3.5 }, { x: 25.95, y: 3.5 }, { x: 26.5, y: 4.3 }, { x: 21, y: 3.5 },   // right field
    ],
    spikes: [],
    fires: [{ x: 16, y: 1.8, w: 1.6 }],   // stubble burning in the furrow
  },
  // Two fields with no ground between: ride the hay wagons across.
  'hay-wagon': {
    name: 'Hay Wagon',
    theme: THEMES.sunset,
    platforms: [
      { x: 5,    y: 2.9,   w: 9,  h: 1.2 },   // fields (top 3.5)
      { x: 27,   y: 2.9,   w: 9,  h: 1.2 },
      { x: 4.5,  y: 6.75,  w: 4,  h: 0.5 },   // side ledges (top 7)
      { x: 27.5, y: 6.75,  w: 4,  h: 0.5 },
      { x: 8.5,  y: 10.25, w: 3,  h: 0.5 },   // high ledges (top 10.5)
      { x: 23.5, y: 10.25, w: 3,  h: 0.5 },
      { x: 16,   y: 10.25, w: 4,  h: 0.5 },   // high middle (top 10.5)
    ],
    spawns: [
      { x: 3, y: 3.5 }, { x: 29, y: 3.5 }, { x: 7.5, y: 3.5 }, { x: 24.5, y: 3.5 },
      { x: 4.5, y: 7 }, { x: 27.5, y: 7 },
    ],
    patches: [{ x: 1.5, y: 3.5 }, { x: 30.5, y: 3.5 }, { x: 8.5, y: 10.5 }, { x: 23.5, y: 10.5 }, { x: 16, y: 10.5 }],
    bales: [{ x: 8.8, y: 3.5 }, { x: 23.2, y: 3.5 }, { x: 3, y: 7 }, { x: 29, y: 7 }],
    spikes: [], fires: [],
    movers: [   // the wagons: a low one at field height, a high one going the other way
      { x: 12, y: 3.2, w: 4, h: 0.6, x2: 20, y2: 3.2, speed: 2, pause: 1 },
      { x: 20, y: 6.7, w: 4, h: 0.6, x2: 12, y2: 6.7, speed: 2, pause: 1 },
    ],
  },
  // A hill climbing up to a peak, with cannons on the peak lobbing gourds down both sides.
  'sundown-ridge': {
    name: 'Sundown Ridge',
    theme: THEMES.sunset,
    platforms: [
      { x: 4.25,  y: 2.4,  w: 7.5, h: 1.2 },   // foot of the hill (top 3)
      { x: 27.75, y: 2.4,  w: 7.5, h: 1.2 },
      { x: 10,    y: 3.15, w: 4,   h: 2.7 },   // slopes (top 4.5)
      { x: 22,    y: 3.15, w: 4,   h: 2.7 },
      { x: 16,    y: 3.9,  w: 8,   h: 4.2 },   // the peak (top 6)
      { x: 4.5,   y: 6.25, w: 3.5, h: 0.5 },   // side ledges (top 6.5)
      { x: 27.5,  y: 6.25, w: 3.5, h: 0.5 },
      { x: 16,    y: 9.25, w: 4,   h: 0.5 },   // over the peak (top 9.5)
      { x: 9.5,   y: 9.75, w: 3,   h: 0.5 },   // sky ledges (top 10)
      { x: 22.5,  y: 9.75, w: 3,   h: 0.5 },
    ],
    spawns: [
      { x: 2.5, y: 3 }, { x: 29.5, y: 3 }, { x: 10, y: 4.5 }, { x: 22, y: 4.5 },
      { x: 4.5, y: 6.5 }, { x: 27.5, y: 6.5 },
    ],
    patches: [{ x: 16, y: 6 }, { x: 16, y: 9.5 }, { x: 6.5, y: 3 }, { x: 25.5, y: 3 }],
    bales: [{ x: 14.2, y: 6 }, { x: 17.8, y: 6 }],
    spikes: [], fires: [],
    cannons: [   // at the peak's edges, lobbing down the slopes (taking turns)
      { x: 12.6, y: 6, face: 'top', aim: 140, speed: 8, every: 6, delay: 3 },
      { x: 19.4, y: 6, face: 'top', aim: 40,  speed: 8, every: 6, delay: 6 },
    ],
  },
}
