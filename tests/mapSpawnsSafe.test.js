// A quick play test of every built-in map: four players standing still on its spawns (every spawn gets a
// turn) for 5 seconds, with the map's movers, planks, fires and cannons all going. Nobody should fall off,
// get hurt or die just for standing where the map starts them.
import { describe, expect, it } from 'vitest'
import { CONFIG } from '../src/config.js'
import { addPlayer, createGame, resetRound, stepGame } from '../src/game/game.js'
import { emptyInput } from '../src/game/input.js'
import { BUILTIN_MAP_IDS, MAPS } from '../src/maps/builtin.js'

const SECONDS = 5
const AIMED_AT_SPAWNS = ['testing']   // (the test map: its cannons fire at where you start, on purpose)

describe('standing on a spawn is safe', () => {
  for (const id of BUILTIN_MAP_IDS.filter(id => !AIMED_AT_SPAWNS.includes(id))) {
    it(`${id} (${MAPS[id].name})`, () => {
      const spots = MAPS[id].spawns
      for (let first = 0; first < spots.length; first += 4) {
        const game = createGame({ spawnsBySlot: true })
        for (const slot of [0, 1, 2, 3]) addPlayer(game, slot)
        game.mapChoice = id
        resetRound(game)   // (a real round start: planks and bales built, moving platforms at their start)
        const mine = game.players.map((p, i) => spots[(first + i) % spots.length])
        game.players.forEach((p, i) => { p.spawn = mine[i]; p.respawn(game) })
        const inputs = [0, 1, 2, 3].map(() => emptyInput())
        for (let step = 0; step < SECONDS * 60; step++) {
          stepGame(game, inputs)
          for (const [i, p] of game.players.entries()) {
            const where = `spawn ${(first + i) % spots.length} (${mine[i].x}, ${mine[i].y}) at ${(step / 60).toFixed(1)} s`
            expect(p.dead || p.ko, `out: ${where}`).toBeFalsy()
            expect(p.health, `hurt: ${where}`).toBe(CONFIG.player.maxHealth)
          }
        }
      }
    })
  }
})
