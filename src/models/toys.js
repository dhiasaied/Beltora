import { Kit, ball, box, brass, cyl, lathe, material, matt, ring, steel, wood } from './kit.js'

const HALF = Math.PI / 2
const paint = (c) => material(c, { r: 0.42, coat: 0.35 })

export function train(c) {
  const k = new Kit()
  const beech = wood('#dcb07a')
  const wheel = (x, z, r) => { k.add(lathe([[0, -0.04], [r - 0.02, -0.04], [r, -0.02], [r, 0.02], [r - 0.02, 0.04], [r - 0.05, 0.03], [r - 0.07, 0.045], [0, 0.045]], 36), paint('#e8b33a'), [x, r, z], [Math.sign(z) * HALF, 0, 0]); k.add(ball(0.03, 12, 8), beech, [x, r, z + Math.sign(z) * 0.05]) }
  k.add(box(0.95, 0.12, 0.44, 0.03), beech, [0.42, 0.24, 0])
  k.add(cyl(0.2, 0.2, 0.62, 40), paint(c), [0.55, 0.49, 0], [0, 0, HALF])
  k.add(cyl(0.205, 0.205, 0.05, 40), paint('#e8b33a'), [0.68, 0.49, 0], [0, 0, HALF])
  k.add(lathe([[0, 0], [0.16, 0], [0.2, -0.03]], 36), beech, [0.88, 0.49, 0], [0, 0, -HALF])
  k.add(ball(0.04, 16, 12), matt('#f7edcf'), [0.89, 0.49, 0])
  k.add(lathe([[0, 0], [0.07, 0], [0.07, 0.16], [0.12, 0.28], [0.12, 0.31], [0, 0.31]], 32), paint('#2b4a59'), [0.72, 0.66, 0])
  k.add(lathe([[0, 0], [0.075, 0], [0.07, 0.06], [0, 0.1]], 24), brass(), [0.48, 0.68, 0])
  k.add(box(0.34, 0.12, 0.42, 0.03), paint(c), [0.12, 0.36, 0])
  for (const x of [0, 0.24]) for (const z of [-0.17, 0.17]) k.add(box(0.07, 0.36, 0.07, 0.02), paint(c), [x, 0.58, z])
  k.add(box(0.46, 0.07, 0.52, 0.03), paint('#2b4a59'), [0.12, 0.79, 0])
  for (const [x, r] of [[0.12, 0.16], [0.45, 0.12], [0.74, 0.12]]) for (const z of [-0.25, 0.25]) wheel(x, z, r)
  k.add(cyl(0.02, 0.02, 0.18, 10), steel(), [-0.12, 0.24, 0], [0, 0, HALF])
  // wagon with blocks
  k.add(box(0.78, 0.1, 0.44, 0.03), beech, [-0.6, 0.24, 0])
  for (const z of [-0.2, 0.2]) k.add(box(0.78, 0.16, 0.04, 0.015), paint('#2f74b5'), [-0.6, 0.36, z])
  for (const x of [-0.97, -0.23]) k.add(box(0.04, 0.16, 0.44, 0.015), paint('#2f74b5'), [x, 0.36, 0])
  k.add(box(0.19, 0.19, 0.19, 0.02), paint('#e8b33a'), [-0.83, 0.42, 0.04], [0, 0.2, 0]).add(cyl(0.1, 0.1, 0.2, 28), paint('#4b8a4f'), [-0.6, 0.43, -0.03]).add(box(0.18, 0.18, 0.18, 0.02), paint('#cf3a28'), [-0.37, 0.42, 0.03], [0, -0.3, 0]).add(ball(0.1, 24, 16), beech, [-0.6, 0.62, 0])
  for (const x of [-0.82, -0.38]) for (const z of [-0.25, 0.25]) wheel(x, z, 0.12)
  return k.bake([1.95, 1.1])
}

export function rings(c) {
  const sets = { '#e2502d': ['#e2502d', '#f0953a', '#f1c550', '#5aa469', '#3a86b8', '#6b5aa8'], '#e8a798': ['#e8a798', '#efc8a4', '#efe0b0', '#b8cfae', '#a9c6d6', '#bdb2d2'], '#2b7f95': ['#14485a', '#2b7f95', '#59a9b5', '#96cbc9', '#cfe3d8', '#f0e6cd'] }
  const k = new Kit()
  const beech = wood('#dcb07a')
  k.add(lathe([[0, 0], [0.5, 0], [0.54, 0.03], [0.54, 0.08], [0.5, 0.11], [0, 0.11]], 56), beech)
  k.add(cyl(0.07, 0.07, 1.2, 24), beech, [0, 0.65, 0])
  let y = 0.11
  sets[c].forEach((col, i) => { const R = 0.36 - i * 0.034, r = 0.105 - i * 0.004; y += r; k.add(ring(R, r, 56, 20), paint(col), [0, y, 0], [HALF, 0, 0]); y += r * 0.96 })
  k.add(ball(0.13, 28, 20), beech, [0, y + 0.1, 0])
  return k.bake([1.2, 1.45])
}

