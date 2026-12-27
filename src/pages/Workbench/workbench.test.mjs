import test from 'node:test'
import assert from 'node:assert/strict'
import { CELLS as VOLTS, THINGS, read } from './meter.js'
import { COLD, heat, judge, PADS } from './solder.js'
import { pack } from './pack.js'
import { BUILDS, LIMIT, power, WAYS } from './stopper.js'
import { BOARDS, ESCS, JOBS, JOINTS, LINK, match, spot, straight, TOO_HOT } from './build.js'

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

test('every wire of the drone track ends on a real pad, on the side of the board that is shown', () => {
  for (const [job, { face, wires }] of Object.entries(JOBS)) for (const [pin, pad] of wires) {
    const p = BOARDS.fc.pads.find((x) => x.id === pad)
    assert.equal(p?.face, face, `${job} ${pin} ${pad}`)
    const { x, y } = spot('fc', pad, face)
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1, pad)
  }
})
test('power goes to power, ground to ground, and TX and RX cross on the same UART', () => {
  const label = (id) => BOARDS.fc.pads.find((x) => x.id === id).label
  for (const [job, { wires }] of Object.entries(JOBS)) {
    for (const [pin, pad, colour] of wires) {
      if (colour === 'minus' || pin.startsWith('GND')) assert.equal(label(pad), 'GND', `${job} ${pin}`)
      if (colour === 'plus') assert.match(label(pad), /^(5V|10V|CAMPWR)$/, `${job} ${pin}`)
      if (pin === 'TX') assert.match(label(pad), /^RX\d$/, job)
      if (pin === 'RX') assert.match(label(pad), /^TX\d$/, job)
    }
    const [tx, rx] = ['TX', 'RX'].map((n) => wires.find(([pin]) => pin === n)?.[1])
    if (tx && rx) assert.equal(label(tx).slice(2), label(rx).slice(2), `${job}: one UART`)
  }
})
test('our two boards match pin by pin, and the example of another brand would burn', () => {
  assert.equal(LINK.fc.length, 8)
  assert.ok(straight(LINK.fc, LINK.esc).every((p) => p.state === 'good'))
  assert.ok(straight(LINK.fc, LINK.other).some((p) => p.state === 'burn'))
  assert.deepEqual([...LINK.other].sort(), [...LINK.esc].sort())
})
test('motors stand where Betaflight wants them: 1 rear right, 2 front right, 3 rear left, 4 front left', () => {
  const at = (m) => spot('esc', `${m}b`)
  assert.ok(at('m1').x > 0.5 && at('m2').x > 0.5 && at('m3').x < 0.5 && at('m4').x < 0.5)
  assert.ok(at('m1').y > at('m2').y && at('m3').y > at('m4').y)
})
test('the battery, ESC and motor match', () => {
  const good = { esc: 'er60', cells: 6, kv: 1950, pack: 'race' }
  assert.equal(match(good).tone, 'good')
  assert.equal(match({ ...good, cells: 8 }).tone, 'bad')
  assert.equal(match({ ...good, kv: 2700 }).tone, 'bad')
  assert.equal(match({ ...good, esc: 'small' }).tone, 'bad')
  assert.equal(match({ esc: 'small', cells: 4, kv: 2600, pack: 'race' }).tone, 'good')
  assert.equal(match({ ...good, pack: 'ion' }).tone, 'bad')
  assert.deepEqual(ESCS.er60.cells, [3, 6])
})
test('bigger joints get more heat, and none gets too much', () => {
  JOINTS.forEach((j, i) => { assert.ok(j.heat[0] < j.heat[1] && j.heat[1] < TOO_HOT); if (i) assert.ok(j.heat[0] > JOINTS[i - 1].heat[0]) })
})
test('a smoke stopper saves a board with a short, and lets a good build wake up', () => {
  assert.ok(power({ build: 'bridge', way: 'bare' }).burnt)
  assert.deepEqual((({ amps, light, burnt }) => [amps, light, burnt])(power({ build: 'bridge', way: 'box' })), [0, 'short', false])
  assert.deepEqual((({ amps, light, burnt }) => [amps, light, burnt])(power({ build: 'good', way: 'box' })), [0.4, 'ok', false])
})
test('running motors trip it without any fault, and it never lets more than its limit through', () => {
  assert.ok(power({ build: 'spin', way: 'box' }).cut && !power({ build: 'spin', way: 'bare' }).cut)
  for (const b of BUILDS) for (const w of WAYS) { const r = power({ build: b.id, way: w.id }); assert.ok(r.title && r.say); if (w.id === 'box') assert.ok(r.amps <= LIMIT && !r.burnt) }
})
