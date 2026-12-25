import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { AREAS, FIELDS, NEWS, PATH } from './careers.js'
import { PHOTOS } from './photos.js'
import { BROCHURES, GRADE_BROCHURES } from './brochures.js'

const inPublic = (path) => new URL(`../../public${path}`, import.meta.url)

test('every picture on the Programs page exists', () => {
  for (const p of [...FIELDS, ...PATH]) assert.ok(existsSync(inPublic(`/academy/${p.picture}.webp`)), p.picture)
})

test('every news item names its paper, a real date and a secure link, and is in a list', () => {
  for (const n of NEWS) {
    assert.ok(n.paper && n.title && n.text, n.title)
    assert.match(n.url, /^https:\/\//)
    assert.match(n.date, /^20\d\d-\d\d-\d\d$/)
    assert.ok(new Date(n.date) <= new Date(), `${n.title} is not in the future`)
    assert.ok(AREAS.some(([id]) => id === n.area), n.area)
  }
  assert.equal(new Set(NEWS.map((n) => n.url)).size, NEWS.length)
  for (const [id] of AREAS.slice(1)) assert.ok(NEWS.some((n) => n.area === id), `${id} has news`)
})

test('every news item has its own picture, with a description and a credit', () => {
  for (const n of NEWS) {
    const p = PHOTOS[n.pic]
    assert.ok(p, `${n.title}: ${n.pic}`)
    assert.ok(existsSync(inPublic(p.src)), p.src)
    assert.ok(n.alt, n.title)
    assert.ok(p.by && (p.model || (p.licence && p.page)), `credit for ${n.pic}`)
  }
  assert.equal(new Set(NEWS.map((n) => n.pic)).size, NEWS.length)
})

test('every brochure can be downloaded, and its size is written correctly', () => {
  for (const b of [...BROCHURES, ...GRADE_BROCHURES]) {
    assert.ok(existsSync(inPublic(b.cover)), b.cover)
    assert.ok(Math.abs(statSync(inPublic(b.file)).size / 1e6 - parseFloat(b.size)) < 0.11, `${b.file} is ${b.size}`)
  }
  assert.deepEqual(GRADE_BROCHURES.map((b) => b.id), ['grade-3', 'grade-2', 'grade-1'])
})