export function robot(c) {
  const k = new Kit()
  const tin = material(c, { m: 0.45, r: 0.36 })
  const s = steel()
  const red = paint('#d8432b')
  k.add(box(0.72, 0.68, 0.46, 0.05), tin, [0, 0.82, 0])
  k.add(box(0.5, 0.36, 0.03, 0.03), material('#efe5cb', { r: 0.5 }), [0, 0.85, 0.235])
  for (const [x, col] of [[-0.14, '#d8432b'], [0, '#efb02e'], [0.14, '#2f74b5']]) k.add(cyl(0.045, 0.045, 0.03, 20), paint(col), [x, 0.77, 0.255], [HALF, 0, 0])
  k.add(ring(0.075, 0.012, 28, 8, Math.PI), s, [-0.11, 0.91, 0.252]).add(box(0.012, 0.07, 0.01, 0.003, 1), red, [-0.095, 0.94, 0.254], [0, 0, -0.4])
  for (let i = 0; i < 4; i++) k.add(box(0.15, 0.014, 0.01, 0.003, 1), matt('#2a3438'), [0.13, 0.9 + i * 0.03, 0.253])
  k.add(cyl(0.12, 0.14, 0.09, 28), s, [0, 1.2, 0])
  k.add(box(0.52, 0.42, 0.4, 0.05), tin, [0, 1.45, 0])
  for (const x of [-0.12, 0.12]) k.add(cyl(0.085, 0.085, 0.04, 28), s, [x, 1.5, 0.21], [HALF, 0, 0]).add(ball(0.06, 20, 14), material('#ffe08a', { glow: 0.6, r: 0.2 }), [x, 1.5, 0.225], [], [1, 1, 0.5])
  k.add(box(0.26, 0.07, 0.02, 0.01), matt('#2a3438'), [0, 1.33, 0.2])
  for (let i = -2; i < 3; i++) k.add(box(0.014, 0.07, 0.01, 0.003, 1), s, [i * 0.045, 1.33, 0.213])
  for (const x of [-1, 1]) {
    k.add(cyl(0.07, 0.07, 0.06, 24), red, [x * 0.29, 1.46, 0], [0, 0, HALF])
    k.add(cyl(0.1, 0.1, 0.09, 24), s, [x * 0.39, 1.04, 0], [0, 0, HALF])
    k.add(box(0.13, 0.44, 0.17, 0.04), tin, [x * 0.48, 0.85, 0.02], [-0.12, 0, x * 0.08])
    k.add(ring(0.075, 0.03, 24, 10, Math.PI * 1.5), red, [x * 0.5, 0.56, 0.05], [0, HALF, Math.PI * 0.75 - HALF])
    k.add(box(0.25, 0.34, 0.27, 0.03), tin, [x * 0.19, 0.32, 0])
    k.add(box(0.3, 0.15, 0.48, 0.05), red, [x * 0.19, 0.075, 0.06])
  }
  k.add(cyl(0.012, 0.012, 0.2, 8), s, [0, 1.75, 0]).add(ball(0.045, 16, 12), red, [0, 1.87, 0])
  k.add(cyl(0.02, 0.02, 0.16, 10), brass(), [0, 0.85, -0.3], [HALF, 0, 0])
  for (const x of [-1, 1]) k.add(ring(0.07, 0.022, 24, 8), brass(), [x * 0.08, 0.85, -0.38])
  return k.bake([1.2, 1.5])
}

export function cube(c) {
  const k = new Kit()
  const body = material(c, { r: 0.4 })
  const col = ['#d23b2a', '#ef8a2c', '#f5f3ea', '#f2c431', '#2f8f57', '#2d6bb0'].map((x) => material(x, { r: 0.32 }))
  // fixed scramble, one digit per sticker
  const mix = '204153320415512034041325253104430512312540051423120354'
  let n = 0
  const u = 0.34
  k.frame([0, 0, 0], [0, 0.55, 0], () => {
    for (let y = 0; y < 3; y++) k.frame([0, u * (y + 0.5), 0], [0, y === 2 ? 0.42 : 0, 0], () => {
      for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) {
        k.add(box(u * 0.985, u * 0.985, u * 0.985, 0.035, 2), body, [x * u, 0, z * u])
        const st = (p, r) => k.add(box(u * 0.82, u * 0.82, 0.012, 0.006, 1), col[+mix[n++ % 54]], p, r)
        const o = u / 2 - 0.002
        if (x) st([x * (u + o), 0, z * u], [0, HALF, 0])
        if (z) st([x * u, 0, z * (u + o)], [0, 0, 0])
        if (y === 2) st([x * u, o, z * u], [HALF, 0, 0])
      }
    })
  })
  return k.bake([1.3, 1.05])
}

