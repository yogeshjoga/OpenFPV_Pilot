import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LESSONS, LESSON_BY_ID } from './lessons.js'
import { nextJoint, sameCopper, sayPad } from './guide.js'
import { runChecks } from './checks.js'

test('following the guide one joint at a time finishes every lesson', () => {
  for (const lesson of LESSONS) {
    let wires = lesson.prewired.map((w, i) => ({ id: `p${i}`, ...w }))
    for (let i = 0; i < 80; i++) {
      const joint = nextJoint(lesson, lesson.nodes, wires)
      if (!joint) break
      if (joint.wrong) wires = wires.filter((w) => w.id !== joint.wrong)
      else wires = [...wires, { id: `g${i}`, a: joint.a, b: joint.b }]
    }
    const result = runChecks(lesson.nodes, wires)
    for (const t of lesson.tasks) assert.ok(result.goals[t.goal], `${lesson.id}: ${t.goal}`)
  }
})

test('any order of the three motor wires is accepted', () => {
  const lesson = LESSON_BY_ID.motors
  const wires = [...lesson.prewired, { a: 'm1:w1', b: 'esc:m1c' }].map((w, i) => ({ id: `${i}`, ...w }))
  const joint = nextJoint(lesson, lesson.nodes, wires)
  assert.equal(joint.a, 'm1:w2')
  assert.equal(joint.step, 2)
})

test('a wire on the wrong pad has to come off first, and any pad of the same copper is right', () => {
  const lesson = LESSON_BY_ID.power
  assert.equal(nextJoint(lesson, lesson.nodes, [{ id: 'x', a: 'bat:pos', b: 'esc:batn' }]).wrong, 'x')
  assert.ok(sameCopper('esc', 'batp', 'sig_bat'))
  assert.equal(nextJoint(lesson, lesson.nodes, [{ id: 'x', a: 'bat:pos', b: 'esc:sig_bat' }]).a, 'bat:neg')
})

test('pads are named in plain words', () => {
  assert.equal(sayPad('battery', 'pos').name, 'Battery + (red lead)')
  assert.equal(sayPad('motor', 'w1', 'Motor M1').name, 'Wire 1')
  assert.equal(sayPad('receiver', 'rt').name, 'TX wire')
  assert.equal(sayPad('esc', 'batp').name, 'BAT+')
})

test('every lesson says what the wiring does and how it is done for real', () => {
  for (const l of LESSONS) {
    assert.ok(l.why?.length > 60 && l.real?.length > 30, l.id)
    for (const id of l.focus ?? []) assert.ok(l.nodes.some((n) => n.id === id), `${l.id} focus ${id}`)
  }
})
