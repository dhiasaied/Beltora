import test from 'node:test'
import assert from 'node:assert/strict'
import { PRODUCTS, productsOf } from '../src/data/products.js'
import { DEPARTMENTS } from '../src/data/departments.js'
import { addLine, MAX_QTY, sanitize, setQty, totals } from '../src/lib/cart.js'
import { dealsFor, priceOf } from '../src/lib/deals.js'
import { arrival, shippingPrice, stageOf } from '../src/lib/delivery.js'
import { browse, near, search } from '../src/lib/search.js'
import { cartonHeight, INNER, pack, SLOTS } from '../src/lib/packing.js'
import { orderNumber, validate } from '../src/lib/checkout.js'

test('catalogue: 24 products, four per department, unique ids', () => {
  assert.equal(PRODUCTS.length, 24)
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, 24)
  for (const d of DEPARTMENTS) assert.equal(productsOf(d.id).length, 4)
})

test('deals: same day gives the same four, all from different departments', () => {
  for (let i = 1; i < 29; i++) {
    const day = `2027-02-${String(i).padStart(2, '0')}`
    const ids = dealsFor(day)
    assert.deepEqual(ids, dealsFor(day))
    assert.equal(new Set(ids.map((id) => PRODUCTS.find((p) => p.id === id).dept)).size, 4)
    const { now, was } = priceOf(ids[0], day)
    assert.ok(now <= was * 0.8 && now > was * 0.78)
  }
})

test('deals change over time', () => {
  const seen = new Set(Array.from({ length: 28 }, (_, i) => dealsFor(`2027-03-${String(i + 1).padStart(2, '0')}`).join()))
  assert.ok(seen.size > 20)
})

test('search: names, synonyms, typos, departments and nonsense', () => {
  assert.equal(search('kettle')[0].id, 'kettle')
  assert.equal(search('coffee')[0].id, 'moka')
  assert.ok(search('music').some((p) => p.id === 'headphones'))
  assert.equal(search('typwriter')[0].id, 'typewriter')
  assert.equal(search('zzzz').length, 0)
  assert.equal(search('', 'toys').length, 4)
  assert.ok(search('light', 'desk').every((p) => p.dept === 'desk'))
  assert.ok(near('lamp', 'lapm') && near('lamp', 'lamps') && !near('lamp', 'radio'))
})

test('browse: price ceiling, deals and order', () => {
  const day = '2027-01-05'
  const price = (id) => priceOf(id, day)
  assert.ok(browse({ max: 3000 }, price).every((p) => price(p.id).now <= 3000))
  assert.equal(browse({ deals: true }, price).length, 4)
  const low = browse({ sort: 'low' }, price).map((p) => price(p.id).now)
  assert.deepEqual(low, [...low].sort((a, b) => a - b))
})

test('cart: merges lines, limits quantity, removes at zero', () => {
  let l = addLine([], 'cube', 'Black', 2)
  l = addLine(l, 'cube', 'Black', 1)
  l = addLine(l, 'cube', 'White')
  assert.deepEqual(l.map((x) => x.qty), [3, 1])
  assert.equal(addLine(l, 'cube', 'Black', 50)[0].qty, MAX_QTY)
  assert.equal(setQty(l, 'cube|White', 0).length, 1)
})

test('cart: bad stored data is dropped', () => {
  assert.deepEqual(sanitize('x'), [])
  assert.deepEqual(sanitize([null, { id: 'gone', colour: 'Black', qty: 1 }, { id: 'toString', colour: 'x', qty: 1 }, { id: 'cube', colour: 'Pink', qty: 1 }, { id: 'cube', colour: 'Black', qty: -2 }, { id: 'cube', colour: 'Black', qty: 99 }]), [{ id: 'cube', colour: 'Black', qty: 9 }])
})

test('totals and delivery price', () => {
  assert.equal(shippingPrice('standard', 4999, 1), 490)
  assert.equal(shippingPrice('standard', 5000, 1), 0)
  assert.equal(shippingPrice('express', 90000, 1), 990)
  assert.equal(shippingPrice('standard', 90000, 21), 900)
  assert.equal(totals([], 'express').total, 0)
  const t = totals([{ id: 'kettlebell', colour: 'Red band', qty: 2 }], 'standard')
  assert.equal(t.kg, 24)
  assert.equal(t.total, t.goods + 900)
})

test('arrival: skips Sunday and moves on after 18:00', () => {
  assert.equal(arrival('express', new Date(2027, 0, 2, 10)).getDate(), 4) // Saturday to Monday
  assert.equal(arrival('express', new Date(2027, 0, 5, 17)).getDate(), 6)
  assert.equal(arrival('express', new Date(2027, 0, 5, 18)).getDate(), 7)
})

test('tracking follows the clock', () => {
  const o = { placed: '2027-01-05T10:00:00Z', arrives: '2027-01-08T10:00:00Z' }
  const at = (t) => stageOf(o, Date.parse(t))
  assert.equal(at('2027-01-05T10:00:10Z'), 0)
  assert.equal(at('2027-01-05T12:00:00Z'), 1)
  assert.equal(at('2027-01-07T00:00:00Z'), 2)
  assert.equal(at('2027-01-08T09:00:00Z'), 3)
  assert.equal(at('2027-01-09T09:00:00Z'), 4)
})

test('packing: everything stays inside the carton', () => {
  const all = pack([{ id: 'cube', colour: 'Black', qty: 9 }, { id: 'moka', colour: 'Red', qty: 9 }, { id: 'lamp', colour: 'White', qty: 9 }])
  assert.equal(all.length, SLOTS)
  assert.equal(new Set(all.map((x) => x.at.join())).size, SLOTS)
  for (const { at } of all) assert.ok(Math.abs(at[0]) < INNER.w / 2 && Math.abs(at[2]) < INNER.d / 2 && at[1] < cartonHeight(SLOTS))
})

test('checkout: validation and order numbers', () => {
  assert.equal(Object.keys(validate({})).length, 4)
  assert.deepEqual(validate({ name: 'Test Person', street: '12 Example Street', zip: '75000', city: 'Paris' }), {})
  assert.match(orderNumber(), /^BT-[2-9A-Z]{4}-[2-9A-Z]{2}$/)
})
