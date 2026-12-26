import * as THREE from 'three'
import { Kit, ball, box, cyl, extrude, gloss, lathe, material, matt, ring, rubber, steel, tube, wood } from './kit.js'

const HALF = Math.PI / 2

export function basketball(c) {
  const k = new Kit()
  const R = 0.6
  k.frame([0, R + 0.08, 0], [0.35, 0.5, 0.22], () => {
    k.add(ball(R, 64, 44), material(c, { r: 0.68, bump: 'pebble', bumpScale: 1.2 }))
    const line = rubber('#1d1a18')
    for (const r of [[0, 0, 0], [HALF, 0, 0]]) k.add(ring(R + 0.001, 0.011, 80, 8), line, [], r)
    // the two curved seams
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; const v = new THREE.Vector3(s * (0.62 + 0.2 * Math.cos(2 * a)), Math.cos(a) * 0.78, Math.sin(a) * 0.78).normalize().multiplyScalar(R + 0.001); return v.toArray() })
      k.add(tube(pts, 0.011, 140, 8, true), line)
    }
  })
  k.add(ring(0.3, 0.035, 48, 10), wood('#b98048'), [0, 0.035, 0], [HALF, 0, 0])
  return k.bake([1.25, 1.3])
}

export function kettlebell(c) {
  const k = new Kit()
  const iron = material('#33373a', { r: 0.62, m: 0.35, bump: 'grain', bumpScale: 0.6 })
  k.add(lathe([[0, 0], [0.3, 0], [0.34, 0.02], [0.46, 0.18], [0.5, 0.4], [0.45, 0.62], [0.3, 0.79], [0.14, 0.86], [0, 0.87]], 56, 60), iron)
  k.add(tube([[-0.24, 0.72, 0], [-0.37, 0.95, 0], [-0.35, 1.18, 0], [-0.2, 1.28, 0], [0.2, 1.28, 0], [0.35, 1.18, 0], [0.37, 0.95, 0], [0.24, 0.72, 0]], 0.075, 80, 18), iron)
  for (const s of [-1, 1]) k.add(cyl(0.083, 0.083, 0.09, 28), gloss(c), [s * 0.368, 1.02, 0], [0, 0, s * 0.06])
  k.add(cyl(0.2, 0.2, 0.02, 40), gloss(c), [0, 0.42, 0.492], [HALF, 0, 0]).add(cyl(0.16, 0.16, 0.022, 40), iron, [0, 0.42, 0.494], [HALF, 0, 0])
  // the figure 12, cast in relief
  k.add(box(0.03, 0.16, 0.02, 0.006, 1), gloss(c), [-0.06, 0.42, 0.51])
  for (const [x, y, w, h] of [[0.04, 0.49, 0.1, 0.026], [0.077, 0.458, 0.026, 0.07], [0.04, 0.42, 0.1, 0.026], [0.003, 0.385, 0.026, 0.07], [0.04, 0.353, 0.1, 0.026]]) k.add(box(w, h, 0.02, 0.006, 1), gloss(c), [x, y, 0.51])
  return k.bake([1.1, 1.35])
}

