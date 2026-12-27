import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { PICTURES, small } from './img.js'

const filesOf = (p) => [p.src, ...(p.srcSet ?? '').split(', ').filter(Boolean).map((x) => x.split(' ')[0])]

test('every lesson picture, photo and blog cover has its small copies (scripts/small_pictures.py makes them)', () => {
  for (const [folder, wide] of [['academy', 52], ['academy', 440], ['academy/photos', 440], ['blog-covers', 440]]) {
    for (const f of readdirSync(`public/${folder}`).filter((n) => /\.(webp|jpg)$/.test(n))) {
      for (const file of filesOf(small(`/${folder}/${f}`, wide))) assert.ok(existsSync(`public${file}`), `${file} is missing: run py -3.13 scripts/small_pictures.py`)
    }
  }
})

test('the version of a picture is passed on to its small copies', () => {
  const all = filesOf(small(`/academy/hero_quad.webp${PICTURES}`))
  assert.equal(all.length, 4)
  for (const file of all) assert.ok(file.endsWith(`.webp${PICTURES}`), file)
  assert.equal(small(`/academy/hero_quad.webp${PICTURES}`, 52).src, `/academy/s/hero_quad-160.webp${PICTURES}`)
})

test('a picture from anywhere else is left alone', () => {
  assert.deepEqual(small('https://example.com/a.jpg'), { src: 'https://example.com/a.jpg' })
  assert.deepEqual(small(undefined), { src: undefined })
})
