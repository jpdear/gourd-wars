# Gourd Wars

A 2–4 player, physics brawler: stick figures fighting with pumpkins that grow
out of the ground. Friends connect peer-to-peer. Desktop browsers only.

**Play:** https://jpdear.github.io/gourd-wars/

How the game works (rules, pumpkins, maps, menus) is in [docs/DESIGN.md](docs/DESIGN.md).

## Running it locally

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install      # once
npm run dev      # opens a local copy that reloads when you save a file
```

Two tabs of the dev server can play each other (host in one, join with the code in the other).
A dev copy can't join the live game (or the other way around): its version ends in `-dev`.

```bash
npm test         # the tests (also run before every deploy)
npm run build    # the site, as published, in dist/  (npm run preview serves it)
```

## Releasing

Push to `main`. GitHub runs the tests, builds the site and publishes it, usually within a minute
(see the repo's Actions tab). If the tests fail, nothing is published.

**Versions** look like `0.19.4`. You choose the first two numbers in `src/version.js`
(`VERSION`); the third counts commits since you last changed it, so every push gets a new
number on its own. Friends can only play together on the exact same version, so after a push,
anyone with the game open is asked to refresh. Change `VERSION` when you want to mark a
milestone (`0.20`, … and `1.0` for the first full release).

## The code

Plain JavaScript modules, built with [Vite](https://vite.dev). Physics:
[Planck.js](https://piqnt.com/planck.js/); networking: [PeerJS](https://peerjs.com).

```
index.html            the page: canvas, menu screens, editor shell
lab.html              the effects lab (dev only: localhost:5199/lab.html; not in the build)
styles/               base, menus, map editor, tuning panel;
                      tokens.css: every color and font they use
docs/                 DESIGN.md (the design doc), HANDOFF.md, style-guide.html (the look: every value)
src/
  main.js             starts the app
  version.js          the version (see Releasing)
  config.js           CONFIG: the numbers that set how the game feels
  game/               the game itself: physics and rules. No DOM, so the tests can run it.
    game.js             create the world, step it, players coming and going, round resets
    spawns.js           who starts where (random spots, never two on one)
    player.js           the active ragdoll stick figure
    pumpkinTypes.js     every pumpkin's numbers + spawn rates
    pumpkins.js         throwing, hits, knockback        powers.js   what the specials do
    traps.js            planted gourds: Chompers (biting) and Landmines (blowing up)
    pickups.js          what the harvest key can pick up (pumpkins from their patches)
    level.js            hay bales, pitchforks, bonfires, moving platforms
    cannons.js          gourd cannons (a map piece firing gourds)
    planks.js           hanging planks and the chains holding them up (players grab chains: see player.js)
    patches.js, match.js, transition.js (the map pan), input.js, snapshot.js
  maps/               built-in maps and themes; custom maps (clean-up, checks, map codes)
                      (sets/: 5 more built-in maps for each theme, a file per theme)
  render/             draws a frame from a snapshot (the same on the host and guests);
                      palette.js: every color and font the canvas uses; shading.js: the two-tone shadow side
                      scenery.js: map backdrops (cached), their moving parts and weather, and platform tops
                      effects.js: particles, blast clouds and popups (made locally from game events)
                      mapPicture.js: a map's still picture (My Maps' tiles), drawn by the renderer
                      anims.js: the bits of gourds that move on their own (blinking lights, glows, trails)
                      gfx.js: your graphics settings as the drawing reads them (colorblind colors, shake, ...)
                      statusLooks.js: how bales and players look damaged, frozen or glued
  net/                connections (links.js) and the message format (protocol.js)
  ui/                 the HTML parts: menu (and its title art and animated logo), tuning panel, map editor
                      (editor/: editor.js, tools.js, icons.js toolbar pictures, tips.js first-time tips)
  lab/                the effects lab: tries for gourd breaks, firing, animations, status looks and backdrop pieces
                      (variants.js), side by side with what the game does now
  app/                runs it all in the page:
    app.js              startup + the frame loop          session.js  practice / couch / host / join
    settings.js         saved choices (pumpkins, maps…)   menus.js    what the buttons do
    customMaps.js       My Maps grid, editor, play tests  controls.js keyboard + mouse
    feedback.js         Feedback → Google Form            keybinds.js your keybinds
    graphics.js         graphics + accessibility settings gamepad.js  reading controllers
    couch.js            Local Game (lobby, dropped pads)  seats.js    which controller plays whom
  util/               math, colors, saved data (storage.js has every key the game saves)
tests/
  replay.test.js      plays a scripted 3-minute match with fixed randomness and checks it
                      plays out exactly as recorded (catches any change in how the game plays).
                      Local only: other CPUs/Node versions do math a hair differently, and the
                      physics turns that into a different match, so the deploy skips it.
  …                   versions, map codes, the network format
```

**When the replay test fails:** something changed how the game plays. If that was the point
(new tuning, a new pumpkin), re-record it with `npx vitest run -u`; if not, it caught a bug.
It can also fail after you update Node (different math, same game): re-record then too.
