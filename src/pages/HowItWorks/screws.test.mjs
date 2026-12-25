import test from 'node:test'
import assert from 'node:assert/strict'
import { ARMS, LENGTHS, reach } from './screws.js'

test('the kit\'s own screw fits the kit\'s own arm', () => assert.deepEqual(reach(5, 8), { inside: 3, verdict: 'good' }))
test('a short screw does not hold and a long one reaches the windings', () => {
  assert.equal(reach(5, 6).verdict, 'short')
  assert.equal(reach(5, 10).verdict, 'long')
})
test('there is one right screw for every arm', () => {
  for (const arm of ARMS) assert.equal(LENGTHS.filter((l) => reach(arm, l).verdict === 'good').length, 1, `${arm} mm`)
})
