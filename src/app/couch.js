// LOCAL GAME: up to 4 players on one computer, each on their own controller, sharing one screen. Nothing
// goes online. Play → Local Game (its match settings) → Open Lobby. In the lobby, A on a controller joins
// (the next free color: the controller that pressed Open Lobby joins right away) and B gets up again; once
// 2+ have joined, Start (the button, or a player's Start) begins the match. It runs like a hosted one
// (rounds, map rotation, sights, scores), with every player here. Which controller plays whom: seats.js.
//
// Only the players get around the menus (a spare controller can't). Mid-match, a controller that goes
// away (battery, Bluetooth) pauses the game until it comes back, or a spare one presses A to take over.
// Otherwise a new controller's A joins mid-match: the next free color, jumping in at the start of the next
// round (0 points), like a friend joining online. The pause menu's Leave Game takes out the player whose
// controller pressed it; with fewer than 2 left, it's back to the lobby.
// The session itself (mode 'couch', leaving it) is in session.js.
import { addPlayer, queuePlayer, removePlayer, resetRound } from '../game/game.js'
import { startMatch } from '../game/match.js'
import { snapPlayer } from '../game/snapshot.js'
import { playerName } from '../render/gfx.js'
import { padBinds, padButtonName } from './gamepad.js'
import { onMenuAction, openPauseMenu, refreshPauseInfo } from './menus.js'
import { createSeats } from './seats.js'
import { matchSettings } from './settings.js'
import { app, showMessage } from './state.js'

const seats = createSeats()
export const MIN_PLAYERS = 2

// where a player's torso is in the snapshot being drawn ({x, y}), or null while they're out
const torsoOf = slot => {
  const p = app.snap && snapPlayer(app.snap, slot)
  return p && !p.dead ? { x: p.parts[0][0], y: p.parts[0][1] } : null
}
const names = slots => slots.map(playerName).join(', ')

// Starting over (a new lobby, or leaving a local game): nobody seated.
export function clearCouch() {
  seats.clear()
}

// The lobby's seats (and whether enough have joined), when they change.
let shown = null
export function showCouchLobby(force = true) {
  const key = seats.slots().join()
  if (!force && key === shown) return
  shown = key
  app.menu.showCouchSeats(seats.slots(), MIN_PLAYERS)
}

// Start the match with whoever has joined (2+): just them in the game, by their colors.
export function startCouchMatch() {
  const { game, menu } = app, slots = seats.slots()
  if (slots.length < MIN_PLAYERS) { menu.setText('couch-status', `Need at least ${MIN_PLAYERS} players: press A on another controller.`); return }
  for (const p of [...game.players]) if (p.isDummy || !slots.includes(p.index)) removePlayer(game, p.index)
  for (const slot of slots) addPlayer(game, slot)
  startMatch(game, matchSettings)
  menu.hide()
}

// The controllers that get around the menus: the players'.
export const couchMenuPads = pads => seats.pads(pads)

// Each frame (in a local game or not, after the menus have had their turn: so the A that pressed Open Lobby
// joins). active: we're in a local game. Joining and getting up in the lobby, and controllers coming and going.
export function updateCouch(pads, active) {
  const { menu } = app
  const lobby = menu.open && menu.screen === 'couch'
  const { presses, lost, found } = seats.update(pads, menu.open)
  const leaving = leaveAsked
  leaveAsked = false
  if (!active) return
  if (lobby) {
    seats.dropLost()   // (a controller that goes away in the lobby just gets up)
    for (const { index, button, seated } of presses) {
      if (button === 'confirm' && !seated) seats.join(index)
      else if (button === 'back' && seated) seats.leave(index)
      else if (button === 'back' && !seats.size) { onMenuAction('couch-back'); return }
    }
    showCouchLobby(false)
    return
  }
  for (const { index, button, seated } of presses) if (button === 'confirm' && !seated) joinMidMatch(index)
  if (leaving) leaveFrom(presses)
  if (lost.length && !menu.open) openPauseMenu()
  if (found.length) showMessage(`${names(found)}'s controller is back!`)
  if (lost.length || found.length || presses.length) refreshPauseInfo()
}

// A spare controller's A mid-match: it takes over a player whose controller went away, or else joins
// (next round). Nothing if all 4 seats are taken.
function joinMidMatch(index) {
  let slot = seats.takeOver(index)
  if (slot !== null) return showMessage(`A new controller is playing ${playerName(slot)}`)
  slot = seats.join(index)
  if (slot === null) return
  queuePlayer(app.game, slot)
  showMessage(`${playerName(slot)} joins next round!`)
}

// Leave Game (in the pause menu): it's whoever's controller pressed it. The menus have had their turn
// this frame before updateCouch, so that press is among this frame's presses (none: the mouse or keyboard).
let leaveAsked = false
export function askToLeave() { leaveAsked = true }
function leaveFrom(presses) {
  const press = presses.find(p => p.button === 'confirm' && p.seated)
  if (!press) return app.menu.setText('paused-info', 'Press Leave Game with the controller of the player who is leaving.')
  const slot = seats.leave(press.index), name = playerName(slot)
  removePlayer(app.game, slot)
  if (seats.size < MIN_PLAYERS) return backToLobby(`${name} left.`)
  showMessage(`${name} left.`)
}

// Too few left for a match: back to the lobby, whoever's still here still seated.
function backToLobby(why) {
  const { game, menu } = app
  game.match = null
  game.joining = []
  game.timeScale = 1
  if (!game.transition) resetRound(game)
  menu.show('couch')
  showCouchLobby()
  menu.setText('couch-status', `${why} Waiting for players (${MIN_PLAYERS} or more)`)
}

// What's going on, for the pause menu (and who's missing a controller).
export function describeCouch() {
  const lost = seats.lostSlots()
  const missing = lost.length ? ` ${names(lost)}'s controller disconnected: turn it back on, or press A on a spare one to take over.` : ''
  const next = app.game.joining.length ? ` ${names(app.game.joining)} ${app.game.joining.length > 1 ? 'jump' : 'jumps'} in next round.` : ''
  return `Local game: ${names(seats.slots())}.${next}${missing}`
}

// Every player's input for one physics step, by slot (nobody moves while a menu is up).
export const takeCouchInputs = () => seats.takeInputs(torsoOf, app.menu.open)

// What the screen shows for each player: [{ slot, aim, harvestKey }] (their sight, their harvest bubble).
export const couchViews = () => seats.views(torsoOf).map(v => ({ slot: v.slot, aim: v.aim, harvestKey: padButtonName(padBinds.harvest, v.style, true) }))
