import * as sound from './sound.js'
import * as kitchen from './kitchen.js'
import * as desk from './desk.js'
import * as toys from './toys.js'
import * as home from './home.js'
import * as outdoor from './outdoor.js'

export const MODELS = { ...sound, ...kitchen, ...desk, ...toys, ...home, ...outdoor }

const baked = new Map()
/** Model of a product in one colour: { meshes: [{ geometry, material }], size }. Built on first use. */
export function getModel(id, hex) {
  const key = id + hex
  if (!baked.has(key)) baked.set(key, MODELS[id](hex))
  return baked.get(key)
}
