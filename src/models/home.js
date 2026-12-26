import * as THREE from 'three'
import { Kit, ball, box, brass, cloth, cyl, extrude, gloss, lathe, material, matt, outline, ring, steel, tube, wood } from './kit.js'

const HALF = Math.PI / 2

export function armchair(c) {
  const k = new Kit()
  const wool = cloth(c)
  const oak = wood('#b98048')
  k.frame([0, 0.5, 0.04], [-0.08, 0, 0], () => k.add(box(1.0, 0.24, 0.98, 0.1, 5), wool))
  k.frame([0, 0.92, -0.42], [-0.3, 0, 0], () => {
    k.add(box(1.0, 0.94, 0.22, 0.1, 5), wool)
    for (const x of [-0.25, 0.25]) k.add(ball(0.022, 12, 8), oak, [x, 0.12, 0.112])
  })
  for (const s of [-1, 1]) {
    const x = s * 0.6
    k.add(tube([[x, 0, 0.5], [x, 0.4, 0.47], [x, 0.74, 0.45]], 0.036, 20, 12), oak)
    k.add(tube([[x, 0, -0.62], [x, 0.4, -0.5], [x, 0.78, -0.42]], 0.036, 20, 12), oak)
    k.add(extrude(outline([[-0.56, 0], [-0.3, 0.07, 0, 0.04], [0.3, 0, 0.52, 0.05], [0.6, 0.06, 0.6, 0.01], [0.3, -0.04, 0, -0.01], [-0.3, 0.02, -0.56, -0.05]]), 0.12, 0.015), oak, [x, 0.77, -0.02], [0, -HALF, 0])
    k.add(cyl(0.026, 0.026, 1, 12), oak, [x, 0.36, 0], [HALF, 0, 0])
  }
  for (const z of [-0.46, 0.44]) k.add(cyl(0.028, 0.028, 1.2, 12), oak, [0, 0.36, z], [0, 0, HALF])
  return k.bake([1.45, 1.5])
}

function leafGeometry() {
  const s = new THREE.Shape()
  const right = [[0, 0], [0.16, -0.14, 0.33, -0.05], [0.47, 0.06, 0.48, 0.24], [0.35, 0.25], [0.48, 0.29], [0.46, 0.44, 0.4, 0.53], [0.3, 0.45], [0.39, 0.56], [0.29, 0.72, 0.2, 0.78], [0.17, 0.66], [0.15, 0.83], [0.06, 0.95, 0, 1]]
  s.moveTo(0, 0)
  for (const p of right.slice(1)) p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p)
  for (let i = right.length - 1; i > 0; i--) {
    const p = right[i], q = right[i - 1], end = q.length === 2 ? q : q.slice(2)
    p.length === 2 ? s.lineTo(-end[0], end[1]) : s.quadraticCurveTo(-p[0], p[1], -end[0], end[1])
  }
  const g = new THREE.ShapeGeometry(s, 8)
  const P = g.attributes.position
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, Math.abs(x) * 0.28 - y * y * 0.32) }
  g.computeVertexNormals()
  return g
}

export function plant(c) {
  const k = new Kit()
  k.add(lathe([[0, 0], [0.27, 0], [0.3, 0.02], [0.38, 0.5], [0.39, 0.53], [0.35, 0.53], [0.34, 0.46], [0, 0.46]], 48), c === '#c56f48' ? matt(c) : gloss(c))
  k.add(cyl(0.345, 0.345, 0.03, 32), material('#4a3526', { r: 1, bump: 'grain', bumpScale: 4 }), [0, 0.46, 0])
  const greens = ['#2f6b3a', '#3c7d44', '#4d9150'].map((g) => material(g, { r: 0.42, side: THREE.DoubleSide }))
  const leaf = leafGeometry()
  const N = 11
  for (let i = 0; i < N; i++) {
    const a = i * 2.4, up = 0.55 + (i / N) * 0.75, out = 0.52 - (i / N) * 0.3
    const x = Math.sin(a) * out, z = Math.cos(a) * out, y = 0.46 + up
    k.add(tube([[Math.sin(a) * 0.05, 0.45, Math.cos(a) * 0.05], [x * 0.35, 0.46 + up * 0.6, z * 0.35], [x, y, z]], 0.014, 16, 6), material('#5b8a4a', { r: 0.6 }))
    k.frame([x, y, z], [0, a, 0], () => k.add(leaf, greens[i % 3], [0, 0.02, -0.03], [1.2 + (1 - i / N) * 0.5, 0, 0], 0.56 - (i / N) * 0.12))
  }
  return k.bake([1.45, 1.6])
}

