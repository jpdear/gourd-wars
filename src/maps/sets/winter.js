// WINTER MAPS (Winter theme) — snow forts and frozen ponds: walls to hide behind, ski-lift moving platforms.
// Maps: Snow Fort · Frozen Pond · Ski Lift · Sled Hill · Igloo Village. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const WINTER_MAPS = {
  // Two snow forts face off across open ground: duck behind the front walls, or climb the towers.
  'snow-fort': {
    name: 'Snow Fort',
    theme: THEMES.winter,
    platforms: [
      { x: 16,   y: 1.5,  w: 30,  h: 3 },                // snowfield (top 3)
      { x: 9.5,  y: 4,    w: 0.8, h: 2,   wall: true },  // fort front walls (3 to 5): hide behind, hop over
      { x: 22.5, y: 4,    w: 0.8, h: 2,   wall: true },
      { x: 6,    y: 6.35, w: 4,   h: 0.5 },              // fort towers (top 6.6)
      { x: 26,   y: 6.35, w: 4,   h: 0.5 },
      { x: 2.5,  y: 9.6,  w: 3,   h: 0.5 },              // lookouts (top 9.85)
      { x: 29.5, y: 9.6,  w: 3,   h: 0.5 },
      { x: 16,   y: 3.5,  w: 5,   h: 1 },                // snow mound in no man's land (top 4)
      { x: 16,   y: 8.25, w: 7,   h: 0.5 },              // high ridge (top 8.5)
    ],
    spawns: [{ x: 3, y: 3 }, { x: 29, y: 3 }, { x: 6, y: 6.6 }, { x: 26, y: 6.6 }, { x: 16, y: 4 }],
    patches: [{ x: 7.8, y: 3 }, { x: 24.2, y: 3 }, { x: 16, y: 8.5 }, { x: 2.5, y: 9.85 }, { x: 29.5, y: 9.85 }],
    bales: [], spikes: [], fires: [],
  },
  // A sunken pond with a hole broken in the ice: jump it, or cross on the fallen log above.
  'frozen-pond': {
    name: 'Frozen Pond',
    theme: THEMES.winter,
    platforms: [
      { x: 3,    y: 2,    w: 6,   h: 4 },     // snowy banks (top 4)
      { x: 29,   y: 2,    w: 6,   h: 4 },
      { x: 10,   y: 1.1,  w: 8,   h: 2.2 },   // pond ice (top 2.2), the hole from x 14 to 18
      { x: 22,   y: 1.1,  w: 8,   h: 2.2 },
      { x: 16,   y: 5.8,  w: 7,   h: 0.4 },   // fallen log over the hole (top 6)
      { x: 3,    y: 7.35, w: 3.5, h: 0.5 },   // pine branches (top 7.6)
      { x: 29,   y: 7.35, w: 3.5, h: 0.5 },
      { x: 9,    y: 9.35, w: 3,   h: 0.5 },   // high branches (top 9.6)
      { x: 23,   y: 9.35, w: 3,   h: 0.5 },
    ],
    spawns: [{ x: 2.5, y: 4 }, { x: 29.5, y: 4 }, { x: 9, y: 2.2 }, { x: 23, y: 2.2 }, { x: 16, y: 6 }],
    patches: [{ x: 12.5, y: 2.2 }, { x: 19.5, y: 2.2 }, { x: 3, y: 7.6 }, { x: 29, y: 7.6 }, { x: 16, y: 6 }],
    bales: [], spikes: [], fires: [],
  },
  // Chairlifts carry you from the valley up to the two summits (the only way up there).
  'ski-lift': {
    name: 'Ski Lift',
    theme: THEMES.winter,
    platforms: [
      { x: 4.5,  y: 1.5,   w: 7,  h: 3 },     // lower slopes (top 3)
      { x: 27.5, y: 1.5,   w: 7,  h: 3 },
      { x: 16,   y: 1,     w: 16, h: 2 },     // valley (top 2)
      { x: 4,    y: 6.25,  w: 3,  h: 0.5 },   // slope ledges (top 6.5)
      { x: 28,   y: 6.25,  w: 3,  h: 0.5 },
      { x: 12.5, y: 5.75,  w: 2,  h: 0.5 },   // pylons (top 6)
      { x: 19.5, y: 5.75,  w: 2,  h: 0.5 },
      { x: 16,   y: 9.25,  w: 4,  h: 0.5 },   // middle peak (top 9.5)
      { x: 4,    y: 11.75, w: 6,  h: 0.5 },   // summit decks (top 12)
      { x: 28,   y: 11.75, w: 6,  h: 0.5 },
    ],
    spawns: [{ x: 3, y: 3 }, { x: 29, y: 3 }, { x: 12.5, y: 6 }, { x: 19.5, y: 6 }, { x: 16, y: 2 }],
    patches: [{ x: 3, y: 12 }, { x: 29, y: 12 }, { x: 16, y: 9.5 }, { x: 6, y: 3 }, { x: 26, y: 3 }],
    bales: [], spikes: [], fires: [],
    movers: [   // the chairlifts: from just over the valley (room to walk under) up to the summit decks
      { x: 10, y: 4.3, w: 2.6, h: 0.4, x2: 8.6,  y2: 11.8, speed: 2, pause: 1.5 },
      { x: 22, y: 4.3, w: 2.6, h: 0.4, x2: 23.4, y2: 11.8, speed: 2, pause: 1.5 },
    ],
  },
  // A stepped hill to be king of, with snowdrifts (bales) to hide behind on the way up.
  'sled-hill': {
    name: 'Sled Hill',
    theme: THEMES.winter,
    platforms: [
      { x: 16,   y: 1.25,  w: 30, h: 2.5 },   // foot of the hill (top 2.5)
      { x: 16,   y: 3.25,  w: 20, h: 1.5 },   // the hill's steps (tops 4, 5.5, 7)
      { x: 16,   y: 4.75,  w: 12, h: 1.5 },
      { x: 16,   y: 6.25,  w: 6,  h: 1.5 },
      { x: 4,    y: 5.75,  w: 4,  h: 0.5 },   // side perches (top 6)
      { x: 28,   y: 5.75,  w: 4,  h: 0.5 },
      { x: 16,   y: 10.25, w: 3,  h: 0.5 },   // cloud over the top (top 10.5)
    ],
    spawns: [{ x: 3, y: 2.5 }, { x: 29, y: 2.5 }, { x: 11.5, y: 5.5 }, { x: 20.5, y: 5.5 }, { x: 16, y: 7 }],
    patches: [{ x: 16, y: 10.5 }, { x: 4, y: 6 }, { x: 28, y: 6 }, { x: 8.5, y: 4 }, { x: 23.5, y: 4 }],
    bales: [{ x: 7, y: 4 }, { x: 25, y: 4 }, { x: 5.5, y: 2.5 }, { x: 26.5, y: 2.5 }],   // snowdrifts
    spikes: [], fires: [],
  },
  // Three igloos to duck into, with rope bridges between their roofs.
  'igloo-village': {
    name: 'Igloo Village',
    theme: THEMES.winter,
    platforms: [
      { x: 16,   y: 1.25, w: 28,  h: 2.5 },              // packed snow (top 2.5)
      { x: 5,    y: 6.05, w: 6,   h: 0.5 },              // igloo roofs (top 6.3)
      { x: 27,   y: 6.05, w: 6,   h: 0.5 },
      { x: 16,   y: 6.05, w: 8,   h: 0.5 },
      { x: 16,   y: 6.8,  w: 4,   h: 1 },                // big igloo's dome (top 7.3)
      { x: 2.3,  y: 4.15, w: 0.6, h: 3.3, wall: true },  // igloo back walls
      { x: 29.7, y: 4.15, w: 0.6, h: 3.3, wall: true },
      { x: 7.7,  y: 5.2,  w: 0.6, h: 1.2, wall: true },  // over the doorways (2.1 m doors)
      { x: 24.3, y: 5.2,  w: 0.6, h: 1.2, wall: true },
      { x: 12.3, y: 5.2,  w: 0.6, h: 1.2, wall: true },
      { x: 19.7, y: 5.2,  w: 0.6, h: 1.2, wall: true },
      { x: 10,   y: 9.75, w: 3,   h: 0.5 },              // icicle ledges the bridges hang from (top 10)
      { x: 22,   y: 9.75, w: 3,   h: 0.5 },
    ],
    spawns: [{ x: 4, y: 2.5 }, { x: 28, y: 2.5 }, { x: 4.5, y: 6.3 }, { x: 27.5, y: 6.3 }, { x: 16, y: 2.5 }],
    patches: [{ x: 6, y: 2.5 }, { x: 26, y: 2.5 }, { x: 16, y: 7.3 }, { x: 10, y: 10 }, { x: 22, y: 10 }],
    bales: [{ x: 10, y: 2.5 }, { x: 22, y: 2.5 }],
    spikes: [], fires: [],
    planks: [   // rope bridges from the side igloos to the big one (level with the roofs)
      { x: 10, y: 6.15, w: 3.6, h: 0.3 },
      { x: 22, y: 6.15, w: 3.6, h: 0.3 },
    ],
    chains: [
      { plank: 0, ax: -1.6, ay: 0.15, hx: 8.6,  hy: 9.5 },
      { plank: 0, ax: 1.6,  ay: 0.15, hx: 11.4, hy: 9.5 },
      { plank: 1, ax: -1.6, ay: 0.15, hx: 20.6, hy: 9.5 },
      { plank: 1, ax: 1.6,  ay: 0.15, hx: 23.4, hy: 9.5 },
    ],
  },
}
