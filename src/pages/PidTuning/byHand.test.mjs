import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HAND, handLoops, makePid, zieglerNichols } from './byHand.js'
import { CODE, CODE_NOTES, EXAM, MATHS_CHECK, DEEP_CHECK, ROAD } from './data/mastery.js'

test('by hand: the sums add up, and the slow drone reaches the target', () => {
  const rows = handLoops(80)
  for (const r of rows) {
    assert.ok(Math.abs(r.push - (r.p + r.i + r.d)) < 1e-9)
    assert.ok(Math.abs(r.sum - (r.before + r.error * HAND.dt)) < 1e-9)
  }
  assert.equal(rows[0].error, 10)
  assert.equal(rows[0].d, 0)
  assert.ok(Math.max(...rows.map((r) => r.angle)) < 12)
  assert.ok(Math.abs(rows.at(-1).angle - 10) < 0.2)
})

test('the program on the page: reaches the target against a steady push, and does not wind up at its limit', () => {
  const pid = makePid({ kp: 2, ki: 0.5, kd: 0.8, limit: 5 })
  let x = 0, v = 0, top = 0
  for (let k = 0; k < 40000; k++) {
    v += (5 * pid(10, x, 0.002) - 6) * 0.002 // the 6 is wind that never stops
    x += v * 0.002
    top = Math.max(top, x)
  }
  assert.ok(Math.abs(x - 10) < 0.05, `ended at ${x}`)
  assert.ok(top < 14, `went up to ${top}`)
})

test('a jump of the target does not kick D', () => {
  const pid = makePid({ kp: 0, ki: 0, kd: 5, limit: 100 })
  pid(0, 3, 0.01)
  assert.equal(Math.abs(pid(50, 3, 0.01)), 0)
})

test('Ziegler and Nichols: 0.6 of the gain, half and an eighth of the swing', () => {
  const z = zieglerNichols(10, 2)
  assert.deepEqual([z.kp, z.ki, z.kd], [6, 6, 1.5])
})

test('every note points at lines that exist in both listings, and every question has its answer', () => {
  for (const c of Object.values(CODE)) for (const n of CODE_NOTES) {
    const [a, b] = c.marks[n.id]
    assert.ok(a <= b && b < c.lines.length && c.lines[a].trim() && c.lines[b].trim(), `${c.label} ${n.id}`)
  }
  for (const q of [...EXAM, ...MATHS_CHECK, ...DEEP_CHECK]) assert.ok(q.options[q.right] && q.why && q.hint, q.ask)
  assert.deepEqual(ROAD.map((r) => r.level), [1, 2, 3, 4, 5, 6])
})
