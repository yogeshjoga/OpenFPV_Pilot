import test from 'node:test'
import assert from 'node:assert/strict'
import { SIMS, judge } from '../pages/SimulatorSetup/requirements.js'
import { mostMoved } from '../pages/SimulatorSetup/gamepad.js'

const verdicts = (pc) => SIMS.map((s) => judge(s, pc).verdict)

test('a gaming PC runs all three simulators well', () => {
  assert.deepEqual(verdicts({ system: 'windows', ram: 16, gpu: 6, disk: 100 }), ['good', 'good', 'good'])
})
test('a laptop without a graphics card runs none of them as the makers ask', () => {
  assert.deepEqual(verdicts({ system: 'windows', ram: 8, gpu: 0, disk: 100 }), ['no', 'no', 'no'])
})
test('a modest PC can start with Uncrashed but not Liftoff', () => {
  assert.deepEqual(verdicts({ system: 'windows', ram: 4, gpu: 2, disk: 60 }), ['min', 'no', 'min'])
})
test('the reasons name what is missing', () => {
  assert.deepEqual(judge(SIMS[0], { system: 'linux', ram: 4, gpu: 2, disk: 10 }).short, ['it does not run on Linux', 'it needs 30 GB of free space'])
})
test('the radio test finds the channel that moved most, and ignores small shakes', () => {
  assert.equal(mostMoved([0, 0, -1, 0], [0.05, 0, 0.9, 0.1]), 2)
  assert.equal(mostMoved([0, 0, 0, 0], [0.1, 0.2, 0, 0]), -1)
})