export function skateboard(c) {
  const k = new Kit()
  const L = 2, W = 0.5
  // deck: a rounded plank bent up at both ends
  const shape = new THREE.Shape()
  const r = W / 2
  shape.moveTo(-L / 2 + r, -r); shape.lineTo(L / 2 - r, -r); shape.absarc(L / 2 - r, 0, r, -HALF, HALF); shape.lineTo(-L / 2 + r, r); shape.absarc(-L / 2 + r, 0, r, HALF, HALF * 3)
  const bend = (geometry) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry, P = g.attributes.position
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), o = Math.max(0, Math.abs(x) - 0.62); P.setY(i, P.getY(i) + o * o * 1.25 + (z * z) * 0.25) }
    g.computeVertexNormals()
    return g
  }
  const layer = (y, h, mat, inset = 0) => {
    const s = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 20 })
    s.rotateX(-HALF)
    // cut the long flat sides so they can follow the bend
    const cut = subdivide(s)
    cut.scale(1 - inset, 1, 1 - inset * 2)
    cut.translate(0, y, 0)
    k.add(bend(cut), mat, [0, 0.27, 0])
  }
  layer(0, 0.024, gloss(c))
  layer(0.024, 0.024, wood('#e0b47c'))
  layer(0.048, 0.008, material('#2b2d2e', { r: 1, bump: 'grain', bumpScale: 2 }), 0.004)
  for (const x of [-0.24, -0.1, 0.1, 0.24]) k.add(box(Math.abs(x) > 0.2 ? 0.1 : 0.05, 0.01, 0.42, 0.004, 1), gloss('#f6eedb'), [x, 0.268, 0])
  for (const x of [-0.52, 0.52]) {
    k.add(box(0.26, 0.03, 0.2, 0.01), matt('#222425'), [x, 0.256, 0])
    k.add(lathe([[0, 0], [0.05, 0], [0.09, 0.09], [0, 0.09]], 20), steel(), [x, 0.16, 0])
    k.add(cyl(0.03, 0.03, 0.44, 14), steel(), [x, 0.13, 0], [HALF, 0, 0])
    k.add(box(0.1, 0.07, 0.3, 0.03), steel('#aab0b3', 0.35), [x, 0.14, 0])
    for (const z of [-0.23, 0.23]) k.add(lathe([[0.03, -0.075], [0.1, -0.075], [0.125, -0.05], [0.125, 0.05], [0.1, 0.075], [0.03, 0.075]], 36), material('#f3ecd9', { r: 0.45 }), [x, 0.125, z], [HALF, 0, 0]).add(cyl(0.04, 0.04, 0.156, 16), steel(), [x, 0.125, z], [HALF, 0, 0])
    for (const dx of [-0.08, 0.08]) for (const z of [-0.06, 0.06]) k.add(cyl(0.013, 0.013, 0.012, 8), steel(), [x + dx, 0.336, z])
  }
  const b = new Kit()
  b.parts = k.parts
  const turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.2, 0.2, 0))
  for (const p of b.parts) p.m.premultiply(turn)
  return b.bake([1.9, 1])
}

/** Splits long triangles until no edge is longer than 0.12 in x. */
function subdivide(g) {
  let tris = []
  const P = (g.index ? g.toNonIndexed() : g).attributes.position
  for (let i = 0; i < P.count; i += 3) tris.push([0, 1, 2].map((n) => new THREE.Vector3().fromBufferAttribute(P, i + n)))
  for (let guard = 0; guard < 6; guard++) {
    const next = []
    let split = false
    for (const [a, b, c] of tris) {
      const e = [[a, b, c], [b, c, a], [c, a, b]].sort((p, q) => q[0].distanceToSquared(q[1]) - p[0].distanceToSquared(p[1]))[0]
      if (e[0].distanceTo(e[1]) > 0.16) { const m = e[0].clone().lerp(e[1], 0.5); next.push([e[0], m, e[2]], [m, e[1], e[2]]); split = true } else next.push([a, b, c])
    }
    tris = next
    if (!split) break
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat().flatMap((v) => v.toArray()), 3))
  out.setAttribute('uv', new THREE.Float32BufferAttribute(tris.flat().flatMap((v) => [v.x, v.z]), 2))
  out.computeVertexNormals()
  return out
}

export function lantern(c) {
  const k = new Kit()
  const paint = gloss(c)
  k.add(lathe([[0, 0], [0.36, 0], [0.38, 0.03], [0.37, 0.12], [0.3, 0.2], [0.27, 0.28], [0, 0.28]], 48), paint)
  k.add(cyl(0.06, 0.06, 0.05, 24), steel(), [0, 0.13, 0.36], [HALF, 0, 0])
  k.add(lathe([[0.2, 0.28], [0.27, 0.36], [0.29, 0.5], [0.27, 0.66], [0.2, 0.75]], 48, 24), material('#ffe2a0', { r: 0.22, glow: 0.75 }))
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.frame([0, 0, 0], [0, a, 0], () => k.add(tube([[0.25, 0.28, 0], [0.32, 0.38, 0], [0.335, 0.52, 0], [0.32, 0.66, 0], [0.24, 0.77, 0]], 0.011, 24, 6), steel())) }
  k.add(ring(0.33, 0.011, 48, 6), steel(), [0, 0.52, 0], [HALF, 0, 0])
  k.add(lathe([[0, 0.98], [0.1, 0.97], [0.14, 0.9], [0.3, 0.83], [0.32, 0.79], [0.3, 0.76], [0, 0.76]], 48), paint)
  k.add(cyl(0.1, 0.1, 0.05, 28), steel(), [0, 1.0, 0])
  k.add(tube([[-0.31, 0.8, 0], [-0.4, 0.98, 0], [-0.3, 1.24, 0], [0, 1.35, 0], [0.3, 1.24, 0], [0.4, 0.98, 0], [0.31, 0.8, 0]], 0.014, 60, 8), steel())
  k.add(tube([[-0.12, 1.335, 0], [0, 1.352, 0], [0.12, 1.335, 0]], 0.034, 12, 12), wood('#b98048'))
  return k.bake([1.1, 1.45])
}
