// PLAIN MAPS (Plain theme) — test chambers: symmetric and clean, each one showing off a mechanic.
// Maps: The Box · Pendulums · Conveyor · Cannon Range · Arena. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const PLAIN_MAPS = {
  // A closed chamber: walls and a ceiling all round, with a doorway out each side and a gap in the floor.
  'the-box': {
    name: 'The Box',
    theme: THEMES.plain,
    platforms: [
      { x: 0.4,  y: 3.75,  w: 0.8,  h: 7.5, wall: true },   // walls, a doorway in each (7.5 to 10)
      { x: 0.4,  y: 13.65, w: 0.8,  h: 7.3, wall: true },
      { x: 31.6, y: 3.75,  w: 0.8,  h: 7.5, wall: true },
      { x: 31.6, y: 13.65, w: 0.8,  h: 7.3, wall: true },
      { x: 7,    y: 17.65, w: 14,   h: 0.7, wall: true },   // ceiling (bottom 17.3), a gap in the middle
      { x: 25,   y: 17.65, w: 14,   h: 0.7, wall: true },
      { x: 7,    y: 1.75,  w: 14,   h: 1.5 },               // floor (top 2.5), a gap from x 14 to 18
      { x: 25,   y: 1.75,  w: 14,   h: 1.5 },
      { x: 3,    y: 7.25,  w: 4.4,  h: 0.5 },               // doorway shelves (top 7.5)
      { x: 29,   y: 7.25,  w: 4.4,  h: 0.5 },
      { x: 16,   y: 5.95,  w: 4,    h: 0.5 },               // over the gap (top 6.2)
      { x: 9,    y: 9.75,  w: 3.5,  h: 0.5 },               // upper ledges (top 10)
      { x: 23,   y: 9.75,  w: 3.5,  h: 0.5 },
      { x: 16,   y: 12.75, w: 5,    h: 0.5 },               // top (top 13)
    ],
    spawns: [
      { x: 4, y: 2.5 }, { x: 28, y: 2.5 }, { x: 10, y: 2.5 }, { x: 22, y: 2.5 },
      { x: 3, y: 7.5 }, { x: 29, y: 7.5 },
    ],
    patches: [{ x: 16, y: 6.2 }, { x: 16, y: 13 }, { x: 7, y: 2.5 }, { x: 25, y: 2.5 }, { x: 9, y: 10 }, { x: 23, y: 10 }],
    bales: [], spikes: [], fires: [],
  },
  // A pitchfork pit crossed on planks that each hang from one chain: they tip and swing under you.
  pendulums: {
    name: 'Pendulums',
    theme: THEMES.plain,
    platforms: [
      { x: 3.5,  y: 4,     w: 7,   h: 0.8 },   // start ledges (top 4.4)
      { x: 28.5, y: 4,     w: 7,   h: 0.8 },
      { x: 16,   y: 1.5,   w: 18,  h: 0.6 },   // pit floor under the pitchforks (top 1.8)
      { x: 4,    y: 7.75,  w: 3,   h: 0.5 },   // high ledges (top 8)
      { x: 28,   y: 7.75,  w: 3,   h: 0.5 },
      { x: 16,   y: 11.25, w: 4,   h: 0.5 },   // top (top 11.5)
    ],
    spawns: [
      { x: 1.5, y: 4.4 }, { x: 30.5, y: 4.4 }, { x: 5.5, y: 4.4 }, { x: 26.5, y: 4.4 },
      { x: 4.5, y: 8 }, { x: 27.5, y: 8 },
    ],
    patches: [{ x: 3.5, y: 4.4 }, { x: 28.5, y: 4.4 }, { x: 3, y: 8 }, { x: 29, y: 8 }, { x: 16, y: 11.5 }],
    bales: [],
    spikes: [{ x: 16, y: 1.8, w: 17.6 }],
    fires: [],
    planks: [   // low row (tops 4.4, 5.4) and a high row (top 8.6)
      { x: 9,    y: 4.25, w: 2.4, h: 0.3 },
      { x: 13.5, y: 5.25, w: 2.4, h: 0.3 },
      { x: 18.5, y: 5.25, w: 2.4, h: 0.3 },
      { x: 23,   y: 4.25, w: 2.4, h: 0.3 },
      { x: 11,   y: 8.45, w: 2.4, h: 0.3 },
      { x: 21,   y: 8.45, w: 2.4, h: 0.3 },
    ],
    chains: [   // one each, from its middle
      { plank: 0, ax: 0, ay: 0.15, hx: 9,    hy: 9 },
      { plank: 1, ax: 0, ay: 0.15, hx: 13.5, hy: 10 },
      { plank: 2, ax: 0, ay: 0.15, hx: 18.5, hy: 10 },
      { plank: 3, ax: 0, ay: 0.15, hx: 23,   hy: 9 },
      { plank: 4, ax: 0, ay: 0.15, hx: 11,   hy: 13.5 },
      { plank: 5, ax: 0, ay: 0.15, hx: 21,   hy: 13.5 },
    ],
  },
  // Islands over a drop, linked by moving platforms: ferries across, lifts up to the top.
  conveyor: {
    name: 'Conveyor',
    theme: THEMES.plain,
    platforms: [
      { x: 3.5,  y: 3.6,   w: 7, h: 0.8 },   // side bases (top 4)
      { x: 28.5, y: 3.6,   w: 7, h: 0.8 },
      { x: 16,   y: 3.6,   w: 4, h: 0.8 },   // middle island (top 4)
      { x: 5,    y: 7.35,  w: 4, h: 0.5 },   // high decks (top 7.6)
      { x: 27,   y: 7.35,  w: 4, h: 0.5 },
      { x: 16,   y: 11.75, w: 6, h: 0.5 },   // top (top 12)
    ],
    spawns: [
      { x: 2, y: 4 }, { x: 30, y: 4 }, { x: 5.5, y: 4 }, { x: 26.5, y: 4 },
      { x: 5, y: 7.6 }, { x: 27, y: 7.6 },
    ],
    patches: [{ x: 16, y: 4 }, { x: 16, y: 12 }, { x: 3.5, y: 4 }, { x: 28.5, y: 4 }],
    bales: [], spikes: [], fires: [],
    movers: [
      { x: 8.75,  y: 3.75, w: 2.5, h: 0.5, x2: 12.25, y2: 3.75,  speed: 2,   pause: 1 },     // ferries to the island
      { x: 23.25, y: 3.75, w: 2.5, h: 0.5, x2: 19.75, y2: 3.75,  speed: 2,   pause: 1 },
      { x: 10,    y: 7.35, w: 2,   h: 0.5, x2: 10,    y2: 11.75, speed: 1.5, pause: 1.5 },   // lifts from the decks to the top
      { x: 22,    y: 7.35, w: 2,   h: 0.5, x2: 22,    y2: 11.75, speed: 1.5, pause: 1.5 },
    ],
  },
  // A firing range: cannons in the towers skim the floor, and lob gourds onto the top from the tower tops.
  'cannon-range': {
    name: 'Cannon Range',
    theme: THEMES.plain,
    platforms: [
      { x: 16,   y: 2.6,   w: 24,  h: 1.2 },               // the range floor (top 3.2)
      { x: 3.5,  y: 4.6,   w: 1,   h: 9.2, wall: true },   // towers at each end
      { x: 28.5, y: 4.6,   w: 1,   h: 9.2, wall: true },
      { x: 3.5,  y: 9.45,  w: 2.4, h: 0.5 },               // tower tops (top 9.7)
      { x: 28.5, y: 9.45,  w: 2.4, h: 0.5 },
      { x: 7.5,  y: 6.55,  w: 5,   h: 0.5 },               // side ledges (top 6.8)
      { x: 24.5, y: 6.55,  w: 5,   h: 0.5 },
      { x: 16,   y: 9.55,  w: 5,   h: 0.5 },               // middle (top 9.8)
      { x: 16,   y: 12.95, w: 3,   h: 0.5 },               // top (top 13.2)
    ],
    spawns: [
      { x: 6, y: 6.8 }, { x: 26, y: 6.8 }, { x: 9, y: 6.8 }, { x: 23, y: 6.8 },
      { x: 14.5, y: 9.8 }, { x: 17.5, y: 9.8 },
    ],
    patches: [{ x: 16, y: 3.2 }, { x: 16, y: 13.2 }, { x: 7.5, y: 6.8 }, { x: 24.5, y: 6.8 }],
    bales: [], spikes: [], fires: [],
    cannons: [   // (taking turns: a floor shot every 2 s, a lob every 3 s)
      { x: 4,  y: 4.6, face: 'right', aim: 15,  speed: 20,   every: 4, delay: 3 },   // low shots along the floor, landing mid-range
      { x: 28, y: 4.6, face: 'left',  aim: 165, speed: 20,   every: 4, delay: 5 },
      { x: 3,  y: 9.7, face: 'top',   aim: 50,  speed: 21.5, every: 6, delay: 4 },   // high lobs over everyone onto the top
      { x: 29, y: 9.7, face: 'top',   aim: 130, speed: 21.5, every: 6, delay: 7 },
    ],
  },
  // The classic: one wide stage over the drop, two side platforms and a top one, little ledges off the ends.
  arena: {
    name: 'Arena',
    theme: THEMES.plain,
    platforms: [
      { x: 16,   y: 3.2,   w: 22,  h: 1.6 },   // the stage (top 4)
      { x: 9.5,  y: 7.15,  w: 5,   h: 0.5 },   // side platforms (top 7.4)
      { x: 22.5, y: 7.15,  w: 5,   h: 0.5 },
      { x: 16,   y: 10.55, w: 5,   h: 0.5 },   // top (top 10.8)
      { x: 2,    y: 5.25,  w: 2.5, h: 0.5 },   // ledges off the ends (top 5.5)
      { x: 30,   y: 5.25,  w: 2.5, h: 0.5 },
    ],
    spawns: [
      { x: 8, y: 4 }, { x: 24, y: 4 }, { x: 12.5, y: 4 }, { x: 19.5, y: 4 },
      { x: 9.5, y: 7.4 }, { x: 22.5, y: 7.4 },
    ],
    patches: [{ x: 16, y: 4 }, { x: 16, y: 10.8 }, { x: 2, y: 5.5 }, { x: 30, y: 5.5 }],
    bales: [], spikes: [], fires: [],
  },
}
