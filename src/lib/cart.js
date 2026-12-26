import { productById } from '../data/products.js'
import { priceOf } from './deals.js'
import { shippingPrice } from './delivery.js'

export const MAX_QTY = 9
export const keyOf = (id, colour) => `${id}|${colour}`

/** Lines are { id, colour, qty }. Every function returns a new list. */
export function addLine(lines, id, colour, qty = 1) {
  const k = keyOf(id, colour)
  if (!lines.some((l) => keyOf(l.id, l.colour) === k)) return [...lines, { id, colour, qty: Math.min(MAX_QTY, qty) }]
  return lines.map((l) => (keyOf(l.id, l.colour) === k ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
}

export function setQty(lines, key, qty) {
  if (qty < 1) return lines.filter((l) => keyOf(l.id, l.colour) !== key)
  return lines.map((l) => (keyOf(l.id, l.colour) === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))
}

export const countOf = (lines) => lines.reduce((n, l) => n + l.qty, 0)

export function totals(lines, speed = 'standard', day) {
  const goods = lines.reduce((n, l) => n + priceOf(l.id, day).now * l.qty, 0)
  const kg = lines.reduce((n, l) => n + productById[l.id].kg * l.qty, 0)
  const shipping = lines.length ? shippingPrice(speed, goods, kg) : 0
  return { goods, kg, shipping, total: goods + shipping }
}

/** Drops anything a stored cart holds that the catalogue no longer knows. */
export function sanitize(lines) {
  if (!Array.isArray(lines)) return []
  return lines
    .filter((l) => l && Object.hasOwn(productById, l.id) && productById[l.id].colours.some((c) => c[0] === l.colour) && Number.isInteger(l.qty) && l.qty > 0)
    .map((l) => ({ id: l.id, colour: l.colour, qty: Math.min(MAX_QTY, l.qty) }))
}
