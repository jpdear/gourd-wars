import { expect, it } from 'vitest'
import { padBinds, padButtonName, readPads, resetPadBinds, setPadBind } from '../src/app/gamepad.js'

// a connected standard-layout pad: buttons pressed (by number), axes [lx, ly, rx, ry]
const pad = (pressed = [], axes = [0, 0, 0, 0]) => ({
  connected: true, axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) })),
})

it('reads buttons and the left stick as the same actions as your keys', () => {
  const { actions } = readPads([pad([0, 7, 2], [-0.8, 0, 0, 0])])   // A, RT, X, stick left
  expect(actions).toMatchObject({ jump: true, throw: true, harvest: true, left: true, right: false, crouch: false })
  expect(readPads([pad([], [0, 0.9, 0, 0])]).actions.crouch).toBe(true)   // stick down
  expect(readPads([pad([13, 15])]).actions).toMatchObject({ crouch: true, right: true })   // D-pad
})

it('aims the way the right stick points (up is +), not when it is near the middle', () => {
  const { aim } = readPads([pad([], [0, 0, 0.6, -0.8])])
  expect(aim.x).toBeCloseTo(0.6)
  expect(aim.y).toBeCloseTo(0.8)
  expect(readPads([pad([], [0, 0, 0.2, 0.1])]).aim).toBe(null)
})

it('only counts as used when something is pressed or pushed', () => {
  expect(readPads([pad([], [0.05, -0.05, 0.1, 0])]).used).toBe(false)   // (stick drift)
  expect(readPads([pad([9])])).toMatchObject({ used: true, start: true })
  expect(readPads([null, pad([1])]).actions.ragdoll).toBe(true)   // (any pad slot works)
  expect(readPads([]).used).toBe(false)
})

it('reads the menu buttons: D-pad or the stick pushed mostly one way, A, B, LB / RB', () => {
  expect(readPads([pad([12, 0, 1, 4, 5])]).menu).toMatchObject({ up: true, confirm: true, back: true, prevTab: true, nextTab: true })
  expect(readPads([pad([], [0.2, 0.8, 0, 0])]).menu).toMatchObject({ down: true, left: false, right: false })
  expect(readPads([pad([], [0.6, 0.6, 0, 0])]).menu).toMatchObject({ down: false, right: false })   // (a diagonal: neither)
})

it('uses your controller binds: a button taken from another action leaves that one with none', () => {
  resetPadBinds()
  setPadBind('jump', 2)   // (X: Harvest's)
  expect(padBinds.jump).toBe(2)
  expect(padBinds.harvest).toBe(null)
  expect(readPads([pad([2])]).actions).toMatchObject({ jump: true, harvest: false })
  expect(readPads([pad([0])]).actions.jump).toBe(false)   // (A: not jump any more)
  expect(readPads([pad([], [-0.8, 0, 0, 0])]).actions.left).toBe(true)   // (the stick always moves)
  resetPadBinds()
  expect(padBinds).toMatchObject({ jump: 0, harvest: 2, throw: 7 })
})

it('names buttons the way the controller labels them', () => {
  expect(padButtonName(7)).toBe('RT')
  expect(padButtonName(2, 'ps')).toBe('□')
  expect(padButtonName(13)).toBe('D-pad ↓')
  expect(padButtonName(13, 'xbox', true)).toBe('↓')
  expect(padButtonName(null)).toBe('—')
  expect(readPads([{ ...pad([0]), id: 'DualSense Wireless Controller (Vendor: 054c)' }])).toMatchObject({ style: 'ps', pressed: [0] })
})
