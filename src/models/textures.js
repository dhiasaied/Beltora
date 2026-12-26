import * as THREE from 'three'

export const FONT = '"Familjen Grotesk Variable", "Hanken Grotesk Variable", sans-serif'

function rng(seed) {
  let a = seed
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function canvas(w, h, draw, { srgb = true, repeat = null } = {}) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

const bumps = {}
/** Small height maps, drawn once. */
export function bumpTexture(kind) {
  if (bumps[kind]) return bumps[kind]
  const R = rng(7)
  const draw = {
    weave(g, w, h) {
      g.fillStyle = '#555'; g.fillRect(0, 0, w, h)
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
        g.fillStyle = (x + y) % 2 ? '#ddd' : '#8a8a8a'
        g.fillRect(x * 8 + 1, y * 8 + 1, 6, 6)
      }
    },
    grain(g, w, h) {
      g.fillStyle = '#888'; g.fillRect(0, 0, w, h)
      for (let i = 0; i < 2600; i++) { const v = 90 + R() * 130; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(R() * w, R() * h, 1.5 + R() * 3, 0, 7); g.fill() }
    },
    wood(g, w, h) {
      g.fillStyle = '#999'; g.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) { const v = 70 + R() * 130; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 0.6 + R() * 2; const y = R() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + R() * 10 - 5, w * 0.6, y + R() * 10 - 5, w, y); g.stroke() }
    },
    pebble(g, w, h) {
      g.fillStyle = '#333'; g.fillRect(0, 0, w, h)
      for (let y = 0; y < 43; y++) for (let x = 0; x < 43; x++) { g.fillStyle = '#ccc'; g.beginPath(); g.arc(x * 6 + (y % 2) * 3, y * 6, 2.2, 0, 7); g.fill() }
    }
  }[kind]
  const rep = { weave: [3, 3], grain: [3, 2], wood: [1, 1], pebble: [8, 5] }[kind]
  return (bumps[kind] = canvas(256, 256, draw, { srgb: false, repeat: rep }))
}

const cache = new Map()
/** A drawing kept by name, so two copies of a product share it. */
export function drawn(name, w, h, draw) {
  if (!cache.has(name)) cache.set(name, canvas(w, h, draw))
  return cache.get(name)
}