export function wateringcan(c) {
  const k = new Kit()
  const paint = material(c, { r: 0.44, coat: 0.3 })
  k.add(lathe([[0, 0], [0.4, 0], [0.42, 0.02], [0.42, 0.05], [0.4, 0.06], [0.37, 0.62], [0.385, 0.64], [0.385, 0.67], [0.35, 0.67], [0.34, 0.2], [0, 0.2]], 56), paint)
  k.add(ring(0.395, 0.014, 56, 8), brass(), [0, 0.67, 0], [HALF, 0, 0])
  k.add(extrude(outline([[-0.38, 0], [-0.38, 0.0, -0.1, 0.1], [0.1, 0.1], [0.1, 0], [-0.38, 0]]), 0.01, 0.002), paint, [0, 0.66, 0])
  k.add(tube([[0.36, 0.14, 0], [0.6, 0.3, 0], [0.8, 0.62, 0], [1.0, 0.86, 0]], 0.05, 40, 14), paint)
  k.frame([1.03, 0.89, 0], [0, 0, -0.85], () => {
    k.add(lathe([[0.05, -0.06], [0.06, 0], [0.15, 0.11], [0.15, 0.14], [0, 0.16]], 36), brass())
    for (let i = 0; i < 19; i++) { const r = i === 0 ? 0 : i < 7 ? 0.05 : 0.105, a = i * (i < 7 ? 1.047 : 0.5236); k.add(cyl(0.008, 0.008, 0.012, 6), matt('#3b2f1c'), [Math.cos(a) * r, 0.152, Math.sin(a) * r]) }
  })
  k.add(tube([[-0.37, 0.18, 0], [-0.66, 0.3, 0], [-0.72, 0.62, 0], [-0.5, 0.98, 0], [-0.1, 1.05, 0], [0.24, 0.9, 0], [0.34, 0.66, 0]], 0.032, 70, 12), paint)
  k.add(tube([[-0.71, 0.55, 0], [-0.64, 0.8, 0], [-0.47, 0.99, 0]], 0.044, 24, 12), wood('#a8703f'))
  k.add(cyl(0.016, 0.016, 0.5, 8), steel(), [0.58, 0.6, 0], [0, 0, 1.25])
  return k.bake([1.8, 1.2])
}

export function birdhouse(c) {
  const k = new Kit()
  const cedar = wood('#c48f5c')
  const front = outline([[-0.36, 0], [0.36, 0], [0.4, 0.78], [0, 1.12], [-0.4, 0.78], [-0.36, 0]])
  k.add(extrude(front, 0.6, 0.02), cedar, [0, 0.06, 0])
  for (let i = 1; i < 4; i++) k.add(box(0.012, 0.78, 0.01, 0.003, 1), wood('#8d5f36'), [-0.36 + i * 0.18, 0.47, 0.302])
  k.add(cyl(0.125, 0.125, 0.02, 36), matt('#1d1712'), [0, 0.68, 0.297], [HALF, 0, 0])
  k.add(ring(0.13, 0.022, 36, 10), brass(), [0, 0.68, 0.305])
  k.add(cyl(0.022, 0.022, 0.2, 12), wood('#8d5f36'), [0, 0.46, 0.38], [HALF, 0, 0]).add(ball(0.03, 14, 10), wood('#8d5f36'), [0, 0.46, 0.48])
  const slope = Math.atan2(0.34, 0.4)
  for (const s of [-1, 1]) k.frame([s * 0.245, 1.0, 0.03], [0, 0, -s * slope], () => {
    for (let i = 0; i < 3; i++) k.add(box(0.24, 0.045, 0.84, 0.012, 2), material(c, { r: 0.6, bump: 'wood', bumpScale: 0.8 }), [s * (-0.19 + i * 0.19), 0.03 - i * 0.012, 0], [0, 0, s * 0.1])
  })
  k.add(box(0.08, 0.06, 0.86, 0.02), material(c, { r: 0.6, bump: 'wood', bumpScale: 0.8 }), [0, 1.23, 0.03])
  k.add(box(0.86, 0.07, 0.74, 0.02), cedar, [0, 0.035, 0.02])
  k.add(tube([[0, 1.24, 0], [-0.05, 1.36, 0], [0, 1.44, 0], [0.05, 1.36, 0], [0, 1.24, 0]], 0.012, 30, 8), steel())
  return k.bake([1.15, 1.45])
}
