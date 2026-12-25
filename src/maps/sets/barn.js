// BARN MAPS (Barn theme) — indoors: walls, ceilings, lofts, hanging rafters (planks on chains), stacks of hay bales.
// Maps: Rafters · Hay Stacks · Stable Stalls · Silo Climb · Tractor Shed. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const BARN_MAPS = {
  // Swinging rafters hung from a tie beam, over a floor of pitchforks.
  rafters: {
    name: 'Rafters',
    theme: THEMES.barn,
    platforms: [
      { x: 0.4,  y: 9,     w: 0.8,  h: 18,  wall: true },   // walls
      { x: 31.6, y: 9,     w: 0.8,  h: 18,  wall: true },
      { x: 16,   y: 17.65, w: 32,   h: 0.7, wall: true },   // ceiling
      { x: 16,   y: 1.3,   w: 30.4, h: 2.6 },               // barn floor (top 2.6), pitchforks in the middle
      { x: 4.5,  y: 5.75,  w: 7.4,  h: 0.5 },               // lofts (top 6)
      { x: 27.5, y: 5.75,  w: 7.4,  h: 0.5 },
      { x: 6.5,  y: 9.35,  w: 3,    h: 0.4 },               // shelves over the lofts (top 9.55)
      { x: 25.5, y: 9.35,  w: 3,    h: 0.4 },
      { x: 16,   y: 13,    w: 12,   h: 0.5 },               // tie beam (top 13.25): the rafters hang from it
    ],
    spawns: [
      { x: 2.5, y: 2.6 }, { x: 29.5, y: 2.6 }, { x: 8, y: 2.6 }, { x: 24, y: 2.6 },
      { x: 3, y: 6 }, { x: 29, y: 6 },
    ],
    patches: [
      { x: 5, y: 2.6 }, { x: 27, y: 2.6 }, { x: 6.5, y: 9.55 }, { x: 25.5, y: 9.55 }, { x: 16, y: 13.25 },
    ],
    bales: [
      { x: 10.9, y: 2.6 }, { x: 21.1, y: 2.6 },                                            // before the pitchforks
      { x: 1.4, y: 6 }, { x: 1.4, y: 6.8 }, { x: 30.6, y: 6 }, { x: 30.6, y: 6.8 },        // stacks on the lofts
    ],
    spikes: [{ x: 16, y: 2.6, w: 8 }],
    fires: [],
    planks: [   // three rafters (top 8.5), two chains each
      { x: 11.4, y: 8.35, w: 3, h: 0.3 },
      { x: 16,   y: 8.35, w: 3, h: 0.3 },
      { x: 20.6, y: 8.35, w: 3, h: 0.3 },
    ],
    chains: [
      { plank: 0, ax: -1.3, ay: 0.15, hx: 10.1, hy: 12.75 },
      { plank: 0, ax: 1.3,  ay: 0.15, hx: 12.7, hy: 12.75 },
      { plank: 1, ax: -1.3, ay: 0.15, hx: 14.7, hy: 12.75 },
      { plank: 1, ax: 1.3,  ay: 0.15, hx: 17.3, hy: 12.75 },
      { plank: 2, ax: -1.3, ay: 0.15, hx: 19.3, hy: 12.75 },
      { plank: 2, ax: 1.3,  ay: 0.15, hx: 21.9, hy: 12.75 },
    ],
  },
  // Pyramids of hay bales to climb and shove, with a trapdoor by each loft.
  'hay-stacks': {
    name: 'Hay Stacks',
    theme: THEMES.barn,
    platforms: [
      { x: 0.4,  y: 9,     w: 0.8, h: 18,  wall: true },   // walls
      { x: 31.6, y: 9,     w: 0.8, h: 18,  wall: true },
      { x: 16,   y: 17.65, w: 32,  h: 0.7, wall: true },   // ceiling
      { x: 3.9,  y: 1.3,   w: 6.2, h: 2.6 },               // barn floor (top 2.6), trapdoors from x 7 to 8.5 and 23.5 to 25
      { x: 16,   y: 1.3,   w: 15,  h: 2.6 },
      { x: 28.1, y: 1.3,   w: 6.2, h: 2.6 },
      { x: 3.4,  y: 5.55,  w: 5.2, h: 0.5 },               // lofts (top 5.8)
      { x: 28.6, y: 5.55,  w: 5.2, h: 0.5 },
      { x: 9.5,  y: 8.2,   w: 2.5, h: 0.4 },               // shelves (top 8.4)
      { x: 22.5, y: 8.2,   w: 2.5, h: 0.4 },
      { x: 16,   y: 10.35, w: 5,   h: 0.5 },               // beam over the big stack (top 10.6)
    ],
    spawns: [
      { x: 2.5, y: 2.6 }, { x: 29.5, y: 2.6 }, { x: 4, y: 5.8 }, { x: 28, y: 5.8 },
      { x: 9.5, y: 8.4 }, { x: 22.5, y: 8.4 },
    ],
    patches: [
      { x: 5.5, y: 2.6 }, { x: 26.5, y: 2.6 }, { x: 5.3, y: 5.8 }, { x: 26.7, y: 5.8 }, { x: 16, y: 10.6 },
    ],
    bales: [
      { x: 14.425, y: 2.6 }, { x: 15.475, y: 2.6 }, { x: 16.525, y: 2.6 }, { x: 17.575, y: 2.6 },   // the big stack: 4-3-2-1
      { x: 14.95, y: 3.4 }, { x: 16, y: 3.4 }, { x: 17.05, y: 3.4 },
      { x: 15.475, y: 4.2 }, { x: 16.525, y: 4.2 },
      { x: 16, y: 5 },
      { x: 9.55, y: 2.6 }, { x: 10.6, y: 2.6 }, { x: 11.65, y: 2.6 },                             // left stack: 3-2-1
      { x: 10.075, y: 3.4 }, { x: 11.125, y: 3.4 },
      { x: 10.6, y: 4.2 },
      { x: 20.35, y: 2.6 }, { x: 21.4, y: 2.6 }, { x: 22.45, y: 2.6 },                            // right stack
      { x: 20.875, y: 3.4 }, { x: 21.925, y: 3.4 },
      { x: 21.4, y: 4.2 },
      { x: 1.4, y: 5.8 }, { x: 1.4, y: 6.6 }, { x: 30.6, y: 5.8 }, { x: 30.6, y: 6.6 },           // on the lofts
    ],
    spikes: [], fires: [],
  },
  // A row of horse stalls: hop the low dividers, run the walkway on the stall roofs, mind the hole in the middle stall.
  'stable-stalls': {
    name: 'Stable Stalls',
    theme: THEMES.barn,
    platforms: [
      { x: 0.4,   y: 9,     w: 0.8,  h: 18,  wall: true },   // walls
      { x: 31.6,  y: 9,     w: 0.8,  h: 18,  wall: true },
      { x: 16,    y: 17.65, w: 32,   h: 0.7, wall: true },   // ceiling
      { x: 7.65,  y: 1.3,   w: 13.7, h: 2.6 },               // barn floor (top 2.6), a hole from x 14.5 to 17.5
      { x: 24.35, y: 1.3,   w: 13.7, h: 2.6 },
      { x: 6.9,   y: 3.05,  w: 0.4,  h: 0.9, wall: true },   // stall dividers (top 3.5: hop over)
      { x: 13,    y: 3.05,  w: 0.4,  h: 0.9, wall: true },
      { x: 19,    y: 3.05,  w: 0.4,  h: 0.9, wall: true },
      { x: 25.1,  y: 3.05,  w: 0.4,  h: 0.9, wall: true },
      { x: 5.65,  y: 6.05,  w: 9.7,  h: 0.3 },               // walkways on the stall roofs (top 6.2)
      { x: 26.35, y: 6.05,  w: 9.7,  h: 0.3 },
      { x: 4,     y: 9.6,   w: 3.5,  h: 0.4 },               // hay shelves (top 9.8)
      { x: 28,    y: 9.6,   w: 3.5,  h: 0.4 },
      { x: 16,    y: 9.4,   w: 6,    h: 0.4 },               // beam over the middle stall (top 9.6)
    ],
    spawns: [
      { x: 3.8, y: 2.6 }, { x: 28.2, y: 2.6 }, { x: 9.9, y: 2.6 }, { x: 22.1, y: 2.6 },
      { x: 8.5, y: 6.2 }, { x: 23.5, y: 6.2 },
    ],
    patches: [
      { x: 2, y: 2.6 }, { x: 30, y: 2.6 }, { x: 11.6, y: 2.6 }, { x: 20.4, y: 2.6 },
      { x: 4, y: 9.8 }, { x: 28, y: 9.8 }, { x: 16, y: 9.6 },
    ],
    bales: [
      { x: 6, y: 2.6 }, { x: 26, y: 2.6 },          // feed in the end stalls
      { x: 1.4, y: 6.2 }, { x: 30.6, y: 6.2 },      // on the walkways
    ],
    spikes: [], fires: [],
  },
  // A silo to climb from the inside, with lifts in shafts on either side.
  'silo-climb': {
    name: 'Silo Climb',
    theme: THEMES.barn,
    platforms: [
      { x: 0.4,  y: 9,     w: 0.8,  h: 18,  wall: true },   // walls
      { x: 31.6, y: 9,     w: 0.8,  h: 18,  wall: true },
      { x: 16,   y: 17.65, w: 32,   h: 0.7, wall: true },   // ceiling
      { x: 4.6,  y: 1.3,   w: 7.6,  h: 2.6 },               // barn floor (top 2.6), lift shafts from x 8.4 to 10.6 and 21.4 to 23.6
      { x: 16,   y: 1.3,   w: 10.8, h: 2.6 },
      { x: 27.4, y: 1.3,   w: 7.6,  h: 2.6 },
      { x: 12.8, y: 9.3,   w: 0.5,  h: 8.2, wall: true },   // the silo (from 5.2 up to 13.4: walk in underneath)
      { x: 19.2, y: 9.3,   w: 0.5,  h: 8.2, wall: true },
      { x: 14.3, y: 5.6,   w: 2.5,  h: 0.4 },               // ledges up the inside (tops 5.8, 8.8, 11.8)
      { x: 17.7, y: 8.6,   w: 2.5,  h: 0.4 },
      { x: 14.3, y: 11.6,  w: 2.5,  h: 0.4 },
      { x: 16,   y: 14.4,  w: 3,    h: 0.4 },               // the top of the silo (top 14.6)
      { x: 4.4,  y: 5.95,  w: 7.2,  h: 0.5 },               // lofts (top 6.2)
      { x: 27.6, y: 5.95,  w: 7.2,  h: 0.5 },
      { x: 4,    y: 9.4,   w: 3,    h: 0.4 },               // shelves over the lofts (top 9.6)
      { x: 28,   y: 9.4,   w: 3,    h: 0.4 },
    ],
    spawns: [
      { x: 2.5, y: 2.6 }, { x: 29.5, y: 2.6 }, { x: 6.5, y: 2.6 }, { x: 25.5, y: 2.6 },
      { x: 4, y: 6.2 }, { x: 28, y: 6.2 },
    ],
    patches: [
      { x: 16, y: 2.6 }, { x: 6.5, y: 6.2 }, { x: 25.5, y: 6.2 }, { x: 4, y: 9.6 }, { x: 28, y: 9.6 },
      { x: 16, y: 14.6 },
    ],
    bales: [{ x: 1.4, y: 6.2 }, { x: 1.4, y: 7 }, { x: 30.6, y: 6.2 }, { x: 30.6, y: 7 }],   // stacks on the lofts
    spikes: [], fires: [],
    movers: [   // lifts: flush with the floor at the bottom (the shaft's open while they're up), up by the silo's top
      { x: 9.5,  y: 2.4, w: 2, h: 0.4, x2: 9.5,  y2: 12.4, speed: 2, pause: 1.5 },
      { x: 22.5, y: 2.4, w: 2, h: 0.4, x2: 22.5, y2: 12.4, speed: 2, pause: 1.5 },
    ],
  },
  // A shed with a tractor in it, a crane running overhead, cannons in the roof, and big doors open to the drop.
  'tractor-shed': {
    name: 'Tractor Shed',
    theme: THEMES.barn,
    platforms: [
      { x: 0.4,  y: 11.9,  w: 0.8, h: 12.2, wall: true },   // walls (from 5.8 up: the doors are open under them)
      { x: 31.6, y: 11.9,  w: 0.8, h: 12.2, wall: true },
      { x: 16,   y: 17.65, w: 32,  h: 0.7,  wall: true },   // ceiling
      { x: 16,   y: 1.3,   w: 29,  h: 2.6 },                // shed floor (top 2.6): off its ends is a fall
      { x: 16,   y: 3.5,   w: 6,   h: 1.8 },                // the tractor (top 4.4)
      { x: 16,   y: 5.6,   w: 2.6, h: 2.4 },                // its cab (top 6.8)
      { x: 3,    y: 6.05,  w: 4.4, h: 0.3 },                // tool shelves on the walls (top 6.2)
      { x: 29,   y: 6.05,  w: 4.4, h: 0.3 },
      { x: 6.5,  y: 9.2,   w: 3,   h: 0.4 },                // high shelves (top 9.4)
      { x: 25.5, y: 9.2,   w: 3,   h: 0.4 },
      { x: 16,   y: 14.4,  w: 4,   h: 0.4 },                // roof loft (top 14.6): from the crane
    ],
    spawns: [
      { x: 3, y: 2.6 }, { x: 29, y: 2.6 }, { x: 9.5, y: 2.6 }, { x: 22.5, y: 2.6 },
      { x: 13.7, y: 4.4 }, { x: 18.3, y: 4.4 },
    ],
    patches: [
      { x: 3, y: 6.2 }, { x: 29, y: 6.2 }, { x: 16, y: 6.8 }, { x: 6.5, y: 9.4 }, { x: 25.5, y: 9.4 },
      { x: 16, y: 14.6 },
    ],
    bales: [
      { x: 11.1, y: 2.6 }, { x: 12.15, y: 2.6 }, { x: 11.625, y: 3.4 },   // stacks beside the tractor
      { x: 20.9, y: 2.6 }, { x: 19.85, y: 2.6 }, { x: 20.375, y: 3.4 },
    ],
    spikes: [], fires: [],
    movers: [{ x: 10, y: 11.3, w: 3, h: 0.4, x2: 22, y2: 11.3, speed: 2, pause: 1.5 }],   // the crane, between the high shelves
    cannons: [   // in the roof, lobbing down toward the tractor in turns
      { x: 5,  y: 17.3, face: 'bottom', aim: -55,  speed: 9, every: 6, delay: 3 },
      { x: 27, y: 17.3, face: 'bottom', aim: -125, speed: 9, every: 6, delay: 6 },
    ],
  },
}
