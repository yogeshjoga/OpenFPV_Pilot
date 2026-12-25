import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { PHOTOS } from './photos.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')

test('every photo has its file, its author, and a licence with a link unless it is ours', () => {
  for (const [id, p] of Object.entries(PHOTOS)) {
    assert.ok(existsSync(new URL(`../../public${p.src}`, import.meta.url)), `${id}: file is missing`)
    assert.ok(p.by, `${id}: no author`)
    if (p.by !== 'EGIRE Robotics') assert.ok(p.licence && p.page?.startsWith('https://commons.wikimedia.org/'), `${id}: no licence or page`)
  }
})

test('every photo a lesson asks for exists', () => {
  for (const page of ['Prerequisites', 'IntroToDrones']) {
    const text = read(`../pages/${page}/index.jsx`)
    const used = [...text.matchAll(/photo: '([\w-]+)'|<Photo id="([\w-]+)"|photoShot\('([\w-]+)'/g)].map((m) => m[1] ?? m[2] ?? m[3])
    assert.ok(used.length > 3, `${page}: found no photos`)
    for (const id of used) assert.ok(PHOTOS[id], `${page}: unknown photo ${id}`)
  }
})
