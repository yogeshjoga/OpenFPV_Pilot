import test from 'node:test'
import assert from 'node:assert/strict'
import { arrowCorners } from './flatArrow.js'

const at = (list, i) => list.slice(i * 3, i * 3 + 3)

test('the tip is exactly at the last point and the line stops where the head begins', () => {
  const c = arrowCorners([[0, 0, 0], [0, 100, 0]], 4, 16)
  assert.deepEqual(at(c.position, c.half.length - 1), [0, 100, 0])
  assert.deepEqual(at(c.position, 2), [0, 84, 0])
  assert.equal(c.index.length, 6 + 3)
})

test('a very short arrow keeps a head in proportion', () => {
  const c = arrowCorners([[0, 0, 0], [0, 5, 0]], 4, 16)
  assert.ok(Math.abs(at(c.position, 2)[1] - 2) < 1e-9)
  assert.ok(Math.max(...c.half) < 2)
})

test('on a curve the head follows the end of the line', () => {
  const points = Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI; return [30 * Math.cos(a), 0, 30 * Math.sin(a)] })
  const c = arrowCorners(points, 3, 12)
  const n = c.half.length - 3
  const [x, , z] = at(c.dir, n)
  assert.ok(z < 0 && Math.abs(x) < Math.abs(z)) // the half circle comes down at its end
  assert.ok([...c.position, ...c.dir, ...c.half].every(Number.isFinite))
  assert.ok(Math.max(...c.index) === c.half.length - 1)
})
