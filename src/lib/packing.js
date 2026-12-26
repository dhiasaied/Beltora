/** Where things go in the carton: three columns, two rows, up to three layers. */
export const COLS = 3
export const ROWS = 2
export const LAYERS = 3
export const SLOTS = COLS * ROWS * LAYERS
export const INNER = { w: 1.32, d: 0.88 }
export const CELL = { w: INNER.w / COLS, d: INNER.d / ROWS, h: 0.36 }

/** One entry per article shown, oldest at the bottom. Extra articles stay in the list only. */
export function pack(lines) {
  const out = []
  for (const l of lines) for (let n = 0; n < l.qty && out.length < SLOTS; n++) out.push({ id: l.id, colour: l.colour, n })
  return out.map((it, i) => ({ ...it, key: `${it.id}|${it.colour}|${it.n}`, slot: i, at: slotAt(i) }))
}

export function slotAt(i) {
  const c = i % COLS
  const r = Math.floor(i / COLS) % ROWS
  const layer = Math.floor(i / (COLS * ROWS))
  return [(c - (COLS - 1) / 2) * CELL.w, layer * CELL.h, (r - (ROWS - 1) / 2) * CELL.d]
}

/** Carton height that covers the layers in use. */
export const cartonHeight = (count) => 0.42 + (Math.max(1, Math.ceil(Math.min(count, SLOTS) / (COLS * ROWS))) - 1) * CELL.h

/** Scale that fits a model of the given size into one cell. */
export const fitScale = (size) => Math.min((CELL.w * 0.9) / size.x, (CELL.d * 0.9) / size.z, (CELL.h * 1.05) / size.y)
