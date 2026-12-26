import { PRODUCTS } from '../data/products.js'
import { departmentById } from '../data/departments.js'

const clean = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim()
const tokens = (s) => clean(s).split(/\s+/).filter(Boolean)

/** True when a and b differ by at most one edit or one swap of neighbours. */
export function near(a, b) {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.slice(i + 1) === b.slice(i + 1)) return true
  if (a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)) return true
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
}

const INDEX = PRODUCTS.map((p) => ({
  p,
  name: tokens(p.name),
  extra: [...tokens(p.words), ...tokens(departmentById[p.dept].name)],
  body: [...tokens(p.material), ...p.colours.flatMap((c) => tokens(c[0]))]
}))

function scoreToken(t, row) {
  if (row.name.includes(t)) return 10
  if (row.name.some((w) => w.startsWith(t))) return 8
  if (row.extra.includes(t)) return 6
  if (t.length > 1 && row.extra.some((w) => w.startsWith(t))) return 5
  if (t.length > 2 && row.body.some((w) => w.startsWith(t))) return 3
  if (t.length > 3 && [...row.name, ...row.extra].some((w) => near(t, w) || near(t, w.slice(0, t.length)))) return 2
  return 0
}

/** Every word must match something. Best match first. */
export function search(query, dept = 'all') {
  const words = tokens(query)
  const rows = INDEX.filter((r) => dept === 'all' || r.p.dept === dept)
  if (!words.length) return rows.map((r) => r.p)
  return rows
    .map((r) => {
      const s = words.map((w) => scoreToken(w, r))
      return { p: r.p, s: s.includes(0) ? 0 : s.reduce((a, b) => a + b, 0) }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p)
}

export const SORTS = { match: 'Best match', low: 'Price, low to high', high: 'Price, high to low', name: 'Name' }

/** The All goods page: query, department, price ceiling, deals only, order. */
export function browse({ q = '', dept = 'all', max = null, deals = false, sort = 'match' }, price) {
  let list = search(q, dept)
  if (max != null) list = list.filter((p) => price(p.id).now <= max)
  if (deals) list = list.filter((p) => price(p.id).was != null)
  if (sort === 'low') list = [...list].sort((a, b) => price(a.id).now - price(b.id).now)
  if (sort === 'high') list = [...list].sort((a, b) => price(b.id).now - price(a.id).now)
  if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  return list
}
