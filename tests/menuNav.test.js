import { expect, it } from 'vitest'
import { nextRect } from '../src/app/menuNav.js'

const box = (x, y, w = 100, h = 40) => ({ x, y, w, h })

it('moves down a column of full-width buttons, and nowhere past the end', () => {
  const rects = [box(0, 0, 300), box(0, 60, 300), box(0, 120, 300)]
  expect(nextRect(rects[0], rects, 'down')).toBe(1)
  expect(nextRect(rects[1], rects, 'up')).toBe(0)
  expect(nextRect(rects[2], rects, 'down')).toBe(-1)
})

it('moves along a row, and from a row down to what is under it', () => {
  // a row of three tabs, then a full-width button, then a toggle on the right
  const tabs = [box(0, 0), box(100, 0), box(200, 0)], wide = box(0, 60, 300), toggle = box(220, 120, 80)
  const rects = [...tabs, wide, toggle]
  expect(nextRect(tabs[0], rects, 'right')).toBe(1)
  expect(nextRect(tabs[2], rects, 'right')).toBe(-1)
  expect(nextRect(tabs[2], rects, 'down')).toBe(3)
  expect(nextRect(wide, rects, 'down')).toBe(4)
})

it('goes to the next row down, to the one closest across (not past it to a lined-up one)', () => {
  // the Controls tab: a tab on the left, then keybind buttons on the right, then a full-width button
  const tab = box(0, 0), binds = [box(220, 60, 80), box(220, 110, 80)], reset = box(0, 170, 300)
  const rects = [tab, ...binds, reset]
  expect(nextRect(tab, rects, 'down')).toBe(1)
  expect(nextRect(binds[0], rects, 'down')).toBe(2)
  expect(nextRect(binds[1], rects, 'down')).toBe(3)
  expect(nextRect(reset, rects, 'up')).toBe(2)
})

it('picks the same column in a grid', () => {
  const grid = [box(0, 0), box(110, 0), box(0, 50), box(110, 50)]
  expect(nextRect(grid[1], grid, 'down')).toBe(3)
  expect(nextRect(grid[2], grid, 'up')).toBe(0)
})
