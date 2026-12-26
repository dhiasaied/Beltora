import { PRODUCTS, productById } from '../data/products.js'

export const DEALS_PER_DAY = 4
export const DEAL_RATE = 0.2

/** Local calendar day as YYYY-MM-DD. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function seeded(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/** Four products a day, each from a different department. Same day, same deals, for everyone. */
export function dealsFor(day = dayKey()) {
  const rnd = seeded(day)
  const pool = PRODUCTS.map((p) => ({ p, r: rnd() })).sort((a, b) => a.r - b.r)
  const seen = new Set()
  const ids = []
  for (const { p } of pool) {
    if (seen.has(p.dept)) continue
    seen.add(p.dept)
    ids.push(p.id)
    if (ids.length === DEALS_PER_DAY) break
  }
  return ids
}

/** Price in cents after today's deal, rounded down to a whole ten cents. */
export function priceOf(id, day = dayKey()) {
  const full = productById[id].price
  if (!dealsFor(day).includes(id)) return { now: full, was: null }
  return { now: Math.floor((full * (1 - DEAL_RATE)) / 10) * 10, was: full }
}
