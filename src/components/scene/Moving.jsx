import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry } from 'three'
import { beltOffset, BELT_W, DOCK, S_MIN, TUNNEL } from '../../lib/path.js'
import { stage } from '../../lib/stage.js'
import { box, material } from '../../models/kit.js'
import { canvas } from '../../models/textures.js'
import { placeMatrix, random, sweep } from './sweep.js'
import { farMaterial, frameMat, kraftMap } from './palette.js'

/** The rubber belt. Its ribs move with the customer. */
function Belt() {
  const map = useMemo(() => canvas(256, 64, (g) => {
    g.fillStyle = '#3b4649'; g.fillRect(0, 0, 256, 64)
    g.fillStyle = '#323c3f'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 64)
    g.fillStyle = '#566468'; g.fillRect(0, 0, 5, 64)
  }, { repeat: [0.5, 1] }), [])
  const [slow, fast] = useMemo(() => [sweep([[BELT_W / 2, 0.005], [-BELT_W / 2, 0.005]], TUNNEL[0] + 0.5, DOCK), sweep([[BELT_W / 2, 0.005], [-BELT_W / 2, 0.005]], 0.1, TUNNEL[0] + 0.5)], [])
  const running = useMemo(() => { const t = map.clone(); t.needsUpdate = true; return t }, [map])
  useFrame(({ clock }) => {
    map.offset.x = (-beltOffset(stage.s) * 0.5) % 1
    running.offset.x = (-clock.elapsedTime * SPEED * 0.5) % 1
  })
  return (
    <>
      <mesh geometry={slow} receiveShadow><meshStandardMaterial map={map} roughness={0.8} /></mesh>
      <mesh geometry={fast} receiveShadow><meshStandardMaterial map={running} roughness={0.8} /></mesh>
    </>
  )
}

const SPEED = 0.9
const KRAFT = ['#c99b66', '#d3a873', '#bd8c56', '#cfa06b']

/** Cartons that never stop: down the spiral into the opener, and along the high line behind the racks. */
function Cartons() {
  const chute = useRef(), high = useRef()
  const geometry = useMemo(() => box(1, 1, 1, 0.02, 1), [])
  const plain = useMemo(() => new BoxGeometry(1, 1, 1), [])
  const mat = material('#ffffff', { map: kraftMap(), r: 0.9 })
  const line = useMemo(() => sweep([[-3.7, 4.3], [-4.7, 4.3], [-4.7, 4.1], [-3.7, 4.1]], 2.6, DOCK, { close: true, floor: true, step: 0.6 }), [])
  const rows = useMemo(() => {
    const R = random(9)
    const make = (n) => Array.from({ length: n }, () => ({ w: 0.62 + R() * 0.3, h: 0.4 + R() * 0.4, d: 0.6 + R() * 0.35, turn: (R() - 0.5) * 0.3, c: Math.floor(R() * 4) }))
    return { chute: make(22), high: make(56) }
  }, [])
  const tinted = useRef(false)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const run = (mesh, list, from, to, v, put) => {
      const L = to - from
      list.forEach((b, i) => { const s = from + (((i / list.length) * L + t * v) % L); mesh.setMatrixAt(i, placeMatrix(put(b, s))) })
      mesh.instanceMatrix.needsUpdate = true
    }
    if (stage.s < 24) run(chute.current, rows.chute, S_MIN + 0.5, TUNNEL[0] + 0.7, SPEED, (b, s) => ({ s, y: b.h / 2 + 0.01, floor: false, turn: b.turn, scale: [b.w, b.h, b.d] }))
    run(high.current, rows.high, 2.6, DOCK, 0.6, (b, s) => ({ s, n: -4.2, y: 4.31 + b.h / 2, turn: b.turn, scale: [b.w, b.h, b.d] }))
    if (!tinted.current) {
      tinted.current = true
      for (const [m, l] of [[chute.current, rows.chute], [high.current, rows.high]]) { l.forEach((b, i) => m.setColorAt(i, color(b.c))); m.instanceColor.needsUpdate = true }
    }
  })
  return (
    <>
      <mesh geometry={line} material={frameMat} />
      <instancedMesh ref={chute} args={[geometry, mat, rows.chute.length]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={high} args={[plain, farMaterial('#ffffff', kraftMap()), rows.high.length]} frustumCulled={false} renderOrder={2} />
    </>
  )
}
const tints = KRAFT.map((c) => material(c).color)
const color = (i) => tints[i]

export default function Moving() {
  return <><Belt /><Cartons /></>
}
