import test from 'node:test'
import assert from 'node:assert/strict'
import { CLASSES, PLACES, classOf, feet, freeTop, kmToAirport, papers, readMap, rupees, zoneNear } from './rules.js'

const need = (grams, use) => papers(grams, use).filter((p) => p.need).map((p) => p.id)

test('weight classes end exactly at their limit (rule 5)', () => {
  assert.deepEqual([250, 251, 2000, 2001, 25000, 25001, 150000, 150001].map((g) => classOf(g).id), ['nano', 'micro', 'micro', 'small', 'small', 'medium', 'medium', 'large'])
  assert.equal(CLASSES.length, 5)
})

test('height free of permission depends on the distance from the airport, not on the drone (rule 3)', () => {
  assert.deepEqual([0, 4.9, 5, 7.9, 8, 11.9, 12, 40].map(freeTop), [0, 0, 0, 0, 60, 60, 120, 120])
  assert.equal(feet(60), 200)
  assert.equal(feet(120), 400)
})

test('the colours beside an airport', () => {
  assert.equal(zoneNear(3, 0), 'red')
  assert.equal(zoneNear(6, 0), 'yellow') // yellow from the ground up
  assert.equal(zoneNear(6, 100), 'yellow')
  assert.equal(zoneNear(10, 60), 'green')
  assert.equal(zoneNear(10, 61), 'yellow')
  assert.equal(zoneNear(15, 120), 'green')
  assert.equal(zoneNear(15, 121), 'yellow')
})

test('the practice map shows every case once', () => {
  const at = Object.fromEntries(PLACES.map((p) => [p.id, readMap(p)]))
  assert.deepEqual(PLACES.map((p) => [p.id, at[p.id].zone, at[p.id].top]), [
    ['market', 'red', 0], ['school', 'yellow', 0], ['college', 'green', 60], ['farm', 'green', 120], ['stadium', 'green', 120], ['lake', 'red', 0],
  ])
  assert.equal(at.lake.why, 'closed')
  assert.equal(kmToAirport({ x: 8, y: 9 }), 0)
})

test('an event closes the stadium and nothing else (rule 24)', () => {
  const changed = PLACES.filter((p) => readMap(p, true).zone !== readMap(p).zone).map((p) => p.id)
  assert.deepEqual(changed, ['stadium'])
  assert.equal(readMap(PLACES[4], true).why, 'event')
})

test('papers for fun, work and a college', () => {
  assert.deepEqual(need(200, 'fun'), ['number'])
  assert.deepEqual(need(700, 'fun'), ['number', 'insurance'])
  assert.deepEqual(need(3000, 'fun'), ['number', 'pilot', 'insurance'])
  assert.deepEqual(need(30000, 'fun'), ['number', 'pilot', 'type', 'insurance'])
  assert.deepEqual(need(200, 'work'), ['number'])
  assert.deepEqual(need(700, 'work'), ['number', 'pilot', 'type', 'insurance'])
  assert.deepEqual(need(700, 'college'), ['insurance'])
  assert.deepEqual(need(200, 'college'), [])
  for (const p of papers(700, 'work')) assert.ok(p.why && p.rule)
})

test('money is written the Indian way', () => assert.equal(rupees(100000), '₹1,00,000'))
