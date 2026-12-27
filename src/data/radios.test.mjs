import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { KINDS, LIMIT, POWERS, RADIOS, RATES, USES, advice, dBm, flight, heard, heardLoss, quality, radio, reachTimes, signalAt } from '../pages/RadioControllers/radios.js'

const near = (a, b, d = 0.01) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`)
const mode = (id) => RATES.find((r) => r.id === id)

test('every use points at radios that exist, and cars get a wheel while flying things get sticks', () => {
  for (const u of USES) {
    assert.ok(radio(u.first) && radio(u.other) && u.first !== u.other, u.id)
    if (u.id !== 'old') assert.equal(radio(u.first).size === 'pistol', u.id === 'car', u.id)
  }
  for (const r of RADIOS) assert.ok(KINDS.some((k) => k.id === r.size), r.id)
})

test('the pictures of the kinds exist', () => {
  for (const k of KINDS) assert.ok(existsSync(new URL(`../../public/academy/${k.art}.webp`, import.meta.url)), k.art)
})

test('power in dBm: 100 mW is 20, and ten times more adds 10', () => {
  near(dBm(100), 20)
  near(dBm(1000), 30)
})

test('range: four times the power only doubles it, and a slower rate reaches farther', () => {
  near(reachTimes(100, mode('2400-250')), 1)
  near(reachTimes(400, mode('2400-250')), 2)
  near(reachTimes(100, mode('2400-500')), 0.71)
  for (const band of [900, 2400]) {
    const far = RATES.filter((r) => r.band === band).map((r) => reachTimes(100, r))
    assert.deepEqual(far, [...far].sort((a, b) => b - a))
  }
  assert.equal(POWERS.includes(100), true)
})

test('signal over open air: about -80 dBm at 1 km with 100 mW, and 6 dB less at twice the distance', () => {
  near(signalAt(1000, 100), -80, 0.2)
  near(signalAt(1000, 100) - signalAt(2000, 100), 6.02)
})

test('link quality stays at 100 and then falls off a cliff near the limit', () => {
  assert.equal(quality(LIMIT + 12, LIMIT), 100)
  assert.ok(quality(LIMIT, LIMIT) < 10)
})

test('an antenna is loudest from its side and silent at its tip', () => {
  assert.equal(heard(0), 0)
  near(heard(90), 1)
  near(heard(180), 0)
  assert.ok(heardLoss(20) > 10 && heardLoss(90) < 0.01)
})

test('the pretend flight can be good, get a warning and get dangerous', () => {
  const say = (x) => advice(flight(x)).level
  assert.equal(say({ metres: 200, minutes: 0, trees: false }), 'good')
  assert.equal(say({ metres: 200, minutes: 5, trees: false }), 'bad')
  assert.equal(say({ metres: 2500, minutes: 1, trees: false }), 'warn')
  assert.equal(say({ metres: 2500, minutes: 1, trees: true }), 'bad')
})
