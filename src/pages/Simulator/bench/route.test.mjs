import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PART_BY_ID, padAt } from './catalog.js'
import { LESSONS } from './lessons.js'
import { withMotorTurns } from './placement.js'
import { boxOf, roundedPath, routeAll, tidy } from './route.js'

const benchOf = (lesson) => {
  const list = lesson.solutionIsComplete ? lesson.solution : [...lesson.prewired, ...lesson.solution]
  const turned = withMotorTurns(lesson.nodes.map((n) => ({ id: n.id, position: { x: n.x, y: n.y }, data: { type: n.type } })))
  return { nodes: turned.map((n) => ({ id: n.id, type: n.data.type, turn: n.data.turn, ...n.position })), wires: list.map((w, i) => ({ id: `w${i}`, ...w })) }
}
const segs = (p) => p.slice(1).map((q, i) => [p[i], q])
const level = ([a, b]) => Math.abs(a[1] - b[1]) < 0.5

for (const lesson of LESSONS) {
  const { nodes, wires } = benchOf(lesson)
  const routes = routeAll(nodes, wires)

  test(`${lesson.id}: every wire ends on its two pads`, () => {
    for (const w of wires) {
      const p = routes[w.id]
      for (const [key, at] of [[w.a, p[0]], [w.b, p[p.length - 1]]]) {
        const [id, padId] = key.split(':')
        const node = nodes.find((n) => n.id === id)
        const part = PART_BY_ID[node.type]
        const pad = part.pads.find((q) => q.id === padId)
        const c = padAt(part, pad, false, node.turn ?? 0)
        const [w2, h2] = pad.size ?? [16, 16]
        assert.ok(Math.abs(at[0] - node.x - c.x) <= w2 / 2 && Math.abs(at[1] - node.y - c.y) <= h2 / 2, `${w.a} to ${w.b} misses ${key}`)
      }
    }
  })

  test(`${lesson.id}: no wire runs across a part, or on top of another wire`, () => {
    for (const w of wires) {
      const ends = [w.a.split(':')[0], w.b.split(':')[0]]
      for (const s of segs(routes[w.id])) {
        for (const n of nodes) {
          if (ends.includes(n.id)) continue
          const b = boxOf(n)
          const clear = Math.max(s[0][0], s[1][0]) <= b.x || Math.min(s[0][0], s[1][0]) >= b.x + b.w || Math.max(s[0][1], s[1][1]) <= b.y || Math.min(s[0][1], s[1][1]) >= b.y + b.h
          assert.ok(clear, `${w.a} to ${w.b} runs across ${n.id}`)
        }
        for (const o of wires) {
          if (o.id === w.id) continue
          for (const t of segs(routes[o.id])) {
            if (level(s) !== level(t)) continue
            const [i, j] = level(s) ? [0, 1] : [1, 0]
            if (Math.abs(s[0][j] - t[0][j]) > 6) continue
            const shared = Math.min(Math.max(s[0][i], s[1][i]), Math.max(t[0][i], t[1][i])) - Math.max(Math.min(s[0][i], s[1][i]), Math.min(t[0][i], t[1][i]))
            assert.ok(shared <= 2, `${w.a} to ${w.b} lies on ${o.a} to ${o.b}`)
          }
        }
      }
    }
  })
}

test('the power, motor and stack lessons are all straight wires', () => {
  for (const id of ['power', 'motors', 'stack']) {
    const { nodes, wires } = benchOf(LESSONS.find((l) => l.id === id))
    for (const [k, p] of Object.entries(routeAll(nodes, wires))) assert.equal(p.length, 2, `${id} ${k} has a corner`)
  }
})

test('points in the middle of a straight stretch are dropped, and corners are rounded', () => {
  assert.deepEqual(tidy([[0, 0], [0, 10], [0, 20], [30, 20]]), [[0, 0], [0, 20], [30, 20]])
  assert.match(roundedPath([[0, 0], [0, 40], [40, 40]]), /^M 0 0 L 0 28 Q 0 40 12 40 L 40 40$/)
})
