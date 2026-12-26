import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { MathUtils } from 'three'
import { colourOf, productById } from '../../data/products.js'
import { at, productS } from '../../lib/path.js'
import { pack, fitScale, cartonHeight, SLOTS } from '../../lib/packing.js'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import { getModel } from '../../models/index.js'
import { box, cyl, lathe, material, ring, steel } from '../../models/kit.js'
import { cartonWorld } from './Cart.jsx'
import Model from './Model.jsx'
import { frameMat, orangeMat } from './palette.js'

export const HOLD = { n: 1.75, y: 0.75, scale: 1.12 }
const a = {}, b = {}

/** The suction arm. It lifts the chosen product off the belt, holds it up to be turned, and packs it. */
export default function Gripper() {
  const item = useStore((s) => s.item)
  const view = useStore((s) => s.view)
  const flight = useStore((s) => s.flight)
  const colour = useStore((s) => s.colours[s.item])
  const held = useRef(), turn = useRef(), arm = useRef(), rod = useRef()
  const hex = item && colourOf(productById[item], colour)[1]
  const size = item ? getModel(item, hex).size : null
  const h = stage.hold

  // pick up
  useEffect(() => {
    if (view !== 'item' || !item) { gsap.to(h, { k: 0, duration: 0.45, ease: 'power2.in', overwrite: true }); return }
    Object.assign(h, { k: 0, fly: 0, turn: -0.45, tilt: 0, zoom: 1, drop: 0 })
    const t = gsap.to(h, { k: 1, duration: stage.reduced ? 0.01 : 1.25, delay: stage.reduced ? 0 : 0.25, ease: 'power3.inOut' })
    return () => t.kill()
  }, [view, item, h])

  // pack
  useEffect(() => {
    if (!flight) return
    if (stage.reduced) { useStore.getState().landed(); return }
    const tl = gsap.timeline()
    tl.fromTo(h, { fly: 0 }, { fly: 1, duration: 1.35, ease: 'power2.inOut' })
      .add(() => useStore.getState().landed())
      .set(h, { fly: 0, k: 0 })
      .to(h, { drop: 1, duration: 0.01 })
      .to(h, { k: 1, duration: 1.0, ease: 'power3.inOut' }, '+=0.35')
    return () => tl.kill()
  }, [flight, h])

  // turn by dragging, zoom with the wheel, arrow keys as well
  useEffect(() => {
    if (view !== 'item') return
    const el = document.querySelector('.stage')
    let last = null
    const down = (e) => { last = [e.clientX, e.clientY]; gsap.killTweensOf(h, 'turn') }
    const move = (e) => {
      if (!last) return
      h.turn += (e.clientX - last[0]) * 0.011
      h.tilt = MathUtils.clamp(h.tilt + (e.clientY - last[1]) * 0.006, -0.5, 0.75)
      last = [e.clientX, e.clientY]
    }
    const up = () => { last = null }
    const wheel = (e) => { h.zoom = MathUtils.clamp(h.zoom * (1 + e.deltaY * 0.0008), 0.62, 1.25) }
    const key = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.closest?.('[role=radiogroup]')) return
      const d = { ArrowLeft: -0.6, ArrowRight: 0.6 }[e.key]
      if (d) gsap.to(h, { turn: h.turn + d, duration: 0.5, ease: 'power2.out' })
    }
    el.addEventListener('pointerdown', down); el.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('wheel', wheel)
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('keydown', key)
    }
  }, [view, h])

  useFrame((_, dt) => {
    if (!item) return
    const show = view === 'item'
    held.current.visible = show && h.k > 0.001 | 0 ? true : show
    const s = productS(item, stage.s)
    at(s, 0, 0.01, false, a); at(s, HOLD.n, HOLD.y, false, b)
    const lift = MathUtils.clamp(h.k * 2, 0, 1), out = MathUtils.smoothstep(h.k, 0.25, 1)
    let x = MathUtils.lerp(a.x, b.x, out), z = MathUtils.lerp(a.z, b.z, out), y = MathUtils.lerp(a.y, b.y, MathUtils.smoothstep(lift, 0, 1))
    let scale = MathUtils.lerp(1, HOLD.scale, out)
    if (h.fly > 0) {
      const lines = useStore.getState().lines
      const list = pack(lines)
      const f = useStore.getState().flight
      const mine = list.findLast((q) => f && q.id === f.id && q.colour === f.colour)
      const box_ = cartonWorld(mine?.at ?? [0, cartonHeight(SLOTS) - 0.4, 0])
      const t = h.fly, over = Math.sin(Math.PI * t) * 1.25
      x = MathUtils.lerp(x, box_.x, MathUtils.smoothstep(t, 0, 0.72)); z = MathUtils.lerp(z, box_.z, MathUtils.smoothstep(t, 0, 0.72))
      y = MathUtils.lerp(y, box_.y, t * t) + over
      scale = MathUtils.lerp(scale, fitScale(size), MathUtils.smoothstep(t, 0.1, 0.8))
    }
    held.current.position.set(x, y, z)
    held.current.rotation.y = -b.h
    turn.current.rotation.set(h.tilt * out * (1 - h.fly), MathUtils.lerp(-0.28, h.turn, out), 0, 'XYZ')
    turn.current.scale.setScalar(scale)
    turn.current.position.y = size.y * scale * 0.5
    // arm rides on top of the product
    const topY = y + size.y * scale + 0.02
    const away = show ? 0 : 1
    arm.current.position.x = x; arm.current.position.z = z
    const goal = h.fly === 0 && h.k < 0.02 && h.drop ? topY + 3 : topY + Math.abs(h.tilt) * 0.12 + away * 6
    arm.current.position.y = arm.current.userData.y = away || (h.drop && h.fly === 0 && h.k < 0.5) ? MathUtils.damp(arm.current.userData.y ?? goal + 4, goal, 6, dt) : Math.min(goal, goal)
    arm.current.visible = arm.current.position.y < 9
    arm.current.rotation.y = -b.h
  }, 0)

  const g = useMemo(() => ({
    cup: lathe([[0.17, 0], [0.19, 0.012], [0.12, 0.06], [0.15, 0.09], [0.1, 0.13], [0.13, 0.16], [0.08, 0.2], [0, 0.2]], 32),
    head: box(0.34, 0.2, 0.34, 0.05, 3), collar: ring(0.12, 0.025, 32, 8), inner: cyl(0.05, 0.05, 3, 20), outer: cyl(0.085, 0.085, 9, 24)
  }), [])

  if (!item) return null
  return (
    <>
      <group ref={held}><group ref={turn}><Model id={item} hex={hex} position-y={-size.y / 2} /></group></group>
      <group ref={arm}>
        <mesh geometry={g.cup} material={material('#2b3133', { r: 0.8 })} />
        <mesh geometry={g.head} material={orangeMat} position-y={0.3} castShadow />
        <mesh geometry={g.collar} material={steel()} position-y={0.42} rotation-x={Math.PI / 2} />
        <mesh ref={rod} geometry={g.inner} material={steel()} position-y={1.9} castShadow />
        <mesh geometry={g.outer} material={frameMat} position-y={6} />
      </group>
    </>
  )
}
