import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { FLIGHT, STEPS, TIMES, TOTAL, apartFor, planFor, stepAt } from './steps.js'

const names = (file) => {
  const b = fs.readFileSync(new URL(`../../../public/models/${file}`, import.meta.url))
  const doc = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString())
  return doc.nodes.map((n) => n.extras?.name).filter(Boolean)
}

test('every realistic part has a place in the plan', () => {
  const parts = names('fpv-parts.glb').filter((n) => !/^(Lite|FC extras)/.test(n))
  assert.ok(parts.length > 20)
  for (const n of parts) assert.ok(planFor(n), `${n} never arrives`)
})

test('the frame, both boards, the motors, propellers and nuts arrive', () => {
  const frame = names('nazgul5-quad.glb').filter((n) => /^(Frame.*(plate - |Standoff)|Stack.*(bolt|Grommet))/.test(n))
  assert.ok(frame.length > 10)
  const own = ['Stack / ER60 4-in-1 ESC', 'Stack / ER-H7 Flight controller', ...[1, 2, 3, 4].flatMap((i) => [`Motor 2207:${i} / motor`, `Prop 5.1in:${i} / prop`, `Nut:${i}`])]
  for (const n of [...frame, ...own]) assert.ok(planFor(n), `${n} never arrives`)
})

test('each part is home before its step ends', () => {
  for (const [i, s] of STEPS.entries()) for (const [pattern, , after] of s.parts) assert.ok(after + 1.15 <= s.seconds, `${s.id} ${pattern}`)
  assert.equal(TIMES.at(-1).to, TOTAL)
  assert.equal(stepAt(0), 0)
  assert.equal(stepAt(TOTAL + 5), FLIGHT)
})

test('taken apart, a motor moves up and outwards', () => {
  const [x, y, z] = apartFor('Motor 2207:1 / motor', [85, 85, 5])
  assert.ok(x > 0 && y > 0 && z > 0)
})
