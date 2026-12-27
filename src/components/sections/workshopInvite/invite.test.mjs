import test from 'node:test'
import assert from 'node:assert/strict'
import { EMPTY, HELLOS, INTEREST, LANGUAGES, WHO, enquiryFrom, problemWith, readAnswer, saveAnswer, shouldInvite } from './invite.js'

const good = { ...EMPTY, name: ' Asha ', phone: '+91 98765 43210' }

test('only a visitor who is not signed in and has not answered sees the invitation', () => {
  assert.equal(shouldInvite('out', ''), true)
  for (const status of ['loading', 'incomplete', 'ready']) assert.equal(shouldInvite(status, ''), false)
  for (const answer of ['yes', 'no']) assert.equal(shouldInvite('out', answer), false)
})

test('the answer is remembered, and a browser that keeps nothing does not break the page', () => {
  const m = new Map()
  const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
  assert.equal(readAnswer(s), '')
  saveAnswer('no', s)
  assert.equal(readAnswer(s), 'no')
  const closed = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(readAnswer(closed), '')
  assert.doesNotThrow(() => saveAnswer('yes', closed))
})

test('the form says what is missing', () => {
  assert.match(problemWith(EMPTY, true), /name/)
  assert.match(problemWith({ ...EMPTY, name: 'Asha' }, true), /phone number or an email/)
  assert.match(problemWith({ ...good, phone: '123' }, true), /valid phone/)
  assert.match(problemWith({ ...good, email: 'asha@' }, true), /valid email/)
  assert.match(problemWith({ ...good, who: 'college' }, true), /school or college/)
  assert.match(problemWith(good, false), /agree/)
  assert.equal(problemWith(good, true), '')
  assert.equal(problemWith({ ...EMPTY, name: 'Asha', email: 'asha@example.com' }, true), '')
})

test('the CRM gets a kind it knows, the workshop name and the chosen language', () => {
  const kinds = ['student', 'college', 'demo', 'general'] // the kinds the enquiry service accepts
  for (const w of WHO) assert.ok(kinds.includes(w.kind))
  const e = enquiryFrom({ ...good, language: 'Telugu' }, '/academy')
  assert.equal(e.full_name, 'Asha')
  assert.equal(e.interest, INTEREST)
  assert.match(e.interest, /^EGIRE Desi Duck workshop/)
  assert.equal(e.kind, 'student')
  assert.match(e.message, /Telugu/)
  assert.match(e.source_page, /^\/academy/)
  assert.equal(e.consent, true)
  assert.equal(enquiryFrom({ ...good, who: 'student', organisation: 'typed, then hidden' }, '/academy').organisation, '')
  assert.ok(enquiryFrom(good, 'x'.repeat(400)).source_page.length <= 200)
})

test('all 22 scheduled languages and English are offered once', () => {
  assert.equal(LANGUAGES.length, 23)
  assert.equal(new Set(LANGUAGES).size, 23)
  for (const h of HELLOS) assert.ok(LANGUAGES.includes(h.name), h.name)
})
