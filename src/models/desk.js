import { Kit, ball, box, brass, cloth, cyl, extrude, gloss, lathe, material, matt, outline, plane, ring, rubber, steel, tube } from './kit.js'
import { drawn, FONT } from './textures.js'

const HALF = Math.PI / 2

function book(k, w, h, d, cloth_, title, ink) {
  const cover = cloth(cloth_)
  const pages = matt('#efe7d3')
  k.add(box(w - 0.05, h - 0.05, d - 0.04, 0.005, 1), pages, [0, h / 2, -0.03])
  for (const y of [0.0125, h - 0.0125]) k.add(box(w, 0.025, d, 0.008, 1), cover, [0, y, 0])
  k.add(extrude(outline([[-0.02, 0], [0.03, h / 2, -0.02, h], [-0.05, h], [-0.05, 0]]), w, 0.004), cover, [0, 0, d / 2 + 0.015], [0, -HALF, 0])
  const t = drawn(`spine-${title}`, 1024, 128, (g) => { g.fillStyle = ink; g.font = `700 74px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(title, 512, 68); g.fillRect(24, 14, 10, 100); g.fillRect(990, 14, 10, 100); g.fillRect(44, 14, 4, 100); g.fillRect(976, 14, 4, 100) })
  const m = material('#ffffff', { map: t, r: 0.5, key: 'foil' }); m.transparent = true
  k.add(plane(w * 0.94, h * 0.62), m, [0, h / 2, d / 2 + 0.037])
}

export function books(c) {
  const k = new Kit()
  book(k, 1.5, 0.27, 1.05, '#2c3a40', 'A VERY LONG WINTER', '#e9cf8a')
  k.frame([0.05, 0.27, -0.02], [0, 0.12, 0], () => book(k, 1.42, 0.23, 1.0, '#e4d6b8', 'THE NIGHT BELT', '#7a2f1c'))
  k.frame([-0.04, 0.5, 0], [0, -0.09, 0], () => {
    book(k, 1.38, 0.3, 0.98, c, 'HARBOUR TOWN', '#f6e3ae')
    const art = drawn('cover-harbour', 512, 380, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#f6e3ae'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40)
      g.beginPath(); g.arc(360, 130, 44, 0, 7); g.fill()
      for (let i = 0; i < 5; i++) { g.beginPath(); for (let x = 50; x <= w - 50; x += 6) g.lineTo(x, 240 + i * 24 + Math.sin(x / 22 + i) * 7); g.stroke() }
      g.fillRect(120, 110, 34, 116); g.beginPath(); g.moveTo(108, 112); g.lineTo(137, 78); g.lineTo(166, 112); g.fill()
    })
    const m = material('#ffffff', { map: art, r: 0.5, key: 'foil' }); m.transparent = true
    k.add(plane(1.2, 0.86), m, [0, 0.3025, 0], [-HALF, 0, 0])
  })
  return k.bake([1.55, 1.1])
}

export function lamp(c) {
  const k = new Kit()
  const paint = gloss(c)
  k.add(lathe([[0, 0], [0.34, 0], [0.36, 0.02], [0.35, 0.06], [0.1, 0.09], [0.05, 0.12], [0, 0.12]], 48), paint, [-0.3, 0, 0])
  const A = [-0.3, 0.16], B = [-0.62, 0.82], C = [0.12, 1.36]
  const rod = (p, q, r, z, m) => { const dx = q[0] - p[0], dy = q[1] - p[1]; k.add(cyl(r, r, Math.hypot(dx, dy), 12), m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z], [0, 0, Math.atan2(dy, dx) - HALF]) }
  for (const z of [-0.045, 0.045]) { rod(A, B, 0.018, z, paint); rod(B, C, 0.018, z, paint) }
  for (const p of [A, B, C]) k.add(cyl(0.05, 0.05, 0.14, 24), brass(), [...p, 0], [HALF, 0, 0])
  // springs
  const spring = (p, q) => { const n = 90; const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * 18 * Math.PI * 2; return [p[0] + (q[0] - p[0]) * t + Math.cos(a) * 0.024, p[1] + (q[1] - p[1]) * t, Math.sin(a) * 0.024] }); k.add(tube(pts, 0.006, 360, 5), steel()) }
  spring([-0.34, 0.24], [-0.49, 0.55]); spring([-0.5, 0.91], [-0.2, 1.13])
  k.frame([0.16, 1.34, 0], [0, 0, 0.5], () => {
    k.add(lathe([[0.075, 0.1], [0.085, 0.02], [0.13, -0.05], [0.24, -0.2], [0.3, -0.36], [0.31, -0.38], [0.3, -0.375], [0.23, -0.2], [0.12, -0.06], [0, -0.03]], 48), paint)
    k.add(cyl(0.06, 0.075, 0.08, 24), brass(), [0, 0.13, 0])
    k.add(ball(0.11, 24, 16), material('#fff0c4', { glow: 1.5 }), [0, -0.24, 0])
  })
  return k.bake([1.35, 1.5])
}

export function typewriter(c) {
  const k = new Kit()
  const paint = gloss(c)
  const dark = matt('#25292b')
  const side = outline([[-0.62, 0], [0.62, 0], [0.7, 0, 0.7, 0.08], [0.7, 0.16], [0.62, 0.19], [0.08, 0.36], [0.02, 0.52, -0.12, 0.54], [-0.5, 0.56], [-0.66, 0.54, -0.66, 0.36], [-0.68, 0.06, -0.62, 0]])
  k.add(extrude(side, 1.5, 0.05), paint, [0, 0.05, 0], [0, -HALF, 0])
  k.add(box(1.24, 0.03, 0.5, 0.02), dark, [0, 0.392, 0.37], [0.31, 0, 0])
  for (let r = 0; r < 4; r++) for (let i = 0; i < 11 - (r === 3 ? 1 : 0); i++) {
    const x = (i - 5 + (r % 2) * 0.5) * 0.107, z = 0.2 + r * 0.115, y = 0.505 - r * 0.036
    if (Math.abs(x) > 0.58) continue
    k.add(cyl(0.041, 0.041, 0.03, 18), matt('#f1ead8'), [x, y, z], [0.25, 0, 0]).add(cyl(0.012, 0.012, 0.08, 6), steel(), [x, y - 0.05, z])
  }
  k.add(box(0.62, 0.035, 0.07, 0.015), matt('#f1ead8'), [0, 0.345, 0.655], [0.25, 0, 0])
  k.add(box(0.44, 0.05, 0.22, 0.03), dark, [0, 0.63, 0.0])
  // carriage
  k.add(cyl(0.1, 0.1, 1.5, 36), rubber('#1c1e1f'), [0, 0.74, -0.3], [0, 0, HALF])
  k.add(box(1.62, 0.09, 0.2, 0.03), steel(), [0, 0.64, -0.34])
  for (const s of [-1, 1]) k.add(cyl(0.075, 0.075, 0.09, 24), dark, [s * 0.85, 0.74, -0.3], [0, 0, HALF])
  k.add(tube([[-0.78, 0.8, -0.22], [-0.88, 0.86, -0.08], [-0.92, 0.88, 0.1]], 0.018, 20, 8), steel())
  const letter = drawn('letter', 512, 512, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#33302c'; g.font = '30px "Courier New", monospace'; ['Dear Nour,', '', 'The parcel came today.', 'The box was bigger than', 'the table. We kept the', 'box as well.'].forEach((t, i) => g.fillText(t, 46, 90 + i * 48)) })
  k.add(box(0.92, 0.72, 0.008, 0.003, 1), matt('#fbf8f0'), [0, 1.1, -0.37], [-0.1, 0, 0])
  k.add(plane(0.9, 0.7), material('#ffffff', { map: letter, r: 0.9 }), [0, 1.1, -0.364], [-0.1, 0, 0])
  k.add(cyl(0.02, 0.02, 1.1, 10), steel(), [0, 0.86, -0.22], [0, 0, HALF])
  for (const x of [-0.6, 0.6]) for (const z of [-0.5, 0.5]) k.add(cyl(0.05, 0.06, 0.06, 16), rubber(), [x, 0.03, z])
  return k.bake([1.75, 1.35])
}

export function clock(c) {
  const k = new Kit()
  k.add(box(1.5, 0.86, 0.6, 0.2, 6), gloss(c), [0, 0.52, 0])
  k.add(box(1.26, 0.62, 0.04, 0.1, 4), matt('#17191a'), [0, 0.52, 0.29])
  ;[['10', -0.31], ['24', 0.31]].forEach(([n, x]) => {
    const t = drawn(`flap-${n}`, 256, 256, (g) => { g.fillStyle = '#242728'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f5f0e2'; g.font = `700 210px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 140) })
    k.add(box(0.54, 0.5, 0.03, 0.03), matt('#242728'), [x, 0.52, 0.305])
    k.add(plane(0.5, 0.48), material('#ffffff', { map: t, r: 0.6 }), [x, 0.52, 0.3225])
    k.add(box(0.54, 0.012, 0.012, 0.003, 1), matt('#0c0d0d'), [x, 0.52, 0.325])
    for (const s of [-1, 1]) k.add(cyl(0.02, 0.02, 0.05, 12), steel(), [x + s * 0.275, 0.52, 0.32], [0, 0, HALF])
  })
  k.add(cyl(0.09, 0.09, 0.07, 32), steel(), [0.78, 0.52, 0], [0, 0, HALF])
  k.add(box(0.42, 0.05, 0.16, 0.025), matt('#f1ead8'), [0, 0.965, 0])
  for (const x of [-0.45, 0.45]) k.add(cyl(0.05, 0.07, 0.12, 20), steel(), [x, 0.06, 0.1]).add(cyl(0.05, 0.07, 0.12, 20), steel(), [x, 0.06, -0.15])
  k.add(ring(0.01, 0.004, 8, 4), steel(), [0, 0.2, 0])
  return k.bake([1.55, 1.05])
}
