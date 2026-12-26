import { MeshLambertMaterial } from 'three'
import { material } from '../../models/kit.js'
import { canvas, FONT } from '../../models/textures.js'

export const INK = '#0f2a33'
export const PETROL = '#17505c'
export const TANGERINE = '#ff8f2b'
export const YELLOW = '#ffc83d'
export const HALL = '#dfe6e3'

export const frameMat = material(PETROL, { r: 0.5, m: 0.2 })
export const orangeMat = material(TANGERINE, { r: 0.5 })
export const whiteMat = material('#f2f3ee', { r: 0.6 })
export const darkMat = material('#20282b', { r: 0.7 })

/** Cheap shading for things that only ever stand in the background. */
const far = new Map()
export function farMaterial(color, map = null) {
  const key = color + (map ? 'm' : '')
  if (!far.has(key)) far.set(key, new MeshLambertMaterial({ color, map }))
  return far.get(key)
}

let kraft
/** Carton board with a tape strip and a printed corner mark. */
export function kraftMap() {
  return (kraft ??= canvas(256, 256, (g) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(110,70,30,${Math.random() * 0.07})`; g.fillRect(Math.random() * 256, Math.random() * 256, 14, 1) }
    g.fillStyle = 'rgba(255,236,200,.75)'; g.fillRect(104, 0, 48, 256)
    g.fillStyle = 'rgba(70,40,15,.55)'; g.fillRect(24, 196, 44, 5); g.fillRect(24, 207, 44, 5); g.fillRect(24, 218, 28, 5)
  }))
}

/** Big wall lettering, drawn once per department. */
export function wallText(text, ink) {
  return canvas(2048, 256, (g) => {
    let size = 232
    g.textBaseline = 'middle'; g.fillStyle = ink
    do { g.font = `700 ${size}px ${FONT}`; size -= 6 } while (g.measureText(text).width > 2030)
    g.fillText(text, 6, 138)
  })
}
