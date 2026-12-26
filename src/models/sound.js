import { Kit, ball, box, brass, cloth, cyl, disc, gloss, lathe, leather, material, matt, plane, ring, rubber, steel, tube, wood } from './kit.js'
import { drawn, FONT } from './textures.js'

const HALF = Math.PI / 2

export function headphones(c) {
  const k = new Kit()
  const shell = material(c, { r: 0.5, coat: 0.25 })
  const arc = (r, y, from = 0, to = Math.PI, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * r, y + Math.sin(a) * r * 1.02, 0] })
  k.add(tube(arc(0.58, 0.72), 0.05, 60, 12), shell, [], [], [1, 1, 2.1])
  k.add(tube(arc(0.52, 0.74, 0.5, Math.PI - 0.5), 0.05, 50, 12), cloth('#3a3d3e'), [], [], [1, 1, 1.9])
  for (const s of [-1, 1]) {
    k.add(box(0.045, 0.36, 0.1, 0.02), steel(), [s * 0.585, 0.66, 0])
    k.frame([s * 0.56, 0.4, 0], [0, 0, s * 0.09], () => {
      k.add(lathe([[0, 0.13], [0.2, 0.13], [0.29, 0.1], [0.33, 0.03], [0.33, -0.05], [0, -0.05]], 48), shell, [s * 0.03, 0, 0], [0, 0, -s * HALF], [1.16, 1, 1])
      k.add(ring(0.235, 0.018), steel(), [s * 0.135, 0, 0], [0, HALF, 0], [1, 1.16, 1])
      k.add(cyl(0.2, 0.2, 0.02), material(c, { r: 0.3, m: 0.3 }), [s * 0.158, 0, 0], [0, 0, HALF], [1.16, 1, 1])
      k.add(ring(0.225, 0.095, 48, 16), leather('#33363a'), [-s * 0.09, 0, 0], [0, HALF, 0], [1, 1.16, 1])
      k.add(cyl(0.16, 0.16, 0.02), cloth('#202224'), [-s * 0.075, 0, 0], [0, 0, HALF])
    })
  }
  return k.bake([1.35, 1.25])
}

export function camera(c) {
  const k = new Kit()
  const top = material('#b9bdbf', { m: 0.9, r: 0.38 })
  const black = material('#1b1d1e', { r: 0.45 })
  k.add(box(1.4, 0.56, 0.4, 0.09, 4), leather(c), [0, 0.38, 0])
  k.add(box(1.4, 0.13, 0.4, 0.05, 4), top, [0, 0.065, 0])
  k.add(box(1.4, 0.2, 0.4, 0.07, 4), top, [0, 0.72, 0])
  k.add(box(0.46, 0.16, 0.34, 0.06, 4), top, [0, 0.86, 0])
  k.add(box(0.2, 0.03, 0.2, 0.01), black, [0, 0.95, -0.02])
  k.add(box(0.24, 0.12, 0.02, 0.02), material('#0d1a20', { r: 0.08, coat: 1 }), [0.44, 0.74, 0.2])
  k.add(box(0.16, 0.09, 0.02, 0.02), material('#f5e6c0', { r: 0.2, coat: 1 }), [-0.42, 0.74, 0.2])
  k.add(cyl(0.12, 0.12, 0.1, 40), steel(), [0.42, 0.87, 0]).add(cyl(0.125, 0.125, 0.05, 24), black, [0.42, 0.87, 0])
  k.add(cyl(0.075, 0.075, 0.05), steel(), [0.61, 0.84, 0.05]).add(cyl(0.045, 0.045, 0.05), material('#d8482a', { r: 0.4 }), [0.61, 0.87, 0.05])
  k.add(cyl(0.11, 0.11, 0.08, 40), steel(), [-0.46, 0.85, 0])
  // lens, pointing at the customer
  k.frame([0, 0.42, 0.18], [HALF, 0, 0], () => {
    k.add(cyl(0.35, 0.36, 0.06, 56), steel(), [0, 0.03, 0])
    k.add(cyl(0.31, 0.33, 0.2, 56), black, [0, 0.15, 0])
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; k.add(box(0.03, 0.12, 0.025, 0.008, 1), black, [Math.cos(a) * 0.325, 0.16, Math.sin(a) * 0.325], [0, -a, 0]) }
    k.add(cyl(0.315, 0.315, 0.03, 56), material(c, { r: 0.4 }), [0, 0.265, 0])
    k.add(lathe([[0.2, 0.18], [0.24, 0.34], [0.3, 0.36], [0.305, 0.27]], 56), black, [0, 0, 0])
    k.add(ring(0.285, 0.014, 56), steel(), [0, 0.36, 0], [HALF, 0, 0])
    k.add(ball(0.36, 40, 20), material('#16263a', { r: 0.04, m: 0.3, coat: 1 }), [0, 0.0, 0], [], [0.62, 0.72, 0.62])
  })
  for (const s of [-1, 1]) k.add(ring(0.045, 0.012, 20, 8), steel(), [s * 0.72, 0.7, 0], [0, HALF, 0])
  return k.bake([1.45, 1.1])
}

