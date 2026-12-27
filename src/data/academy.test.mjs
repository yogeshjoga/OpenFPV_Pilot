import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { STAGES, STEPS, stepAfter, stepBefore, stepById, ART } from '../config/academy.js'
import { EMPTY, clean, currentStep, finishChapter, finishStep, isDone, resumePath, visitStep } from '../lib/academyProgress.js'
import { ROUTES } from '../seo/site.js'

const root = new URL('../../', import.meta.url)
const page = (name) => readFileSync(new URL(`src/pages/${name}/index.jsx`, root), 'utf8')

test('sixteen steps in four stages, numbered in order, with no address or id used twice', () => {
  assert.equal(STEPS.length, 16)
  assert.deepEqual(STEPS.map((s) => s.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])
  assert.equal(new Set(STEPS.map((s) => s.path)).size, 16)
  assert.equal(new Set(STEPS.map((s) => s.id)).size, 16)
  assert.deepEqual(STAGES.map((s) => s.id), ['understand', 'simulate', 'build', 'fly'])
})

test('every step is a page of the site', () => {
  const known = new Set(ROUTES.map((r) => r.path))
  for (const s of STEPS) assert.ok(known.has(s.path) || s.path === '/wiring-lab/practice', s.path)
})

test('the chapters listed are the chapters in the lesson, in the same order', () => {
  const pages = { prerequisites: 'Prerequisites', airspace: 'WhereToFly', radio: 'RadioControllers', 'sim-setup': 'SimulatorSetup', 'sim-training': 'SimulatorTraining', intro: 'IntroToDrones', 'how-it-works': 'HowItWorks', physics: 'Physics', hardware: 'DroneHardware', workbench: 'Workbench', catalog: 'Catalog', piloting: 'FpvPiloting', pid: 'PidTuning' }
  for (const [id, name] of Object.entries(pages)) {
    const found = [...page(name).matchAll(/\{ id: '([\w-]+)', (?:title|label): '([^']+)', (?:Body|View)/g)].map((m) => ({ id: m[1], title: m[2] }))
    assert.deepEqual(stepById(id).chapters.map((c) => ({ id: c.id, title: c.title })), found, name)
  }
})

test('every picture exists', () => {
  for (const s of STEPS) for (const art of [s.art, ...(s.chapters ?? []).map((c) => c.art)]) assert.ok(existsSync(new URL(`public${ART(art).split('?')[0]}`, root)), art)
})

test('steps lead forwards and backwards', () => {
  assert.equal(stepBefore(STEPS[0]), null)
  assert.equal(stepAfter(STEPS[15]), null)
  assert.equal(stepAfter(STEPS[0]).id, 'intro')
  assert.equal(stepBefore(STEPS[15]).id, 'piloting')
  assert.equal(stepBefore(stepById('piloting')).id, 'airspace')
})

test('a lesson is done only when all of its chapters are', () => {
  let r = finishChapter(EMPTY, 'intro', 'types')
  assert.equal(isDone(r, stepById('intro')), false)
  assert.equal(resumePath(r, stepById('intro')), '/intro#brands')
  r = finishChapter(r, 'intro', 'brands')
  assert.equal(isDone(r, stepById('intro')), true)
  assert.equal(resumePath(r, stepById('intro')), '/intro')
  assert.equal(finishChapter(r, 'intro', 'brands'), r)
  assert.equal(finishChapter(r, 'intro', 'nonsense'), r)
})

test('carrying on: the open step, then the next unfinished one, then any gap left behind', () => {
  assert.equal(currentStep(EMPTY).id, 'prerequisites')
  let r = visitStep(EMPTY, 'hardware')
  assert.equal(currentStep(r).id, 'hardware')
  r = finishStep(r, 'hardware')
  assert.equal(currentStep(r).id, 'catalog')
  r = finishStep(visitStep(r, 'pid'), 'pid')
  assert.equal(currentStep(r).id, 'prerequisites')
  for (const s of STEPS) r = finishStep(r, s.id)
  assert.equal(currentStep(r), null)
})

test('a damaged or older record is made safe', () => {
  assert.deepEqual(clean(null), EMPTY)
  assert.deepEqual(clean('x'), EMPTY)
  assert.deepEqual(clean({ done: ['intro', 'intro', 'gone', 4], chapters: { intro: ['types', 'x'], gone: ['a'] }, last: 'gone' }), { done: ['intro'], chapters: { intro: ['types'] }, last: null })
})
