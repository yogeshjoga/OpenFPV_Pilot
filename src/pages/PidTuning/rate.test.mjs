import { test } from 'node:test'
import assert from 'node:assert/strict'
import { delayMs, simulateRate, spectrum } from './rate.js'
import { diagnose, offTarget } from './diagnose.js'
import { DEFAULT_SLIDERS, simulate } from './sim.js'

test('feedforward: the drone follows sooner, without more P', () => {
  const [a, b, c] = [0, 100, 200].map((f) => simulateRate({ gains: { p: 60, i: 60, f } }).metrics.lateMs)
  assert.ok(a > b && b > c && c < a * 0.7, `${a} ${b} ${c}`)
})

test('I-term relax: a much smaller bounce after a flip', () => {
  const on = simulateRate({ move: 'flip', seconds: 1.3 }).metrics
  const off = simulateRate({ move: 'flip', seconds: 1.3, relax: false }).metrics
  assert.ok(off.bounce > on.bounce * 2.5, `${off.bounce} against ${on.bounce}`)
})

test('the RPM filter keeps vibration away from the motors, and D makes it worse', () => {
  const run = (o) => simulateRate({ move: 'still', vibration: 12, ...o }).shake
  assert.ok(run({ rpmFilter: false }) > run({ rpmFilter: true }) * 5)
  assert.ok(run({ rpmFilter: false, gains: { d: 80 } }) > run({ rpmFilter: false }) * 1.8)
})

test('a slow filter costs time, and the lost time costs a clean stop', () => {
  assert.ok(Math.abs(delayMs(100) - 1.59) < 0.01)
  const past = (gyroHz) => simulateRate({ gains: { p: 200, d: 60 }, gyroHz, rpmFilter: false }).metrics.overshootPct
  assert.ok(past(30) > past(300) * 1.5, `${past(30)} against ${past(300)}`)
})

test('P and D: too little P is late, much P with little D passes the target', () => {
  const m = (gains) => simulateRate({ gains }).metrics
  assert.ok(m({ p: 20 }).lateMs > m({ p: 60 }).lateMs * 1.5)
  assert.ok(m({ p: 260, d: 0 }).overshootPct > m({ p: 260, d: 110 }).overshootPct * 3)
})

test('the vibration climbs with the throttle and the RPM filter follows it', () => {
  const low = spectrum({ throttle: 0.2 }), high = spectrum({ throttle: 0.9 })
  assert.ok(high.motor > low.motor)
  const s = spectrum({ throttle: 0.5, gyroHz: 0 })
  const at = s.hzs.findIndex((hz) => hz >= s.motor)
  assert.ok(s.clean[at] < s.raw[at] * 0.15)
})

test('the advice on the bench is right: doing what it says helps', () => {
  const run = (s) => simulate({ sliders: { ...DEFAULT_SLIDERS, ...s } }).metrics
  const past = run({ p: 18 })
  assert.ok(past.steadyErrorPct < -5)
  assert.match(diagnose('step', past).title, /went past/) // the bench used to say "It stops short" here
  assert.ok(run({ p: 45 }).settled && run({ p: 18, i: 30 }).settled)
  const short = run({ p: 5, i: 0 })
  assert.match(diagnose('step', short).title, /stops short/)
  assert.ok(run({ p: 30, i: 0 }).steadyErrorPct < short.steadyErrorPct)
  assert.equal(diagnose('step', run({})).tone, 'good')
  assert.equal(offTarget(-5.7), '6% past')
  assert.equal(offTarget(8), '8% short')
  assert.equal(offTarget(0.2), 'on target')
})
