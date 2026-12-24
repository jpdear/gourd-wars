// SEATS (local game: see couch.js): which controller plays which player when several share one screen.
// A seat is one controller (by its gamepad index) playing one slot (color: Blue, Red, ...). Every frame,
// update() reads all the controllers; takeInputs() gives each seated player their input for one physics step.
//
// Each seat works like a single controller does in solo play (see controls.js): the left stick moves, the
// right stick aims (twin-stick: out from your player the way you push it; let go and the aim stays), and
// buttons held while a menu was up don't count until they're let go (the A that pressed Resume doesn't jump).
// Until you've pushed the right stick, you aim straight ahead toward the middle of the map.
//
// A seat whose controller goes away is lost (its player stands still) until that controller comes back
// (found) or a spare one takes it over.
import { CONFIG, MAX_PLAYERS } from '../config.js'
import { emptyInput } from '../game/input.js'
import { readPad } from './gamepad.js'

const REACH = 30   // m: how far out the stick's aim point goes (as in controls.js)
const PRESSES = ['confirm', 'back']   // (the fresh presses update() reports, by menu button name)

// navigator.getGamepads() → index → controller (the connected ones)
function byIndex(pads) {
  const out = new Map()
  ;[...pads].forEach((p, i) => { if (p && p.connected) out.set(p.index ?? i, p) })
  return out
}

export function createSeats() {
  const seats = new Map()   // gamepad index → { slot, now (readPad), tapped, ignored, aim, lost, last }
  let before = new Map()    // gamepad index → its readPad last frame (every controller, seated or not)
  const seatOfSlot = slot => [...seats.entries()].find(([, s]) => s.slot === slot)

  // where a seat aims (arena meters): out from its player's torso the way its stick last pointed
  function aimPoint(seat, torso) {
    if (!torso) return seat.last
    const dir = seat.aim || { x: torso.x < CONFIG.view.w / 2 ? 1 : -1, y: 0 }
    return (seat.last = { x: torso.x + dir.x * REACH, y: torso.y + dir.y * REACH })
  }

  return {
    get size() { return seats.size },
    // the seated slots, in order
    slots: () => [...seats.values()].map(s => s.slot).sort((a, b) => a - b),
    lostSlots: () => [...seats.values()].filter(s => s.lost).map(s => s.slot).sort((a, b) => a - b),
    isSeated: index => seats.has(index),
    clear() { seats.clear() },

    // A controller sits down in the first free slot: that slot, or null (already seated, or all 4 taken).
    join(index) {
      if (seats.has(index)) return null
      const taken = this.slots()
      const slot = [...Array(MAX_PLAYERS).keys()].find(k => !taken.includes(k))
      if (slot === undefined) return null
      seats.set(index, { slot, now: readPad(null), tapped: new Set(), ignored: new Set(), aim: null, lost: false, last: { x: 0, y: 0 }, settling: true })
      return slot
    },
    // A controller gets up: its slot, or null if it wasn't seated.
    leave(index) {
      const seat = seats.get(index)
      seats.delete(index)
      return seat ? seat.slot : null
    },
    // A spare controller takes over a lost seat (the first one, by slot): that slot, or null if none is lost.
    takeOver(index) {
      if (seats.has(index)) return null
      const [slot] = this.lostSlots()
      if (slot === undefined) return null
      const [old, seat] = seatOfSlot(slot)
      seats.delete(old)
      seat.lost = false
      seat.fresh = seat.settling = true   // (what it's holding now, like the A it pressed, doesn't count till let go)
      seats.set(index, seat)
      return slot
    },

    // Lost seats get up (in the lobby: nobody's playing yet).
    dropLost() {
      for (const [index, seat] of seats) if (seat.lost) seats.delete(index)
    },

    // The seated controllers (for the menus: only players get around them). One that just sat down only
    // counts once it's let go of everything (the A that joined doesn't also press a menu button).
    pads(pads) {
      const all = byIndex(pads)
      return [...seats].filter(([, s]) => !s.settling).map(([i]) => all.get(i)).filter(Boolean)
    },

    // Each frame: read every controller. menuOpen: a menu is up (what's held now won't count once it's gone).
    // Gives what happened: presses: [{ index, button ('confirm' | 'back'), seated }] just pressed;
    // lost / found: the slots whose controller just went away / came back.
    update(pads, menuOpen) {
      const all = byIndex(pads), now = new Map(), presses = [], lost = [], found = []
      for (const [index, p] of all) {
        const r = readPad(p)
        now.set(index, r)
        const was = before.get(index)
        for (const button of PRESSES) if (r.menu[button] && !(was && was.menu[button])) presses.push({ index, button, seated: seats.has(index) })
      }
      before = now
      for (const [index, seat] of seats) {
        const connected = all.has(index)
        if (connected === seat.lost) (connected ? found : lost).push(seat.slot)
        seat.lost = !connected
        seat.now = now.get(index) || readPad(null)
        const { actions, aim } = seat.now
        for (const action of seat.ignored) if (!actions[action]) seat.ignored.delete(action)
        for (const action in actions) {
          if (actions[action] && (menuOpen || seat.fresh)) seat.ignored.add(action)
          if (actions[action] && !seat.ignored.has(action)) seat.tapped.add(action)
        }
        if (aim) seat.aim = aim
        seat.fresh = false
        if (seat.settling && !seat.now.used) seat.settling = false
      }
      return { presses, lost, found }
    },

    // Every seated player's input for one physics step, by slot. Buttons pressed since the last step count
    // (so quick taps aren't missed), and are used up by this. torsoOf(slot): where that player's torso is
    // ({x, y}, or null while they're out: they keep aiming where they were). menuOpen: nobody moves.
    takeInputs(torsoOf, menuOpen = false) {
      const inputs = []
      for (const seat of seats.values()) {
        const { x: aimX, y: aimY } = aimPoint(seat, torsoOf(seat.slot))
        const input = { ...emptyInput(), aimX, aimY }
        if (!menuOpen) for (const action in seat.now.actions) input[action] = (seat.now.actions[action] && !seat.ignored.has(action)) || seat.tapped.has(action)
        seat.tapped.clear()
        inputs[seat.slot] = input
      }
      return inputs
    },

    // What the screen shows for each seated player: [{ slot, aim (arena meters), style ('xbox' / 'ps') }].
    views(torsoOf) {
      return [...seats.values()].map(seat => ({ slot: seat.slot, aim: aimPoint(seat, torsoOf(seat.slot)), style: seat.now.style || 'xbox' }))
    },
  }
}
