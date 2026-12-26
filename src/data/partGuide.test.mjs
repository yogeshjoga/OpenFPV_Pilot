import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { AIRCRAFT, CHEMISTRY, ESC_MARGIN, ESC_SIZES, JOBS, LIFT_MOTOR, LIFT_TESTS, PART_NAMES, PROP_CLASSES, SIZES, SOURCES, VTOL_LOOP, atThrust, cellVolts, escAmps, kvVerdict, pack, pickEsc, pitchSpeed, rpmOf, statorName, suits, vtolAt, vtolPlan, wheelbase } from './partGuide.js'
import { CATALOG_PICTURES } from './catalogPictures.js'

const root = new URL('../../', import.meta.url)
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not near ${b}`)

test('every aircraft has the whole shopping list, with a reason for each part', () => {
  for (const a of AIRCRAFT) {
    assert.deepEqual(Object.keys(a.parts), PART_NAMES, a.id)
    for (const [what, why] of Object.values(a.parts)) assert.ok(what.length > 5 && why.length > 15, a.id)
    assert.ok(CATALOG_PICTURES[`fly_${a.id}`], a.id)
  }
  for (const row of SIZES) assert.equal(row.length, 6)
})

test('every picture exists, and its names point into the picture', () => {
  for (const [name, p] of Object.entries(CATALOG_PICTURES)) {
    assert.ok(existsSync(new URL(`public/images/catalog/${name}.webp`, root)), name)
    for (const row of ['top', 'bottom']) assert.ok(p.labels.filter((l) => l.row === row).length <= 3, `${name}: more than three names in a row`)
    for (const l of p.labels) assert.ok(l.to.every((v) => v >= 0 && v <= 100), `${name}: ${l.text}`)
  }
})

test('the motors on the list turn at the right speed for their propeller', () => {
  const prop = (id) => PROP_CLASSES.find((p) => p.id === id)
  for (const [id, kv, cells] of [['p31', 27000, 1], ['p3', 3600, 4], ['p5', 1900, 6], ['p5', 2500, 4], ['p7', 1100, 6], ['p10', 900, 6], ['p17', 340, 6]]) assert.equal(kvVerdict(prop(id), kv, cells), 'good', `${id} ${kv}`)
  assert.equal(kvVerdict(prop('p5'), 2700, 6), 'fast') // a 4S motor on 6S
  assert.equal(kvVerdict(prop('p5'), 1800, 4), 'slow') // a 6S motor on 4S
  assert.equal(Math.round(rpmOf(2700, 4)), 45360)
  // the calculator and the table of sizes on the same page say the same
  const range = (row) => row[3].replaceAll(',', '').match(/\d+/g).map(Number)
  const sizes = (name, cells) => SIZES.find((r) => r[0].startsWith(name) && r[1] === cells)
  for (const [id, name, cells] of [['p31', '65 mm', 1], ['p3', '3-inch freestyle', 4], ['p5', '5-inch', 4], ['p5', '5-inch', 6], ['p7', '7-inch', 6]]) assert.deepEqual(prop(id).kv[cells], range(sizes(name, `${cells}S`)), name)
  assert.equal(statorName(8, 2), '0802')
})

test('ESC, propeller and frame sums', () => {
  assert.equal(pickEsc(35), 45)
  assert.equal(pickEsc(70), null)
  for (const a of ESC_SIZES) { assert.equal(escAmps(a, a / ESC_MARGIN), 'good'); assert.equal(escAmps(a, a + 1), 'bad') }
  near(pitchSpeed(4.3, 25000), 163.8, 0.2)
  near(wheelbase(5), 215, 10)
  near(wheelbase(7), 300, 15)
})

test('a battery: volts fall, a freestyle pack is LiPo and a long flight is Li-ion', () => {
  for (const [id, k] of Object.entries(CHEMISTRY)) {
    assert.equal(cellVolts(id, 0), k.full)
    for (let i = 1; i <= 20; i += 1) assert.ok(cellVolts(id, i / 20) < cellVolts(id, (i - 1) / 20))
  }
  const job = (id) => JOBS.find((j) => j.id === id)
  const punch = pack({ chemistry: 'lipo', cells: 6, mah: 1300, c: 100 })
  near(punch.wh, 28.9, 0.1)
  near(punch.grams, 200, 20)
  assert.ok(suits(job('five'), punch).ok)
  assert.ok(!suits(job('seven'), punch).ok)
  const far = pack({ chemistry: 'liion', cells: 6, mah: 4500, c: 10 })
  assert.ok(suits(job('seven'), far).ok)
  assert.ok(!suits(job('five'), far).ok)
  assert.ok(suits(job('vtol'), pack({ chemistry: 'lipo', cells: 6, mah: 16000, c: 15 })).ok)
})

test('the lift motor is read from its test, and the VTOL plan follows from it', () => {
  for (const prop of [17, 18]) for (const [throttle, grams, amps, watts] of LIFT_TESTS[prop]) {
    const r = atThrust(prop, grams)
    near(r.throttle, throttle, 1e-6); near(r.amps, amps, 1e-6); near(r.watts, watts, 1e-6)
    assert.ok(amps <= LIFT_MOTOR.amps)
  }
  assert.equal(atThrust(17, 5000), null)
  const one = vtolPlan({ empty: 6, cargo: 1, prop: 17 })
  assert.equal(one.verdict, 'good')
  near(one.ratio, 2.03, 0.01)
  assert.equal(vtolPlan({ empty: 6.5, cargo: 2, prop: 17 }).verdict, 'bad')
  assert.equal(vtolPlan({ empty: 6.4, cargo: 2, prop: 18 }).verdict, 'good')
  assert.ok(one.cruise < one.hover / 2, 'a wing needs less than half of the power')
  assert.ok(one.cruiseMin > one.onlyHoverMin)
})

test('the VTOL film: motors or wing carry the weight, and it starts and ends on the ground', () => {
  for (const t of [0, VTOL_LOOP - 0.01]) { const s = vtolAt(t); near(s.height, 0, 0.01); near(s.speed, 0, 0.01); near(s.lift, 0, 0.01) }
  for (let t = 1.3; t < 25; t += 0.1) { const s = vtolAt(t); near(s.lift + s.wing, 1, 1e-6) }
  const cruise = vtolAt(13)
  assert.equal(cruise.phase, 'cruise')
  near(cruise.wing, 1, 1e-6)
  assert.equal(cruise.push, 1)
})

test('the sources are web addresses', () => { for (const [name, url] of SOURCES) { assert.ok(name); assert.match(url, /^https:\/\//) } })
