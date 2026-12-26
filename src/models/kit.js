import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bumpTexture } from './textures.js'

/* ---------- materials: one instance per look, shared by the whole hall ---------- */
const store = new Map()

export function material(color, { r = 0.6, m = 0, coat = 0, bump = null, bumpScale = 1, map = null, glow = 0, side = THREE.FrontSide, key = '' } = {}) {
  const id = [color, r, m, coat, bump, bumpScale, glow, side, map ? map.uuid : '', key].join()
  if (store.has(id)) return store.get(id)
  const Type = coat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial
  const mat = new Type({ color, roughness: r, metalness: m, side, map })
  if (coat) { mat.clearcoat = coat; mat.clearcoatRoughness = 0.18 }
  if (bump) { mat.bumpMap = bumpTexture(bump); mat.bumpScale = bumpScale }
  if (glow) { mat.emissive = new THREE.Color(color); mat.emissiveIntensity = glow }
  store.set(id, mat)
  return mat
}

export const steel = (c = '#c6cacc', r = 0.28) => material(c, { m: 1, r })
export const brass = () => material('#c79a4b', { m: 1, r: 0.32 })
export const rubber = (c = '#222425') => material(c, { r: 0.82 })
export const gloss = (c) => material(c, { r: 0.38, coat: 0.7 })
export const matt = (c) => material(c, { r: 0.72 })
export const wood = (c = '#c8935a') => material(c, { r: 0.62, bump: 'wood', bumpScale: 0.6 })
export const cloth = (c) => material(c, { r: 0.95, bump: 'weave', bumpScale: 1.6 })
export const leather = (c) => material(c, { r: 0.7, bump: 'grain', bumpScale: 1.4 })

/* ---------- geometry ---------- */
const V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y))
const V3 = (a) => a.map(([x, y, z]) => new THREE.Vector3(x, y, z))

export const box = (w, h, d, r = 0.03, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
export const cyl = (a, b, h, s = 32) => new THREE.CylinderGeometry(a, b, h, s)
export const ball = (r, w = 32, h = 20) => new THREE.SphereGeometry(r, w, h)
export const ring = (R, r, s = 40, t = 12, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, t, s, arc)
export const disc = (r, s = 32) => new THREE.CircleGeometry(r, s)
export const plane = (w, h) => new THREE.PlaneGeometry(w, h)

/** Turned profile. `smooth` runs a spline through the points. */
export function lathe(points, segments = 48, smooth = 0) {
  let pts = V2(points)
  if (smooth) pts = new THREE.SplineCurve(pts).getPoints(smooth).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
  return new THREE.LatheGeometry(pts, segments)
}

/** Same as lathe, with hard facets, for cast eight-sided things. */
export function facets(points, sides) {
  const g = new THREE.LatheGeometry(V2(points), sides).toNonIndexed()
  g.computeVertexNormals()
  return g
}

export const tube = (points, r, seg = 40, sides = 12, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V3(points), closed, 'centripetal'), seg, r, sides, closed)

/** Extruded outline, centred on z. */
export function extrude(shape, depth, bevel = 0.02, curve = 16) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: curve })
  g.translate(0, 0, -(depth - bevel * 2) / 2)
  return g
}

export function outline(points) {
  const s = new THREE.Shape()
  points.forEach((p, i) => {
    if (i === 0) s.moveTo(p[0], p[1])
    else if (p.length === 2) s.lineTo(p[0], p[1])
    else if (p.length === 4) s.quadraticCurveTo(p[0], p[1], p[2], p[3])
    else s.bezierCurveTo(...p)
  })
  return s
}

/* ---------- a model under construction ---------- */
export class Kit {
  parts = []
  frames = [new THREE.Matrix4()]

  add(geometry, mat, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], scale = 1) {
    const s = Array.isArray(scale) ? new THREE.Vector3(...scale) : new THREE.Vector3(scale, scale, scale)
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s)
    this.parts.push({ geometry, mat, m: m.premultiply(this.frames.at(-1)) })
    return this
  }

  /** Everything added inside `fn` is moved and turned together. */
  frame(pos, rot, fn) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1))
    this.frames.push(m.premultiply(this.frames.at(-1)))
    fn()
    this.frames.pop()
    return this
  }

  /** Merges parts by material, stands the model on y = 0 and centres it. */
  bake(fit) {
    const groups = new Map()
    for (const { geometry, mat, m } of this.parts) {
      const g = geometry.clone().applyMatrix4(m)
      if (m.determinant() < 0) flip(g)
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()])
      g.clearGroups()
      if (!groups.has(mat)) groups.set(mat, [])
      groups.get(mat).push(g)
    }
    const meshes = [...groups].map(([mat, list]) => ({ material: mat, geometry: mergeGeometries(list) }))
    const bounds = new THREE.Box3()
    for (const { geometry } of meshes) { geometry.computeBoundingBox(); bounds.union(geometry.boundingBox) }
    const size = bounds.getSize(new THREE.Vector3())
    const c = bounds.getCenter(new THREE.Vector3())
    const k = fit ? Math.min(fit[0] / size.x, fit[1] / size.y) : 1
    for (const { geometry } of meshes) {
      geometry.translate(-c.x, -bounds.min.y, -c.z)
      geometry.scale(k, k, k)
      geometry.computeBoundingSphere()
    }
    return { meshes, size: size.multiplyScalar(k) }
  }
}

function flip(g) {
  const i = g.index
  if (!i) return
  for (let n = 0; n < i.count; n += 3) { const a = i.getX(n); i.setX(n, i.getX(n + 2)); i.setX(n + 2, a) }
}
