import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PREREQUISITES_DATA } from './prerequisites.js'
import { PICTURE_LABELS } from './prerequisitePictures.js'

const parts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'images', 'parts')
const items = PREREQUISITES_DATA.flatMap((c) => c.items)

test('there are 47 build prerequisite cards', () => {
  assert.equal(items.length, 47)
})

test('every card names its own picture, and no two cards share one', () => {
  const names = items.map((i) => i.art)
  assert.ok(names.every(Boolean), `missing: ${items.filter((i) => !i.art).map((i) => i.name).join(', ')}`)
  assert.equal(new Set(names).size, names.length, 'two cards use the same picture')
})

test('every picture exists, is a real SVG, and is small enough to load at once', () => {
  for (const item of items) {
    const file = path.join(parts, `${item.art}.svg`)
    assert.ok(fs.existsSync(file), `${item.name}: ${item.art}.svg is missing`)
    const svg = fs.readFileSync(file, 'utf8')
    assert.ok(svg.startsWith('<svg') && svg.trim().endsWith('</svg>'), `${item.art}.svg is not an SVG`)
    assert.ok(svg.length < 12 * 1024, `${item.art}.svg is ${svg.length} bytes`)
    // an attribute may appear once on an element, or the browser refuses the whole picture
    for (const tag of svg.match(/<[a-z][^>]*>/g) ?? []) {
      const names = [...tag.matchAll(/\s([a-z-]+)="/g)].map((m) => m[1])
      assert.equal(new Set(names).size, names.length, `${item.art}.svg repeats an attribute in ${tag.slice(0, 60)}`)
    }
  }
})

test('every card has its 3D picture and the names of the parts in it', () => {
  for (const { art, name } of items) {
    const file = path.join(parts, `${art}.webp`)
    assert.ok(fs.existsSync(file), `${name}: ${art}.webp is missing`)
    assert.ok(fs.statSync(file).size < 110 * 1024, `${art}.webp is too heavy`)
    const labels = PICTURE_LABELS[art] ?? []
    assert.ok(labels.length >= 2, `${name} has ${labels.length} names`)
    for (const l of labels) assert.ok(l.to.every((v) => v >= 0 && v <= 100), `${name}: "${l.text}" points outside the picture`)
    for (const row of ['top', 'bottom']) assert.ok(labels.filter((l) => l.row === row).length <= 3, `${name}: too many names in one row`)
  }
})
