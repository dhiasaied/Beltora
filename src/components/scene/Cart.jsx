import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { colourOf, productById } from '../../data/products.js'
import { at, DOCK, S_END } from '../../lib/path.js'
import { cartonHeight, fitScale, pack } from '../../lib/packing.js'
import { goTo, stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import { getModel } from '../../models/index.js'
import { box, cyl, material, rubber, steel } from '../../models/kit.js'
import Carton from './Carton.jsx'
import Model from './Model.jsx'
import { darkMat, orangeMat } from './palette.js'

const DECK = 0.46
const root = { current: null }
const v = new THREE.Vector3()
/** World position of a point inside the carton. */
export const cartonWorld = (p) => (root.current ? root.current.localToWorld(v.set(p[0], p[1] + 0.03, p[2])) : v.set(0, 0, 0))

const OPEN = { left: 2.1, right: 2.1, back: -2.2, front: -2.2 }
const p = {}, q = {}

/** The robot that follows you with your parcel, and drives it to the van when you order. */
export default function Cart() {
  const lines = useStore((s) => s.lines)
  const flight = useStore((s) => s.flight)
  const view = useStore((s) => s.view)
  const order = useStore((s) => s.lastOrder)
  const portrait = useThree((t) => t.size.width < t.size.height)
  const robot = useRef(), carton = useRef(), wheels = useRef([]), flaps = useRef({}), squash = useRef({ y: 1 })
  const sending = view === 'sending'
  const shown = useMemo(() => pack(lines), [lines])
  const count = flight ? shown.length - 1 : shown.length
  const height = cartonHeight(shown.length)
  const c = stage.cart

  const openFlaps = () => { for (const [k, a] of Object.entries(OPEN)) if (flaps.current[k]) flaps.current[k].rotation[k === 'left' || k === 'right' ? 'z' : 'x'] = a }
  useEffect(() => { if (!sending) { openFlaps(); flaps.current.tape?.scale.setX(0.001); flaps.current.label?.scale.setScalar(0.001) } })

  // a little bounce whenever something lands
  useEffect(() => { if (count) gsap.fromTo(squash.current, { y: 0.93 }, { y: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.4)' }) }, [count])

  useEffect(() => {
    if (!sending) return
    const done = () => useStore.getState().sent()
    if (stage.reduced) { goTo(S_END, { immediate: true }); done(); return }
    const f = flaps.current
    c.free = true
    c.carton.k = 0
    const far = Math.min(3.4, 1.4 + Math.abs(DOCK - c.s) / 40)
    const tl = gsap.timeline({ onComplete: done })
    tl.to([f.left.rotation, f.right.rotation], { z: 0, duration: 0.55, ease: 'power2.inOut', stagger: 0.12 }, 0.9)
      .to([f.back.rotation, f.front.rotation], { x: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.14 }, 1.35)
      .to(f.tape.scale, { x: 1, duration: 0.5, ease: 'power1.inOut' }, 2.15)
      .fromTo(f.label.scale, { x: 1.7, y: 1.7, z: 1.7 }, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'power3.in' }, 2.75)
      .add(() => goTo(S_END, { duration: far }), 3.5)
      .to(c, { s: DOCK - 0.9, duration: far, ease: 'power2.inOut' }, 3.5)
      .to(stage.van, { doors: 1, duration: 0.5, ease: 'power2.out' }, 3.3 + far)
      .to(c.carton, { k: 1, duration: 1.35, ease: 'power2.inOut' }, 3.6 + far)
      .to(stage.van, { doors: 0, duration: 0.5, ease: 'power2.in' }, 5.0 + far)
      .to(stage.van, { drive: 1, duration: 2.0, ease: 'power2.in' }, 5.5 + far)
    window.__skip = () => { tl.progress(1); goTo(S_END, { immediate: true }) }
    return () => {
      tl.kill()
      window.__skip = null
      c.free = false
      c.carton.k = 0
      stage.van.doors = 0
      // the next van backs in
      gsap.to(stage.van, { drive: 0, duration: stage.reduced ? 0.01 : 2.6, delay: 1.4, ease: 'power2.out' })
    }
  }, [sending, c])

  useFrame((_, dt) => {
    if (!c.free) {
      const near = view === 'item' ? (portrait ? 0.95 : 1.75) : view === 'parcel' || view === 'checkout' ? 0 : portrait ? 0.7 : 3.05
      const goal = Math.max(-1, stage.s) - near
      const before = c.s
      c.s = Math.abs(goal - c.s) > 20 ? goal : THREE.MathUtils.damp(c.s, goal, 4.5, dt)
      c.n = THREE.MathUtils.damp(c.n, view === 'item' && portrait ? 3.1 : 2.55, 4, dt)
      for (const w of wheels.current) if (w) w.rotation.z -= (c.s - before) / 0.16
    }
    at(c.s, c.n, 0, true, p)
    robot.current.position.set(p.x, 0, p.z)
    robot.current.rotation.y = -p.h
    const k = c.carton.k
    let x = p.x, y = DECK, z = p.z
    if (k > 0) {
      at(DOCK + 1.7, 0, 0, true, q)
      const m = THREE.MathUtils.smoothstep(k, 0.15, 0.62)
      // up from the robot, across to the belt end, then straight into the van
      at(THREE.MathUtils.lerp(c.s, DOCK - 0.3, m), THREE.MathUtils.lerp(c.n, 0, m), 0, true, q)
      const inn = THREE.MathUtils.smoothstep(k, 0.62, 1)
      if (inn > 0) at(DOCK - 0.3 + inn * 2.6, 0, 0, true, q)
      x = q.x; z = q.z; y = THREE.MathUtils.lerp(DECK, 1.02, THREE.MathUtils.smoothstep(k, 0, 0.6)) + Math.sin(Math.PI * Math.min(1, k / 0.62)) * 0.55
    }
    carton.current.position.set(x, y, z)
    carton.current.rotation.y = -(k > 0 ? q.h : p.h)
    carton.current.scale.set(1, squash.current.y, 1)
    carton.current.visible = !(k >= 1 && stage.van.doors < 0.05)
  })

  const g = useMemo(() => ({ body: box(1.72, 0.26, 1.2, 0.12, 5), bumper: box(1.8, 0.09, 1.28, 0.045, 3), deck: box(1.56, 0.05, 1.08, 0.02, 2), wheel: cyl(0.16, 0.16, 0.1, 28), hub: cyl(0.07, 0.07, 0.11, 6), light: box(0.03, 0.06, 0.7, 0.012, 2) }), [])
  const st = () => useStore.getState()

  return (
    <>
      <group ref={robot}>
        <mesh geometry={g.body} material={orangeMat} position-y={0.27} castShadow receiveShadow />
        <mesh geometry={g.bumper} material={darkMat} position-y={0.17} castShadow />
        <mesh geometry={g.deck} material={darkMat} position-y={0.425} receiveShadow />
        <mesh geometry={g.light} material={material('#eafcff', { glow: 1.4 })} position={[0.86, 0.29, 0]} />
        {[-0.55, 0.55].flatMap((x) => [-0.56, 0.56].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.16, z]}><group ref={(el) => { wheels.current[x + z * 3] = el; if (el && !wheels.current.includes(el)) wheels.current.push(el) }}>
            <mesh geometry={g.wheel} material={rubber()} rotation-x={Math.PI / 2} /><mesh geometry={g.hub} material={steel()} rotation-x={Math.PI / 2} />
          </group></group>
        )))}
      </group>
      <group ref={(el) => { carton.current = el; root.current = el }}>
        <Carton height={height} refs={flaps} order={sending ? order : null} />
        {shown.slice(0, flight ? undefined : shown.length).map((it) => {
          const flying = flight && it.id === flight.id && it.colour === flight.colour
          if (flying && it === shown.findLast((o) => o.id === it.id && o.colour === it.colour)) return null
          const hex = colourOf(productById[it.id], it.colour)[1]
          return <Model key={it.key} id={it.id} hex={hex} cast={false} position={[it.at[0], it.at[1] + 0.024, it.at[2]]} rotation-y={(it.slot % 2 ? 1 : -1) * 0.12} scale={fitScale(getModel(it.id, hex).size)} />
        })}
        <mesh visible={false} position-y={height / 2}
          onClick={(e) => { if (st().view === 'belt' && e.delta < 8) { e.stopPropagation(); document.body.style.cursor = ''; st().openParcel() } }}
          onPointerOver={(e) => { if (st().view === 'belt' && e.pointerType !== 'touch') document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { document.body.style.cursor = '' }}>
          <boxGeometry args={[1.5, height + 0.3, 1.1]} />
        </mesh>
      </group>
    </>
  )
}
