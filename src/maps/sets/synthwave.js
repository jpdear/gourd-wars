// SYNTHWAVE MAPS (Synthwave theme) — an arcade: neon symmetry, lots of moving platforms, cannon "turrets".
// Maps: Neon Grid · Laser Lanes · Retro Drive · Pulse Tower · Arcade Cabinet. (Format: see builtin.js.)
import { THEMES } from '../themes.js'

export const SYNTHWAVE_MAPS = {
  // A clean grid of glowing tiles over the void, with two lifts riding up the side gaps.
  'neon-grid': {
    name: 'Neon Grid',
    theme: THEMES.synthwave,
    platforms: [
      { x: 4,    y: 3.7,   w: 5, h: 0.6 },   // floor tiles (top 4), 3 m gaps between them
      { x: 12,   y: 3.7,   w: 5, h: 0.6 },
      { x: 20,   y: 3.7,   w: 5, h: 0.6 },
      { x: 28,   y: 3.7,   w: 5, h: 0.6 },
      { x: 3.5,  y: 7.25,  w: 3, h: 0.5 },   // second row (top 7.5)
      { x: 16,   y: 7.25,  w: 5, h: 0.5 },
      { x: 28.5, y: 7.25,  w: 3, h: 0.5 },
      { x: 12,   y: 10.75, w: 4, h: 0.5 },   // third row (top 11)
      { x: 20,   y: 10.75, w: 4, h: 0.5 },
      { x: 4,    y: 13.75, w: 3, h: 0.5 },   // top row (top 14)
      { x: 16,   y: 13.75, w: 4, h: 0.5 },
      { x: 28,   y: 13.75, w: 3, h: 0.5 },
    ],
    spawns: [{ x: 4, y: 4 }, { x: 28, y: 4 }, { x: 12, y: 4 }, { x: 20, y: 4 }, { x: 12, y: 11 }, { x: 20, y: 11 }],
    patches: [{ x: 16, y: 7.5 }, { x: 3.5, y: 7.5 }, { x: 28.5, y: 7.5 }, { x: 16, y: 14 }],
    bales: [], spikes: [], fires: [],
    movers: [   // lifts in the outer gaps: floor tiles up to the third row
      { x: 8,  y: 3.75, w: 2, h: 0.5, x2: 8,  y2: 10.75, speed: 2, pause: 1 },
      { x: 24, y: 3.75, w: 2, h: 0.5, x2: 24, y2: 10.75, speed: 2, pause: 1 },
    ],
  },
  // Stacked lanes between two pylons; turrets on the pylons sweep the lane ends with low, flat shots.
  'laser-lanes': {
    name: 'Laser Lanes',
    theme: THEMES.synthwave,
    platforms: [
      { x: 1.4,  y: 6.5,   w: 0.8,  h: 13, wall: true },   // pylons (the turrets' mounts)
      { x: 30.6, y: 6.5,   w: 0.8,  h: 13, wall: true },
      { x: 16,   y: 3.1,   w: 28.4, h: 0.8 },              // bottom lane (top 3.5), pylon to pylon
      { x: 6.9,  y: 6.85,  w: 10.2, h: 0.5 },              // middle lanes (top 7.1), split in the middle
      { x: 25.1, y: 6.85,  w: 10.2, h: 0.5 },
      { x: 16,   y: 10.45, w: 8,    h: 0.5 },              // top lane (top 10.7)
      { x: 6,    y: 13.75, w: 6,    h: 0.5 },              // high lanes (top 14)
      { x: 26,   y: 13.75, w: 6,    h: 0.5 },
    ],
    spawns: [{ x: 13.8, y: 3.5 }, { x: 18.2, y: 3.5 }, { x: 6, y: 14 }, { x: 26, y: 14 }, { x: 14.5, y: 10.7 }, { x: 17.5, y: 10.7 }],
    patches: [{ x: 16, y: 3.5 }, { x: 7, y: 7.1 }, { x: 25, y: 7.1 }, { x: 16, y: 10.7 }],
    bales: [], spikes: [], fires: [],
    movers: [{ x: 13.5, y: 6.85, w: 2.5, h: 0.5, x2: 18.5, y2: 6.85, speed: 2.5, pause: 0.8 }],   // shuttle across the middle gap
    cannons: [   // two turrets per pylon, one per lane, taking turns: each sweeps the outer end of its lane
      { x: 1.8,  y: 4.6, face: 'right', aim: 12,  speed: 19, every: 4, delay: 3 },
      { x: 30.2, y: 4.6, face: 'left',  aim: 168, speed: 19, every: 4, delay: 3 },
      { x: 1.8,  y: 8.2, face: 'right', aim: 12,  speed: 19, every: 4, delay: 5 },
      { x: 30.2, y: 8.2, face: 'left',  aim: 168, speed: 19, every: 4, delay: 5 },
    ],
  },
  // A highway over the void: two roadsides, a median, and traffic (moving platforms) in three lanes.
  'retro-drive': {
    name: 'Retro Drive',
    theme: THEMES.synthwave,
    platforms: [
      { x: 3.5,  y: 3.4,   w: 6, h: 1.2 },   // roadsides (top 4)
      { x: 28.5, y: 3.4,   w: 6, h: 1.2 },
      { x: 16,   y: 3.4,   w: 3, h: 1.2 },   // the median (top 4)
      { x: 2,    y: 7.75,  w: 3, h: 0.5 },   // streetlamps (top 8)
      { x: 30,   y: 7.75,  w: 3, h: 0.5 },
      { x: 16,   y: 14.05, w: 5, h: 0.5 },   // the overhead sign (top 14.3)
    ],
    spawns: [{ x: 2.5, y: 4 }, { x: 29.5, y: 4 }, { x: 5, y: 4 }, { x: 27, y: 4 }, { x: 2, y: 8 }, { x: 30, y: 8 }],
    patches: [{ x: 16, y: 4 }, { x: 16, y: 14.3 }, { x: 3.8, y: 4 }, { x: 28.2, y: 4 }],
    bales: [], spikes: [], fires: [],
    movers: [
      { x: 8,  y: 3.75,  w: 2.5, h: 0.5, x2: 13, y2: 3.75,  speed: 2,   pause: 0.5 },   // slow lane: roadside to median and back
      { x: 24, y: 3.75,  w: 2.5, h: 0.5, x2: 19, y2: 3.75,  speed: 2,   pause: 0.5 },
      { x: 9,  y: 7.25,  w: 3,   h: 0.5, x2: 23, y2: 7.25,  speed: 3.5, pause: 0.8 },   // fast lane: all the way across
      { x: 5,  y: 10.75, w: 2.5, h: 0.5, x2: 13, y2: 10.75, speed: 2.5, pause: 0.5 },   // top lane: out to the sign and back
      { x: 27, y: 10.75, w: 2.5, h: 0.5, x2: 19, y2: 10.75, speed: 2.5, pause: 0.5 },
    ],
  },
  // A tower with a core, two tiers and a crown; elevators run up both sides, turrets on the crown.
  'pulse-tower': {
    name: 'Pulse Tower',
    theme: THEMES.synthwave,
    platforms: [
      { x: 16,   y: 2.8,   w: 14,  h: 1.2 },              // base (top 3.4)
      { x: 16,   y: 6.75,  w: 1.6, h: 6.7, wall: true },  // the core
      { x: 13,   y: 6.75,  w: 4.4, h: 0.5 },              // first tier (top 7), either side of the core
      { x: 19,   y: 6.75,  w: 4.4, h: 0.5 },
      { x: 16,   y: 10.35, w: 7,   h: 0.5 },              // second tier (top 10.6), on the core
      { x: 16,   y: 13.75, w: 4,   h: 0.5 },              // the crown (top 14)
      { x: 2.5,  y: 6.75,  w: 3,   h: 0.5 },              // outer perches (top 7 and 11.2)
      { x: 29.5, y: 6.75,  w: 3,   h: 0.5 },
      { x: 2.5,  y: 10.95, w: 3,   h: 0.5 },
      { x: 29.5, y: 10.95, w: 3,   h: 0.5 },
    ],
    spawns: [{ x: 11, y: 3.4 }, { x: 21, y: 3.4 }, { x: 2.5, y: 7 }, { x: 29.5, y: 7 }, { x: 13.2, y: 10.6 }, { x: 18.8, y: 10.6 }],
    patches: [{ x: 16, y: 14 }, { x: 10, y: 3.4 }, { x: 22, y: 3.4 }, { x: 2.5, y: 11.2 }, { x: 29.5, y: 11.2 }],
    bales: [], spikes: [], fires: [],
    movers: [   // elevators: base level to crown level
      { x: 6.5,  y: 3.15, w: 2.4, h: 0.5, x2: 6.5,  y2: 13.75, speed: 2.5, pause: 1.2 },
      { x: 25.5, y: 3.15, w: 2.4, h: 0.5, x2: 25.5, y2: 13.75, speed: 2.5, pause: 1.2 },
    ],
    cannons: [   // crown turrets lobbing out over the tiers, taking turns
      { x: 14.4, y: 14, face: 'top', aim: 125, speed: 11, every: 5, delay: 3 },
      { x: 17.6, y: 14, face: 'top', aim: 55,  speed: 11, every: 5, delay: 5.5 },
    ],
  },
  // Inside an arcade machine: walls and a marquee ceiling, invader turrets on the ceiling, and a paddle
  // sliding over a pit of pitchforks.
  'arcade-cabinet': {
    name: 'Arcade Cabinet',
    theme: THEMES.synthwave,
    platforms: [
      { x: 0.4,  y: 8.25,  w: 0.8,  h: 16.5, wall: true },   // cabinet sides
      { x: 31.6, y: 8.25,  w: 0.8,  h: 16.5, wall: true },
      { x: 16,   y: 16.15, w: 30.4, h: 0.7,  wall: true },   // the marquee (ceiling, bottom 15.8)
      { x: 5.4,  y: 3,     w: 9.2,  h: 1.2 },                // control panels (top 3.6)
      { x: 26.6, y: 3,     w: 9.2,  h: 1.2 },
      { x: 16,   y: 1.5,   w: 12,   h: 0.6 },                // pit floor under the pitchforks (top 1.8)
      { x: 5.5,  y: 6.95,  w: 6,    h: 0.5 },                // low blocks (top 7.2)
      { x: 26.5, y: 6.95,  w: 6,    h: 0.5 },
      { x: 16,   y: 8.35,  w: 6,    h: 0.5 },                // middle block (top 8.6)
      { x: 10,   y: 10.55, w: 3.5,  h: 0.5 },                // high blocks (top 10.8)
      { x: 22,   y: 10.55, w: 3.5,  h: 0.5 },
      { x: 4,    y: 13.15, w: 4.5,  h: 0.5 },                // top corners (top 13.4)
      { x: 28,   y: 13.15, w: 4.5,  h: 0.5 },
      { x: 16,   y: 12.95, w: 4,    h: 0.5 },                // top middle (top 13.2)
    ],
    spawns: [{ x: 2.5, y: 3.6 }, { x: 29.5, y: 3.6 }, { x: 5.5, y: 7.2 }, { x: 26.5, y: 7.2 }, { x: 10, y: 10.8 }, { x: 22, y: 10.8 }],
    patches: [{ x: 8, y: 3.6 }, { x: 24, y: 3.6 }, { x: 16, y: 8.6 }, { x: 4, y: 13.4 }, { x: 28, y: 13.4 }],
    bales: [],
    spikes: [{ x: 16, y: 1.8, w: 12 }],
    fires: [],
    movers: [{ x: 12.5, y: 3.35, w: 3, h: 0.5, x2: 19.5, y2: 3.35, speed: 2.5, pause: 0.6 }],   // the paddle, panel to panel
    cannons: [   // invaders on the ceiling, firing down at the middle block, taking turns
      { x: 12, y: 15.8, face: 'bottom', aim: -55,  speed: 6, every: 5, delay: 3 },
      { x: 20, y: 15.8, face: 'bottom', aim: -125, speed: 6, every: 5, delay: 5.5 },
    ],
  },
}
