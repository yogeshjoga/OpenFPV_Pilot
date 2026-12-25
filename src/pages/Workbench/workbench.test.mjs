import test from 'node:test'
import assert from 'node:assert/strict'
import { CELLS as VOLTS, THINGS, read } from './meter.js'
import { COLD, heat, judge, PADS } from './solder.js'
import { pack } from './pack.js'

test('the meter reads the whole pack, and a minus sign when the probes are swapped', () => {
  assert.equal(read({ dial: 'dcv', thing: 'battery', black: 'minus', red: 'plus' }).text, VOLTS.reduce((a, b) => a + b, 0).toFixed(2))
  assert.match(read({ dial: 'dcv', thing: 'battery', black: 'plus', red: 'minus' }).text, /^-/)
})
test('neighbouring balance pins show one cell each, and the weak one can be found', () => {
  VOLTS.forEach((v, i) => assert.equal(read({ dial: 'dcv', thing: 'battery', black: `b${i}`, red: `b${i + 1}` }).text, v.toFixed(2)))
  assert.equal(VOLTS.indexOf(Math.min(...VOLTS)), 3)
})
test('only voltage may be measured on a battery', () => {
  for (const dial of ['amp', 'ohm', 'beep']) assert.ok(read({ dial, thing: 'battery', black: 'minus', red: 'plus' }).danger, dial)
  assert.ok(!read({ dial: 'dcv', thing: 'battery', black: 'minus', red: 'plus' }).danger)
})
test('continuity finds a short on a board and a broken wire', () => {
  assert.ok(!read({ dial: 'beep', thing: 'board', black: 'gnd', red: 'bat' }).beep)
  assert.ok(read({ dial: 'beep', thing: 'board', black: 'gnd', red: 'bat', fault: true }).beep)
  assert.ok(read({ dial: 'beep', thing: 'wires', black: 'a1', red: 'a2' }).beep)
  assert.equal(read({ dial: 'beep', thing: 'wires', black: 'c1', red: 'c2' }).text, 'OL')
})
test('every pair of points gives an answer on every dial', () => {
  for (const [thing, t] of Object.entries(THINGS)) for (const black of Object.keys(t.points)) for (const red of Object.keys(t.points)) for (const dial of ['off', 'dcv', 'beep', 'ohm', 'amp']) {
    const r = read({ dial, thing, black, red })
    assert.ok(typeof r.text === 'string' && r.note, `${thing} ${dial} ${black} ${red}`)
    assert.ok(!/NaN|undefined/.test(r.text))
  }
})

const make = (kind, tip, script) => {
  let s = COLD
  for (const [seconds, iron, feed] of script) for (let t = 0; t < seconds; t += 0.02) s = heat(s, { iron, feed, tip, kind }, 0.02)
  return judge(s, kind)
}
test('pad first, then solder, then away: a good joint, on a small pad and on an XT60', () => {
  assert.equal(make('small', 350, [[1.2, true, false], [1.6, true, true], [0.4, true, false]]), 'good')
  assert.equal(make('big', 400, [[4.5, true, false], [1.7, true, true], [0.5, true, false]]), 'good')
})
test('the usual mistakes', () => {
  assert.equal(make('small', 350, [[0.35, true, true]]), 'cold')
  assert.equal(make('big', 400, [[1, true, true]]), 'cold')
  assert.equal(make('small', 350, [[1.2, true, false], [1.6, true, true], [6, true, false]]), 'burnt')
  assert.equal(make('small', 350, [[1.2, true, false], [0.5, true, true]]), 'little')
  assert.equal(make('small', 350, [[1.2, true, false], [3, true, true]]), 'much')
  assert.equal(judge(COLD, 'small'), null)
})
test('a cool iron takes much longer on the XT60 than on a small pad', () => {
  const time = (kind, tip) => { let s = COLD; let t = 0; while (!s.hot && t < 60) { s = heat(s, { iron: true, tip, kind }, 0.02); t += 0.02 } return t }
  assert.ok(time('big', 330) > 3 * time('small', 330))
  assert.ok(PADS.big.best[0] > PADS.small.best[1])
})
test('a 6S pack', () => {
  const p = pack('energy', 6, 1)
  assert.deepEqual([p.nominal, p.full, p.empty].map((v) => v.toFixed(1)), ['21.6', '25.2', '18.0'])
  assert.equal(p.wires, 7)
  assert.equal(pack('power', 6, 2).amps, 60)
  assert.equal(pack('energy', 6, 2).mah, 10000)
})