export function radio(c) {
  const k = new Kit()
  k.add(box(1.5, 0.92, 0.56, 0.12, 5), gloss(c), [0, 0.52, 0])
  k.add(box(1.32, 0.74, 0.03, 0.06, 4), wood('#d8ab74'), [0, 0.52, 0.275])
  k.add(box(0.68, 0.58, 0.03, 0.05, 4), cloth('#e7dcc4'), [-0.27, 0.52, 0.292])
  for (let i = 0; i < 6; i++) k.add(box(0.62, 0.02, 0.02, 0.008, 1), wood('#b98550'), [-0.27, 0.32 + i * 0.08, 0.312])
  const dial = drawn('radio-dial', 256, 256, (g) => {
    g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, 256, 256)
    g.translate(128, 128); g.strokeStyle = '#2b2520'; g.fillStyle = '#2b2520'; g.font = `600 24px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'
    for (let i = 0; i <= 40; i++) { const a = Math.PI * (0.8 + (1.4 * i) / 40); g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); g.lineTo(Math.cos(a) * (i % 5 ? 98 : 92), Math.sin(a) * (i % 5 ? 98 : 92)); g.stroke(); if (i % 10 === 0) g.fillText(String(88 + i / 2), Math.cos(a) * 70, Math.sin(a) * 70) }
    g.font = `700 20px ${FONT}`; g.fillText('FM', 0, 62)
  })
  k.add(disc(0.2, 48), material('#ffffff', { map: dial, r: 0.4 }), [0.38, 0.62, 0.295])
  k.add(ring(0.2, 0.018, 48), brass(), [0.38, 0.62, 0.295])
  k.add(box(0.15, 0.012, 0.012, 0.004, 1), material('#d8482a'), [0.33, 0.66, 0.302], [0, 0, -0.6])
  k.add(cyl(0.035, 0.035, 0.03), brass(), [0.38, 0.62, 0.305], [HALF, 0, 0])
  for (const x of [0.25, 0.51]) k.add(cyl(0.062, 0.068, 0.07, 28), brass(), [x, 0.29, 0.32], [HALF, 0, 0])
  k.add(tube([[-0.5, 0.92, 0], [-0.5, 1.12, 0], [-0.42, 1.19, 0], [0.42, 1.19, 0], [0.5, 1.12, 0], [0.5, 0.92, 0]], 0.032, 60), leather('#8a5530'))
  k.add(cyl(0.012, 0.012, 0.75, 10), steel(), [0.52, 1.3, -0.2], [0, 0, -0.35]).add(ball(0.025, 12, 8), steel(), [0.65, 1.65, -0.2])
  for (const x of [-0.55, 0.55]) k.add(cyl(0.05, 0.05, 0.06), rubber(), [x, 0.03, 0.12]).add(cyl(0.05, 0.05, 0.06), rubber(), [x, 0.03, -0.12])
  return k.bake([1.5, 1.45])
}

export function reader(c) {
  const k = new Kit()
  const page = drawn('reader-page', 512, 680, (g, w, h) => {
    g.fillStyle = '#e9e7df'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#2a2a28'; g.font = `700 40px ${FONT}`; g.fillText('The Night Belt', 48, 92)
    g.font = `400 23px "Hanken Grotesk Variable", serif`
    const text = 'After ten the hall was quiet, and only the long belt kept moving. It carried a kettle, two lamps and a red train past the sleeping racks, as if each of them had somewhere to be by morning. Nobody had asked for the train yet. The belt took it along all the same, because in its experience somebody always did.'
    let line = '', y = 150
    for (const word of text.split(' ')) { if (g.measureText(line + word).width > w - 96) { g.fillText(line, 48, y); line = ''; y += 36 } line += word + ' ' }
    g.fillText(line, 48, y)
    g.fillRect(48, h - 52, w - 96, 3); g.fillRect(48, h - 58, 170, 14)
  })
  k.frame([0, 0.02, 0.1], [-0.32, 0, 0], () => {
    k.add(box(0.98, 1.3, 0.075, 0.05, 4), matt('#2a2e30'), [0, 0.65, 0])
    k.add(plane(0.83, 1.08), material('#ffffff', { map: page, r: 0.75 }), [0, 0.7, 0.0385])
    k.add(box(0.1, 0.02, 0.01, 0.005, 1), matt('#6b7276'), [0, 0.08, 0.037])
    k.add(box(1.06, 1.36, 0.05, 0.04, 3), cloth(c), [0, 0.65, -0.055])
  })
  k.frame([0, 0, -0.74], [0.42, 0, 0], () => k.add(box(1.06, 1.05, 0.045, 0.02, 3), cloth(c), [0, 0.5, 0]))
  return k.bake([1.2, 1.3])
}
