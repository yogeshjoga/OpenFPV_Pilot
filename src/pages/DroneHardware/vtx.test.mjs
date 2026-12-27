import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VTX_BANDS, brightness, carrier, channelMhz, cliLines, closestPair, freeZone, ghosts, groupVerdict, lineVolts, mwToDbm, reachAgainst, scenery, snowFor } from './vtx.js'
import { GROUPS } from './vtxGroups.js'

test('five bands of eight channels, all on 5.8 GHz', () => {
  assert.equal(VTX_BANDS.length, 5)
  for (const b of VTX_BANDS) {
    assert.equal(b.mhz.length, 8)
    assert.ok(b.mhz.every((f) => f >= 5645 && f <= 5945), b.name)
  }
  assert.equal(channelMhz('R', 1), 5658)
  assert.equal(channelMhz('F', 4), 5800)
  assert.equal(channelMhz('A', 8), 5725)
})

test('Raceband keeps its eight channels 37 MHz apart', () => {
  const race = VTX_BANDS.find((b) => b.id === 'R').mhz
  race.slice(1).forEach((f, i) => assert.equal(f - race[i], 37))
})

test('India: R1, R8 and most of band E are outside the licence-free range', () => {
  for (const [band, ch] of [['R', 1], ['R', 2], ['R', 7], ['R', 8], ['F', 8], ['E', 1], ['E', 5]]) assert.equal(freeZone(channelMhz(band, ch)), 'outside', band + ch)
  for (const [band, ch] of [['R', 4], ['R', 5], ['R', 6], ['F', 1], ['F', 4], ['A', 4]]) assert.equal(freeZone(channelMhz(band, ch)), 'inside', band + ch)
  for (const [band, ch] of [['A', 8], ['R', 3], ['B', 8]]) assert.equal(freeZone(channelMhz(band, ch)), 'edge', band + ch)
})

test('the further the goggles listen beside the VTX, the more snow', () => {
  assert.equal(snowFor(0), 0)
  assert.ok(snowFor(3) < snowFor(11) && snowFor(11) < snowFor(18))
  assert.equal(snowFor(-37), 1)
})

test('F2 and F4 make a ghost exactly on F6', () => {
  const g = ghosts([5760, 5800, 5840])[0]
  assert.equal(g.off, 0)
  assert.deepEqual([...g.from, g.hits].sort(), [5760, 5800, 5840])
  assert.deepEqual(ghosts([5760, 5800, 5840]).filter((q) => q.off === 0).map((q) => q.hits).sort(), [5760, 5840]) // F2 and F6 both suffer
  assert.equal(groupVerdict([5760, 5800, 5840]), 'ghost')
  assert.equal(groupVerdict([5780, 5800]), 'overlap')
  assert.deepEqual(ghosts([5658, 5917]), []) // two pilots: no third one to disturb
})

test('every group in the lesson behaves as its text says', () => {
  for (const g of GROUPS) {
    const mhz = g.channels.map(([b, c]) => channelMhz(b, c))
    assert.equal(groupVerdict(mhz), g.verdict, g.label)
    if (g.verdict === 'good') assert.ok(closestPair(mhz) >= 37, g.label)
    if (g.india) assert.ok(mhz.every((f) => freeZone(f) !== 'outside'), g.label)
  }
})

test('power: 25 mW is 14 dBm, and four times the power is twice as far', () => {
  assert.equal(mwToDbm(25), 14)
  assert.equal(mwToDbm(200), 23)
  assert.equal(mwToDbm(400), 26)
  assert.equal(reachAgainst(100), 2)
  assert.equal(reachAgainst(400), 4)
})

test('the CLI lines count bands and power from 1', () => {
  assert.deepEqual(cliLines({ band: 'R', channel: 4, powerPlace: 1, lowPower: 'UNTIL_FIRST_ARM', video: 'PAL' }), [
    'set vtx_band = 5', 'set vtx_channel = 4', 'set vtx_power = 1', 'set vtx_low_power_disarm = UNTIL_FIRST_ARM', 'set vcd_video_system = PAL', 'save',
  ])
})

test('a picture line starts with the sync dip, black is 0 V and white 0.7 V', () => {
  assert.equal(lineVolts(0.05, () => 1), -0.3)
  assert.equal(lineVolts(0.5, () => 0), 0)
  assert.equal(lineVolts(0.5, () => 1), 0.7)
})

test('a bright line has a faster radio wave than a dark one', () => {
  const turns = (v) => { const w = carrier(Array(2000).fill(v)); return w.slice(1).filter((p, i) => p >= 0 && w[i] < 0).length }
  assert.ok(turns(0.7) > turns(0) && turns(0) > turns(-0.3))
})

test('the test picture has a bright sun and darker ground', () => {
  assert.ok(brightness(scenery(0.2, 0.22)) > 0.9)
  assert.ok(brightness(scenery(0.1, 0.95)) < 0.5)
})

test('Raceband alone has no five channels without a ghost on one of them', () => {
  const race = VTX_BANDS.find((b) => b.id === 'R').mhz
  const pick = (n, from = 0) => (n === 0 ? [[]] : race.slice(from).flatMap((f, i) => pick(n - 1, from + i + 1).map((rest) => [f, ...rest])))
  assert.ok(pick(5).every((set) => ghosts(set)[0].off === 0))
  assert.ok(pick(4).some((set) => ghosts(set)[0].off > 0))
})
