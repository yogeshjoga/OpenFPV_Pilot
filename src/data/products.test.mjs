import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { PRODUCTS, SORTS, sortProducts } from './products.js'
import { formatPrice } from '../lib/utils.js'

test('every picture of every shop product is really there', () => {
  for (const p of PRODUCTS) for (const src of [p.thumbnail, ...p.images]) assert.ok(existsSync(new URL(`../../public${src}`, import.meta.url)), `${p.name}: ${src}`)
})

test('prices are in rupees, written the same in the shop and on the product page', () => {
  for (const p of PRODUCTS) assert.equal(formatPrice(p.price), `₹${p.price.toLocaleString('en-IN')}`)
})

test('the shop shows no ratings or reviews that did not come from customers', () => {
  for (const p of PRODUCTS) for (const key of ['rating', 'reviews', 'reviewsList']) assert.ok(!(key in p), `${p.name}: ${key}`)
})

test('every choice of the Sort by menu sorts, and leaves the list itself as it was', () => {
  const before = PRODUCTS.map((p) => p.id), prices = (sort) => sortProducts(PRODUCTS, sort).map((p) => p.price)
  assert.deepEqual(SORTS.map((s) => s.id), ['featured', 'price-up', 'price-down'])
  assert.deepEqual(prices('price-up'), [899, 1999, 3699, 5499, 7499, 24999])
  assert.deepEqual(prices('price-down'), [24999, 7499, 5499, 3699, 1999, 899])
  assert.deepEqual(sortProducts(PRODUCTS, 'featured').map((p) => p.id), before)
  assert.deepEqual(PRODUCTS.map((p) => p.id), before)
})
