import test from 'node:test'
import assert from 'node:assert/strict'
import { FIELD, HOVER, HOVERING, MAX_LEAN, START, fly } from './flight.js'

const run = (state, sticks, seconds, watch) => {
  let s = state
  for (let t = 0; t < seconds; t += 1 / 60) { s = fly(s, { throttle: HOVER, ...sticks }, 1 / 60); watch?.(s) }
  return s
}
const same = (motors) => Math.max(...motors) - Math.min(...motors) < 0.01

test('half throttle holds the height with four equal motors', () => {
  const s = run(HOVERING, {}, 5)
  assert.ok(Math.abs(s.h - 1.5) < 0.01)
  assert.ok(same(s.motors))
})

test('more throttle climbs, less sinks to the ground and stays there', () => {
  assert.ok(run(HOVERING, { throttle: 0.6 }, 1).h > 1.7)
  assert.equal(run(HOVERING, { throttle: 0.2 }, 4).h, 0)
  assert.equal(run(START, { throttle: 0.3 }, 2).h, 0)
  assert.ok(run(START, { throttle: 0.7 }, 1).h > 0.3)
})

test('pitch forward: the rear pair speeds up first, the drone leans to the limit and moves ahead', () => {
  const first = fly(HOVERING, { throttle: HOVER, pitch: 1 }, 1 / 60)
  assert.ok(first.motors[2] > first.motors[0] && first.motors[3] > first.motors[1])
  const s = run(HOVERING, { pitch: 1 }, 1)
  assert.ok(Math.abs(s.pitch - MAX_LEAN) < 0.03)
  assert.ok(s.x > 0.5 && Math.abs(s.z) < 0.01)
  assert.ok(same(s.motors), 'a steady lean needs four equal motors')
  assert.ok(s.h < 1.5, 'part of the push now points sideways, so it sinks a little')
})

test('roll right: the left pair speeds up and the drone moves to its right', () => {
  const first = fly(HOVERING, { throttle: HOVER, roll: 1 }, 1 / 60)
  assert.ok(first.motors[1] > first.motors[0] && first.motors[3] > first.motors[2])
  assert.ok(run(HOVERING, { roll: 1 }, 1).z > 0.5)
})

test('yaw right: front right and rear left speed up, and it turns where it is', () => {
  const first = fly(HOVERING, { throttle: HOVER, yaw: 1 }, 1 / 60)
  assert.ok(first.motors[0] > first.motors[1] && first.motors[3] > first.motors[2])
  const s = run(HOVERING, { yaw: 1 }, 1)
  assert.ok(s.heading > 1.5 && Math.abs(s.x) < 0.01 && Math.abs(s.z) < 0.01)
})

test('after turning right a quarter, forward is to the right of the start', () => {
  const s = run({ ...HOVERING, heading: Math.PI / 2 }, { pitch: 1 }, 1)
  assert.ok(s.z > 0.5 && Math.abs(s.x) < 0.02)
})

test('letting go levels the drone, and the net holds it in the field', () => {
  const s = run(run(HOVERING, { pitch: 1 }, 1), {}, 1.5)
  assert.ok(Math.abs(s.pitch) < 0.01)
  run(HOVERING, { pitch: 1, roll: -1, throttle: 0.55 }, 12, (n) => assert.ok(Math.abs(n.x) <= FIELD && Math.abs(n.z) <= FIELD && Number.isFinite(n.h)))
})
