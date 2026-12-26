import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { at, BELT_W, deptAt, DOCK, productS } from '../../lib/path.js'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import { HOLD } from './Gripper.jsx'

const FOV = 30
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const ss = THREE.MathUtils.smoothstep
const pose = () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() })
const v = new THREE.Vector3(), a = {}, b = {}

/** Distance at which a box of the given width and height fits the free part of the window. */
const fit = (aspect, w, h) => Math.max(h / (2 * TAN * stage.free.h), w / (2 * TAN * aspect * stage.free.w))

function aim(out, s, n, y, dist, side, up) {
  at(s, n, y, true, a)
  out.look.set(a.x, a.y, a.z)
  const h = a.h + side
  const flat = Math.cos(up) * dist
  out.pos.set(a.x - Math.sin(h) * flat, a.y + Math.sin(up) * dist, a.z + Math.cos(h) * flat)
}

const tmp = pose()
function walk(out, aspect) {
  const s = stage.s
  const tall = aspect < 0.8
  // along the belt
  aim(out, s, 0, tall ? 1.35 : 1.62, fit(aspect, tall ? 3.5 : 10.3, tall ? 5.6 : 4.6), 0, tall ? 0.3 : 0.2)
  // opening view: the spiral chute, with the belt running away behind it
  const k = 1 - ss(s, 0.3, 8.5)
  if (k > 0) {
    if (tall) { tmp.look.set(0.7, 5.9, -1.6); tmp.pos.set(-4.6, 8.2, 22.5) } else { const x = Math.max(0, 1.75 - aspect) * 4; tmp.look.set(-1.5 - x, 2.95, -1.6); tmp.pos.set(-7.6 - x, 5.4, 13.4) }
    if (!tall && aspect < 1.35) tmp.pos.sub(tmp.look).multiplyScalar(1.35 / aspect).add(tmp.look)
    out.pos.lerp(tmp.pos, k); out.look.lerp(tmp.look, k)
  }
  // closing view: the van
  const e = ss(s, DOCK - 7, DOCK - 0.5)
  if (e > 0) { aim(tmp, DOCK + 1.7, 0, 1.45, fit(aspect, tall ? 6.8 : 11.5, 5.2), -0.32, 0.17); out.pos.lerp(tmp.pos, e); out.look.lerp(tmp.look, e) }
}

function target(out, view, aspect) {
  const st = useStore.getState()
  if (view === 'item' && st.item) {
    const s = productS(st.item, stage.s)
    at(s, 0, 0, false, b)
    const mid = b.y + HOLD.y + 0.62
    const f = Math.sin(Math.PI * Math.min(1, stage.hold.fly))
    aim(out, s - 0.95 * f, HOLD.n + 0.3 * f, mid - 0.75 * f, fit(aspect, 2.5, 2.35) * stage.hold.zoom * (1 + 0.75 * f), 0, 0.14)
  } else if (view === 'parcel' || view === 'checkout') aim(out, stage.cart.s, stage.cart.n, 0.72, fit(aspect, 2.5, 2.3), -0.25, 0.92)
  else if (view === 'sending') {
    const e = ss(stage.cart.s, DOCK - 8, DOCK - 1)
    aim(out, stage.cart.s, stage.cart.n, 0.75, fit(aspect, 3.4, 3), -0.42, 0.5)
    if (e > 0) { aim(tmp, DOCK + 1.1, 0.4, 1.35, fit(aspect, 9.4, 5), -0.5, 0.2); out.pos.lerp(tmp.pos, e); out.look.lerp(tmp.look, e) }
  } else walk(out, aspect)
}

/** Works out where the camera should be for the current view, and glides between views. */
export default function CameraRig() {
  const camera = useThree((s) => s.camera)
  const view = useStore((s) => s.view)
  const item = useStore((s) => s.item)
  const r = useRef({ now: pose(), from: pose(), to: pose(), k: 1, sx: 0, sy: 0, px: 0, py: 0, first: true })

  useEffect(() => {
    const c = r.current
    if (c.first) { c.first = false; return }
    c.from.pos.copy(c.now.pos); c.from.look.copy(c.now.look)
    const tween = gsap.fromTo(c, { k: 0 }, { k: 1, duration: stage.reduced ? 0.01 : 1.25, ease: 'power3.inOut' })
    return () => tween.kill()
  }, [view, item])

  useFrame(({ size, pointer }, delta) => {
    const dt = Math.min(delta, 0.1)
    const c = r.current
    const aspect = size.width / size.height
    if (stage.lenis) stage.s = Math.max(0, Math.min(DOCK, stage.lenis.scroll / stage.unit))
    const st = useStore.getState()
    st.setDept(deptAt(stage.s))
    target(c.to, view, aspect)
    c.now.pos.lerpVectors(c.from.pos, c.to.pos, c.k); c.now.look.lerpVectors(c.from.look, c.to.look, c.k)
    // a hint of parallax from the mouse
    const loose = view === 'belt' && !stage.reduced ? 1 : 0
    c.px = THREE.MathUtils.damp(c.px, pointer.x * 0.22 * loose, 3, dt); c.py = THREE.MathUtils.damp(c.py, pointer.y * 0.12 * loose, 3, dt)
    camera.position.copy(c.now.pos)
    camera.lookAt(c.now.look)
    camera.translateX(c.px); camera.translateY(c.py)
    // keep the subject in the part of the window that panels leave free
    c.sx = THREE.MathUtils.damp(c.sx, 0.5 - stage.free.cx, 6, dt); c.sy = THREE.MathUtils.damp(c.sy, 0.5 - stage.free.cy, 6, dt)
    camera.fov = FOV; camera.aspect = aspect
    camera.setViewOffset(size.width, size.height, c.sx * size.width, c.sy * size.height, size.width, size.height)
    camera.updateMatrixWorld()

    // price tags follow their products
    const visible = view === 'belt' && stage.s > 6.5 && stage.s < DOCK - 5
    for (const [id, el] of stage.tags) {
      const s = productS(id, stage.s)
      const on = visible && Math.abs(s - stage.s) < (aspect < 0.8 ? 1.9 : 5.2)
      if (on) {
        at(s, BELT_W / 2 + 0.2, -0.17, false, a)
        v.set(a.x, a.y, a.z).project(camera)
        el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
      }
      if (el.dataset.on !== String(on)) { el.dataset.on = on; el.inert = !on }
    }
  }, -1)
  return null
}
