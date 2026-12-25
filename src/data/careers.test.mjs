import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { AREAS, COMING, FIELDS, FORECASTS, GOALS, GROUPS, NEWS, PATH, RUSH, SHOWN_JOBS } from './careers.js'
import { PHOTOS } from './photos.js'
import { BROCHURES, GRADE_BROCHURES } from './brochures.js'

const inPublic = (path) => new URL(`../../public${path}`, import.meta.url)

test('every picture on the Programs page exists', () => {
  for (const p of [...FIELDS, ...PATH]) assert.ok(existsSync(inPublic(`/academy/${p.picture}.webp`)), p.picture)
})

test('every field has jobs with what you do and what to show, and says who hires', () => {
  assert.equal(new Set(FIELDS.map((f) => f.id)).size, FIELDS.length)
  for (const f of FIELDS) {
    assert.ok(GROUPS.some(([id]) => id === f.group), `${f.id} is in a group`)
    assert.ok(f.title && f.text && f.alt && f.hires, f.id)
    assert.ok(!f.hires.endsWith('.'), `${f.id}: the page adds the full stop`)
    assert.match(f.start, /^Grade [123]$/)
    assert.equal(f.jobs.length, 4, f.id)
    for (const job of f.jobs) assert.ok(job.length === 3 && job.every((x) => x.length > 5), `${f.id}: ${job[0]}`)
  }
  for (const [id] of GROUPS) assert.ok(FIELDS.some((f) => f.group === id), id)
})

test('every job in the big heading is a job of its field', () => {
  for (const [job, id] of SHOWN_JOBS) assert.ok(FIELDS.find((f) => f.id === id).jobs.some((j) => j[0] === job), job)
})

test('each goal in the highlight comes from a news item, with the same number in it', () => {
  for (const g of GOALS) {
    const item = NEWS.find((n) => n.pic === g.from)
    assert.ok(item, g.from)
    const number = g.number.match(/[\d,]+/)[0]
    assert.ok(`${item.title} ${item.text}`.replace('one lakh', '1 lakh').includes(number), g.number)
  }
  assert.equal(RUSH.flatMap((r) => r.steps).filter((s) => s.here).length, 1)
})

test('AI and drones are told differently: a long queue and a short one', () => {
  const [ai, drones] = RUSH
  for (const r of RUSH) assert.ok(existsSync(inPublic(`/academy/${r.picture}.webp`)), r.picture)
  assert.ok(ai.place === 'back' && drones.place === 'front' && ai.queue > drones.queue * 5)
})

test('every plan and forecast names its source and links to it', () => {
  for (const c of COMING) assert.ok(existsSync(inPublic(`/academy/${c.picture}.webp`)), c.picture)
  for (const x of [...COMING.flatMap((c) => c.facts), ...FORECASTS]) {
    assert.ok(x.by && /^https:\/\//.test(x.url), x.text ?? x.who)
    assert.ok(!x.what?.endsWith('.'), `${x.who}: the page adds the full stop`)
  }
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
