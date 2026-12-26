/**
 * The belt is one path measured in metres (s). Negative s is the spiral chute,
 * then come six straight stations joined by bends, then the loading dock.
 * Everything in the hall is placed as: distance along (s), distance towards the customer (n), height (y).
 */
import { DEPARTMENTS } from '../data/departments.js'
import { productsOf } from '../data/products.js'

export const STATION = 15
export const FIRST = 15
export const SPACING = 2.45
/** Share of the customer's travel that the goods make with the belt. */
export const DRIFT = 0.25
export const BELT_W = 1.7
export const TUNNEL = [4, 6.2]

export const stationS = (i) => FIRST + i * STATION
export const DOCK = stationS(DEPARTMENTS.length - 1) + 13.5
export const S_END = DOCK
export const CHUTE = { R: 2.1, turns: 3, pitch: 1.75 }
export const S_MIN = -CHUTE.turns * 2 * Math.PI * CHUTE.R
const S_MAX = DOCK + 30
const DS = 0.1

const HEADING = [0, -0.5, -0.08, 0.42, 0.08, -0.38, -0.38]
const HEIGHT = [1.0, 1.22, 1.0, 1.32, 1.1, 0.95, 0.95]

const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }

/** Value that holds inside a station and eases across the gap to the next one. */
function hold(list, s) {
  const f = (s - FIRST) / STATION
  const i = Math.min(list.length - 2, Math.max(0, Math.floor(f)))
  const flat = 0.37
  return list[i] + (list[i + 1] - list[i]) * smooth((f - i - flat) / (1 - 2 * flat))
}

const samples = (() => {
  const n = Math.round((S_MAX - S_MIN) / DS) + 1
  const a = new Float32Array(n * 4)
  const zero = Math.round(-S_MIN / DS)
  // forward from the foot of the chute
  let x = 0, z = 0
  for (let i = zero; i < n; i++) {
    const s = S_MIN + i * DS
    const h = hold(HEADING, s)
    a.set([x, hold(HEIGHT, s), z, h], i * 4)
    x += Math.cos(h) * DS
    z += Math.sin(h) * DS
  }
  // back up the spiral
  const slope = CHUTE.pitch / (2 * Math.PI * CHUTE.R)
  for (let i = zero - 1; i >= 0; i--) {
    const s = S_MIN + i * DS
    const t = s / CHUTE.R
    const climb = -s < 3 ? ((s * s) / 6) * slope : (-s - 1.5) * slope
    a.set([Math.sin(t) * CHUTE.R, HEIGHT[0] + climb, -CHUTE.R + Math.cos(t) * CHUTE.R, -t], i * 4)
  }
  return a
})()

/** Writes { x, y, z, h } for a point s metres along, n metres out, y metres above the belt (or the floor). */
export function at(s, n = 0, y = 0, floor = false, out = {}) {
  // the floor plan runs straight on where the chute climbs away from it
  if (floor && s < 0) { out.x = s; out.z = n; out.y = y; out.h = 0; return out }
  const f = Math.min(samples.length / 4 - 1.001, Math.max(0, (s - S_MIN) / DS))
  const i = Math.floor(f), t = f - i, a = i * 4, b = a + 4
  const mix = (k) => samples[a + k] + (samples[b + k] - samples[a + k]) * t
  const h = mix(3)
  out.x = mix(0) - Math.sin(h) * n
  out.z = mix(2) + Math.cos(h) * n
  out.y = (floor ? 0 : mix(1)) + y
  out.h = h
  return out
}

/** Slots: where each product sits on the belt when the belt has not moved. */
export const SLOT = {}
DEPARTMENTS.forEach((d, i) => {
  const list = productsOf(d.id)
  list.forEach((p, j) => {
    const local = (j - (list.length - 1) / 2) * SPACING
    SLOT[p.id] = { s: stationS(i) * (1 - DRIFT) + local, stop: stationS(i) + local / (1 - DRIFT), dept: i }
  })
})

export const beltOffset = (cam) => DRIFT * cam
export const productS = (id, cam) => SLOT[id].s + beltOffset(cam)
/** Customer position that brings a product to the middle of the view. */
export const stopFor = (id) => SLOT[id].stop
export const deptAt = (cam) => {
  const i = Math.floor((cam - (FIRST - STATION / 2)) / STATION)
  return i < 0 || i >= DEPARTMENTS.length ? -1 : i
}
