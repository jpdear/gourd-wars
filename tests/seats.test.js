import { expect, it } from 'vitest'
import { createSeats } from '../src/app/seats.js'

// a connected standard-layout pad at gamepad index `index`: buttons pressed (by number), axes [lx, ly, rx, ry]
const pad = (index, pressed = [], axes = [0, 0, 0, 0]) => ({
  index, connected: true, axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) })),
})
const A = 0, B = 1, RT = 7
const torso = slot => ({ x: 5 + slot, y: 3 })

it('gives each controller its own color, in join order, up to 4', () => {
  const seats = createSeats()
  expect(seats.join(2)).toBe(0)   // (Blue: whatever its gamepad index)
  expect(seats.join(0)).toBe(1)
  expect(seats.join(2)).toBe(null)   // (already seated)
  expect(seats.join(5)).toBe(2)
  expect(seats.join(7)).toBe(3)
  expect(seats.join(8)).toBe(null)   // (full)
  expect(seats.leave(0)).toBe(1)
  expect(seats.join(9)).toBe(1)   // (the first free color)
  expect(seats.slots()).toEqual([0, 1, 2, 3])
})

it('drives each player from their own controller only', () => {
  const seats = createSeats()
  seats.join(0)
  seats.join(1)
  seats.update([pad(0, [A], [-0.9, 0, 0, 0]), pad(1, [RT])], false)
  const inputs = seats.takeInputs(torso)
  expect(inputs[0]).toMatchObject({ jump: true, left: true, throw: false })
  expect(inputs[1]).toMatchObject({ jump: false, left: false, throw: true })
})

it('aims out from each player the way their right stick points, and keeps it when let go', () => {
  const seats = createSeats()
  seats.join(0)
  seats.join(1)
  seats.update([pad(0, [], [0, 0, 0, -1]), pad(1)], false)   // (pad 0: stick up; pad 1: never pushed)
  let inputs = seats.takeInputs(torso)
  expect(inputs[0]).toMatchObject({ aimX: 5, aimY: 33 })
  expect(inputs[1].aimX).toBeGreaterThan(6)   // (straight ahead, toward the middle)
  expect(inputs[1].aimY).toBe(3)
  seats.update([pad(0), pad(1)], false)
  inputs = seats.takeInputs(torso)
  expect(inputs[0]).toMatchObject({ aimX: 5, aimY: 33 })
})

it("counts a quick tap once, and ignores what's held from a menu until let go", () => {
  const seats = createSeats()
  seats.join(0)
  seats.update([pad(0, [A])], false)
  seats.update([pad(0)], false)   // (let go before the physics step)
  expect(seats.takeInputs(torso)[0].jump).toBe(true)
  expect(seats.takeInputs(torso)[0].jump).toBe(false)
  seats.update([pad(0, [A])], true)   // (A presses Resume)
  seats.update([pad(0, [A])], false)
  expect(seats.takeInputs(torso)[0].jump).toBe(false)
  seats.update([pad(0)], false)
  seats.update([pad(0, [A])], false)
  expect(seats.takeInputs(torso)[0].jump).toBe(true)
  seats.update([pad(0, [A])], false)
  expect(seats.takeInputs(torso, true)[0].jump).toBe(false)   // (no moving while a menu is up)
})

it("only lets a controller get around the menus once it's let go of the A that joined", () => {
  const seats = createSeats()
  seats.join(0)
  seats.update([pad(0, [A])], true)
  expect(seats.pads([pad(0, [A])])).toEqual([])
  seats.update([pad(0)], true)
  expect(seats.pads([pad(0)]).map(p => p.index)).toEqual([0])
})

it('reports fresh presses, seated or not', () => {
  const seats = createSeats()
  seats.join(0)
  expect(seats.update([pad(0, [B]), pad(1, [A])], false).presses).toEqual([
    { index: 0, button: 'back', seated: true }, { index: 1, button: 'confirm', seated: false },
  ])
  expect(seats.update([pad(0, [B]), pad(1, [A])], false).presses).toEqual([])   // (still held)
})

it('loses a seat when its controller goes away, until it comes back or a spare takes over', () => {
  const seats = createSeats()
  seats.join(0)
  seats.join(1)
  seats.update([pad(0), pad(1)], false)
  expect(seats.update([pad(0), null], false).lost).toEqual([1])
  expect(seats.lostSlots()).toEqual([1])
  expect(seats.takeInputs(torso)[1]).toMatchObject({ left: false, right: false, jump: false })   // (stands still)
  expect(seats.update([pad(0), pad(1)], false).found).toEqual([1])
  seats.update([pad(0), null], false)
  expect(seats.takeOver(0)).toBe(null)   // (already seated)
  expect(seats.takeOver(4)).toBe(1)      // (a spare: now Red)
  expect(seats.lostSlots()).toEqual([])
  seats.update([pad(0), null, null, null, pad(4, [A])], false)
  expect(seats.takeInputs(torso)[1].jump).toBe(false)   // (the A that took over doesn't jump)
  seats.update([pad(0), null, null, null, pad(4, [], [0.9, 0, 0, 0])], false)
  expect(seats.takeInputs(torso)[1].right).toBe(true)
  expect(seats.pads([pad(0), null, null, null, pad(4)]).map(p => p.index)).toEqual([0])   // (still settling: holding the stick)
  seats.update([pad(0), null, null, null, pad(4)], false)
  expect(seats.pads([pad(0), null, pad(2), null, pad(4)]).map(p => p.index)).toEqual([0, 4])
  seats.update([null, null, null, null, pad(4)], false)
  seats.dropLost()
  expect(seats.slots()).toEqual([1])
})
