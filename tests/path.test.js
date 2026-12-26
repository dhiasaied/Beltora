import test from 'node:test'
import assert from 'node:assert/strict'
import { PRODUCTS } from '../src/data/products.js'
import { at, deptAt, DOCK, productS, S_MIN, SLOT, SPACING, stationS, stopFor } from '../src/lib/path.js'

test('the belt has no jumps, from the top of the chute to the dock', () => {
  let a = at(S_MIN)
  for (let s = S_MIN + 0.1; s < DOCK; s += 0.1) {
    const b = at(s)
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.13, `jump at ${s.toFixed(1)}`)
    a = b
  }
})

test('stopping at a product puts it in front of the customer', () => {
  for (const { id } of PRODUCTS) assert.ok(Math.abs(productS(id, stopFor(id)) - stopFor(id)) < 1e-6)
})

test('each stop lies in its own department', () => {
  for (const { id } of PRODUCTS) assert.equal(deptAt(stopFor(id)), SLOT[id].dept)
  assert.equal(deptAt(0), -1)
  assert.equal(deptAt(DOCK), -1)
  assert.equal(deptAt(stationS(3)), 3)
})

test('products never touch each other on the belt', () => {
  const s = PRODUCTS.map((p) => SLOT[p.id].s).sort((x, y) => x - y)
  for (let i = 1; i < s.length; i++) assert.ok(s[i] - s[i - 1] >= SPACING - 1e-6)
})
