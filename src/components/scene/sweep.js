import * as THREE from 'three'
import { at } from '../../lib/path.js'

/** Sweeps an outline of [n, y] points along the belt path. Edges stay hard. u runs along s, v across. */
export function sweep(profile, s0, s1, { step = 0.25, floor = false, close = false, caps = false } = {}) {
  const n = Math.max(1, Math.ceil((s1 - s0) / step))
  const pts = close ? [...profile, profile[0]] : profile
  const pos = [], uv = [], idx = []
  const q = {}
  for (let e = 0; e < pts.length - 1; e++) {
    const base = pos.length / 3
    for (let i = 0; i <= n; i++) {
      const s = s0 + ((s1 - s0) * i) / n
      for (const [k, p] of [[0, pts[e]], [1, pts[e + 1]]]) { at(s, p[0], p[1], floor, q); pos.push(q.x, q.y, q.z); uv.push(s, k) }
      if (i < n) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
    }
  }
  if (caps) for (const [s, dir] of [[s0, 1], [s1, 0]]) {
    const base = pos.length / 3
    for (const p of profile) { at(s, p[0], p[1], floor, q); pos.push(q.x, q.y, q.z); uv.push(0, 0) }
    for (let i = 1; i < profile.length - 1; i++) dir ? idx.push(base, base + i + 1, base + i) : idx.push(base, base + i, base + i + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const m = new THREE.Matrix4(), p = new THREE.Vector3(), r = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Vector3(), o = {}
/** Matrix of an object standing at (s, n, y), facing the customer. */
export function placeMatrix({ s, n = 0, y = 0, floor = true, turn = 0, scale = 1 }) {
  at(s, n, y, floor, o)
  p.set(o.x, o.y, o.z)
  r.setFromEuler(e.set(0, -o.h + turn, 0))
  Array.isArray(scale) ? k.set(...scale) : k.setScalar(scale)
  return m.compose(p, r, k)
}

export const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
