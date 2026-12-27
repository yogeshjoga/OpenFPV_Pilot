import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { POSTS, PATH, anchor, coverOf, picture, postBySlug, textParts, wordCount } from './posts.js'
import { MORE } from './blog/more.js'
import { GUIDES } from './guides.js'
import { ARTICLES } from './blogPosts.js'
import { ROUTES } from '../seo/site.js'

const inPublic = (src) => new URL(`../../public${src}`, import.meta.url)
const texts = (post) => [post.intro, ...post.sections.flatMap((s) => [...(s.p ?? []), ...(s.steps ?? []), ...(s.list ?? []), s.tip ?? ''])]

test('no two posts share an address, a title or a description', () => {
  for (const key of ['slug', 'title', 'description']) assert.equal(new Set(POSTS.map((p) => p[key])).size, POSTS.length, key)
})

test('every post has a cover picture, and its file exists', () => {
  for (const p of POSTS) {
    assert.ok(p.cover?.alt && picture(p.cover.id), `${p.slug}: no cover`)
    assert.ok(existsSync(inPublic(coverOf(p).split('?')[0])), `${p.slug}: run scripts/blog_covers.py`)
  }
})

test('every post is explained with pictures that exist, with words for people who cannot see them', () => {
  for (const p of POSTS) {
    const pics = p.sections.filter((s) => s.pic).map((s) => s.pic)
    assert.ok(pics.length >= 2, `${p.slug}: only ${pics.length} pictures`)
    for (const pic of pics) {
      const file = picture(pic.id)
      assert.ok(file, `${p.slug}: unknown picture ${pic.id}`)
      assert.ok(existsSync(inPublic(file.src)), `${p.slug}: ${file.src} is missing`)
      assert.ok(file.w && file.h && pic.alt && pic.caption, `${p.slug}: ${pic.id} lacks its size, alt text or caption`)
    }
  }
})

test('every post is long enough to learn from, and its headings have their own addresses', () => {
  for (const p of POSTS) {
    assert.ok(wordCount(p) >= 450, `${p.slug}: ${wordCount(p)} words`)
    assert.equal(new Set(p.sections.map((s) => anchor(s.h))).size, p.sections.length, `${p.slug}: two headings are the same`)
    for (const s of p.sections) assert.ok(s.p || s.table || s.steps || s.list, `${p.slug}: "${s.h}" is empty`)
    for (const s of p.sections) for (const row of s.table?.rows ?? []) assert.equal(row.length, s.table.head.length, `${p.slug}: "${s.h}" has an uneven table`)
  }
})

test('links inside the articles go to pages that exist', () => {
  const known = new Set(ROUTES.map((r) => r.path))
  for (const p of POSTS) {
    for (const part of texts(p).flatMap(textParts)) if (part.to) assert.ok(known.has(part.to), `${p.slug}: ${part.to}`)
    if (p.lesson) assert.ok(known.has(p.lesson.to), `${p.slug}: ${p.lesson.to}`)
    for (const [name, url] of p.sources ?? []) assert.ok(name && url.startsWith('https://'), `${p.slug}: ${url}`)
  }
  for (const [, slug] of PATH) assert.ok(postBySlug(slug), slug)
})

test('what is added to an early post belongs to a heading of that post', () => {
  const early = [...GUIDES, ...ARTICLES]
  for (const [slug, more] of Object.entries(MORE)) {
    const headings = early.find((p) => p.slug === slug)?.sections.map((s) => s.h)
    assert.ok(headings, `${slug}: no such post`)
    for (const h of [...Object.keys(more.pics ?? {}), ...Object.keys(more.replace ?? {})]) assert.ok(headings.includes(h), `${slug}: no heading "${h}"`)
  }
})

test('search results do not cut the descriptions short', () => {
  for (const p of POSTS) assert.ok(p.description.length >= 110 && p.description.length <= 215, `${p.slug}: ${p.description.length} letters`)
})

test('llms.txt lists every post', () => {
  const text = readFileSync(inPublic('/llms.txt'), 'utf8')
  for (const p of POSTS) assert.ok(text.includes(`/blog/${p.slug})`), p.slug)
})
