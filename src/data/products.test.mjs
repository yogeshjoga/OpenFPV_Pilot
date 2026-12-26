import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { PRODUCTS } from './products.js'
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
