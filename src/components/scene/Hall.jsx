import { useMemo } from 'react'
import * as THREE from 'three'
import { BELT_W, CHUTE, DOCK, S_MIN, stationS, TUNNEL } from '../../lib/path.js'
import { DEPARTMENTS } from '../../data/departments.js'
import { box, cyl, material } from '../../models/kit.js'
import { canvas } from '../../models/textures.js'
import { sweep, random } from './sweep.js'
import Instances from './Instances.jsx'
import Place from './Place.jsx'
import { darkMat, farMaterial, frameMat, HALL, kraftMap, orangeMat, PETROL, TANGERINE, wallText, whiteMat, YELLOW } from './palette.js'

const KRAFT = ['#c99b66', '#d3a873', '#bd8c56', '#cfa06b']
const TOTES = ['#ff8f2b', '#2d7f8e', '#ffc83d']

function Floor() {
  const map = useMemo(() => canvas(512, 512, (g) => {
    g.fillStyle = '#a9b5b2'; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 900; i++) { const v = Math.random() > 0.5 ? 255 : 90; g.fillStyle = `rgba(${v},${v},${v},.025)`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, Math.random() * 34, 0, 7); g.fill() }
    g.strokeStyle = 'rgba(60,80,80,.28)'; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512)
  }, { repeat: [40, 40] }), [])
  const lanes = useMemo(() => [1.5, 3.55].map((n) => sweep([[n, 0.012], [n + 0.09, 0.012]].reverse(), -4, DOCK + 26, { floor: true, step: 0.6 })), [])
  const paint = material(YELLOW, { r: 0.7 })
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[55, 0, -10]} receiveShadow renderOrder={3}>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial map={map} roughness={0.62} />
      </mesh>
      {lanes.map((g, i) => <mesh key={i} geometry={g} material={paint} receiveShadow />)}
    </>
  )
}

function Stations() {
  const wall = useMemo(() => box(11.4, 3.5, 0.2, 0.06), [])
  return DEPARTMENTS.map((d, i) => <Station key={d.id} d={d} s={stationS(i)} wall={wall} />)
}

function Station({ d, s, wall }) {
  const map = useMemo(() => wallText(d.name, d.ink), [d])
  const zone = useMemo(() => sweep([[1.42, 0.008], [-2.3, 0.008]], s - 5.7, s + 5.7, { floor: true, step: 1 }), [s])
  const mat = material(d.wall, { r: 0.85 })
  const paint = useMemo(() => { const m = mat.clone(); m.color.multiplyScalar(0.72); return m }, [mat])
  return (
    <>
      <mesh geometry={zone} material={paint} receiveShadow />
      <Place s={s} n={-2.4}>
        <mesh geometry={wall} material={mat} position-y={1.75} receiveShadow castShadow />
        <mesh position={[-0.35, 2.86, 0.106]}>
          <planeGeometry args={[8.4, 1.05]} />
          <meshStandardMaterial map={map} transparent roughness={0.8} />
        </mesh>
      </Place>
    </>
  )
}

function Racks() {
  const { posts, beams, cartons, totes } = useMemo(() => {
    const R = random(42)
    const posts = [], beams = [], cartons = [], totes = []
    for (let row = 0; row < 2; row++) for (let s = 2.6; s < DOCK - 1; s += 2.7) {
      const n = -6.6 - row * 4.2
      for (const dn of [0, -1.1]) posts.push({ s, n: n + dn, y: 3.2 })
      for (let l = 0; l < 4; l++) {
        const y = 0.35 + l * 1.65
        for (const dn of [0, -1.1]) beams.push({ s: s + 1.35, n: n + dn, y })
        let x = 0.12
        while (x < 2.35) {
          const w = 0.5 + R() * 0.55, h = 0.45 + R() * 0.75, tote = R() > 0.82
          if (x + w > 2.6) break
          if (R() > 0.1) (tote ? totes : cartons).push({ s: s + x + w / 2, n: n - 0.5, y: y + 0.06 + (tote ? 0.25 : h / 2), scale: [w, tote ? 0.5 : h, 0.85], turn: (R() - 0.5) * 0.08, color: tote ? TOTES[Math.floor(R() * 3)] : KRAFT[Math.floor(R() * 4)] })
          x += w + 0.06
        }
      }
    }
    return { posts, beams, cartons, totes }
  }, [])
  const g = useMemo(() => ({ post: new THREE.BoxGeometry(0.1, 6.4, 0.1), beam: new THREE.BoxGeometry(2.6, 0.13, 0.07), unit: new THREE.BoxGeometry(1, 1, 1) }), [])
  return (
    <>
      <Instances items={posts} geometry={g.post} material={farMaterial(PETROL)} receive={false} order={2} />
      <Instances items={beams} geometry={g.beam} material={farMaterial(TANGERINE)} receive={false} order={2} />
      <Instances items={cartons} geometry={g.unit} material={farMaterial('#ffffff', kraftMap())} receive={false} order={2} />
      <Instances items={totes} geometry={g.unit} material={farMaterial('#ffffff')} receive={false} order={2} />
    </>
  )
}

/** Steel portals over the belt, one at each end of a station. */
function Portals() {
  const items = useMemo(() => {
    const at = DEPARTMENTS.flatMap((_, i) => [stationS(i) - 6.6]).concat(stationS(DEPARTMENTS.length - 1) + 6.6)
    return {
      posts: at.flatMap((s) => [{ s, n: -1.25, y: 1.9 }, { s, n: 1.25, y: 1.9 }]),
      tops: at.map((s) => ({ s, y: 3.72 })),
      lights: at.map((s) => ({ s, y: 3.6 }))
    }
  }, [])
  const g = useMemo(() => ({ post: box(0.16, 3.8, 0.16, 0.03, 2), top: box(0.3, 0.22, 2.9, 0.04, 2), light: box(0.12, 0.05, 2.2, 0.02, 1) }), [])
  return (
    <>
      <Instances items={items.posts} geometry={g.post} material={whiteMat} cast />
      <Instances items={items.tops} geometry={g.top} material={orangeMat} cast />
      <Instances items={items.lights} geometry={g.light} material={material('#fff6dc', { glow: 1.2 })} />
    </>
  )
}

/** Back wall with a band of windows, and pillars in front of it. */
function Shell() {
  const [wall, band, sill] = useMemo(() => [
    sweep([[-14, 0], [-14, 12]].reverse(), -30, DOCK + 28, { floor: true, step: 1.5 }),
    sweep([[-13.9, 7.4], [-13.9, 10.4]].reverse(), -30, DOCK + 28, { floor: true, step: 1.5 }),
    sweep([[-13.85, 0], [-13.85, 1.2]].reverse(), -30, DOCK + 28, { floor: true, step: 1.5 })
  ], [])
  const mullions = useMemo(() => Array.from({ length: 66 }, (_, i) => ({ s: -26 + i * 2.4, n: -13.8, y: 8.9 })), [])
  const bar = useMemo(() => box(0.12, 3.1, 0.12, 0.01, 1), [])
  return (
    <>
      <mesh geometry={wall} material={material(HALL, { r: 1, side: THREE.DoubleSide })} renderOrder={4} />
      <mesh geometry={band} material={material('#f7fbfb', { glow: 0.5, side: THREE.DoubleSide })} />
      <mesh geometry={sill} material={material('#b9c7c6', { r: 1, side: THREE.DoubleSide })} />
      <Instances items={mullions} geometry={bar} material={whiteMat} />
    </>
  )
}

/** The machine that opens the cartons: boxes go in, goods come out. */
function Tunnel() {
  const mid = (TUNNEL[0] + TUNNEL[1]) / 2, len = TUNNEL[1] - TUNNEL[0]
  const strips = useMemo(() => [TUNNEL[0] - 0.02, TUNNEL[1] + 0.02].flatMap((s) => Array.from({ length: 9 }, (_, i) => ({ s, n: (i - 4) * 0.19, y: 0.68, floor: false, turn: Math.PI / 2 }))), [])
  const strip = useMemo(() => box(0.18, 1.36, 0.02, 0.008, 1), [])
  return (
    <>
      <Place s={mid}>
        <mesh geometry={useMemo(() => box(len, 1.0, 2.5, 0.12, 4), [len])} material={orangeMat} position-y={2.95} castShadow receiveShadow />
        {[-1.12, 1.12].map((z) => <mesh key={z} geometry={box(len, 2.6, 0.26, 0.08, 3)} material={orangeMat} position={[0, 1.3, z]} castShadow receiveShadow />)}
        <mesh geometry={box(1.5, 0.7, 0.05, 0.05, 3)} material={darkMat} position={[0, 2.0, 1.26]} />
        {['#ffc83d', '#7fd6a4', '#f2f3ee'].map((c, i) => <mesh key={c} geometry={cyl(0.07, 0.07, 0.05, 20)} material={material(c, { glow: 0.8 })} position={[-0.45 + i * 0.45, 2.0, 1.29]} rotation-x={Math.PI / 2} />)}
        <mesh geometry={cyl(0.1, 0.12, 0.3, 24)} material={material('#ffc83d', { glow: 0.7 })} position={[len / 2 - 0.3, 3.6, 0]} />
      </Place>
      <Instances items={strips} geometry={strip} material={material('#cfe4e4', { r: 0.25 })} />
    </>
  )
}

/** Column and brackets of the spiral chute. */
function ChuteColumn() {
  const h = 1 + CHUTE.turns * CHUTE.pitch + 1
  const arms = useMemo(() => Array.from({ length: CHUTE.turns * 6 }, (_, i) => ({ s: S_MIN + (i + 0.5) * ((-S_MIN) / (CHUTE.turns * 6)), n: -CHUTE.R / 2, y: -0.14, floor: false })), [])
  return (
    <>
      <mesh geometry={useMemo(() => cyl(0.34, 0.34, h, 40), [h])} material={whiteMat} position={[0, h / 2, -CHUTE.R]} castShadow receiveShadow />
      <mesh geometry={useMemo(() => cyl(0.7, 0.8, 0.18, 40), [])} material={frameMat} position={[0, 0.09, -CHUTE.R]} receiveShadow />
      <Instances items={arms} geometry={useMemo(() => box(0.09, 0.09, CHUTE.R, 0.02, 1), [])} material={frameMat} cast />
    </>
  )
}

/** Belt frame, legs and the spiral slide. */
function Frame() {
  const w = BELT_W / 2
  const parts = useMemo(() => {
    const rail = (n, a, b) => sweep([[n - 0.05, -0.3], [n + 0.05, -0.3], [n + 0.05, 0.07], [n - 0.05, 0.07]], a, b, { close: true, caps: true })
    const guard = (n) => sweep([[n - 0.035, -0.1], [n + 0.035, -0.1], [n + 0.035, 0.3], [n - 0.035, 0.3]], S_MIN, 0.2, { close: true, caps: true, step: 0.2 })
    return {
      rails: [rail(w + 0.06, 0, DOCK), rail(-w - 0.06, 0, DOCK)],
      line: sweep([[w + 0.115, -0.19], [w + 0.115, -0.09]], 0.05, DOCK - 0.05),
      guards: [guard(w + 0.02), guard(-w - 0.02)],
      slide: sweep([[w, 0], [-w, 0], [-w, -0.08], [w, -0.08]], S_MIN, 0.2, { close: true, step: 0.2 })
    }
  }, [w])
  const legs = useMemo(() => { const out = []; for (let s = 1; s < DOCK; s += 2.4) for (const n of [-w, w]) out.push({ s, n: n * 0.98, y: 0.4 }); return out }, [w])
  return (
    <>
      {parts.rails.map((g, i) => <mesh key={i} geometry={g} material={frameMat} castShadow receiveShadow />)}
      <mesh geometry={parts.line} material={orangeMat} />
      {parts.guards.map((g, i) => <mesh key={i} geometry={g} material={orangeMat} castShadow receiveShadow />)}
      <mesh geometry={parts.slide} material={whiteMat} castShadow receiveShadow />
      <Instances items={legs} geometry={useMemo(() => box(0.1, 0.84, 0.1, 0.02, 1), [])} material={frameMat} />
    </>
  )
}

export default function Hall() {
  return (
    <>
      <Floor /><Shell /><Racks /><Stations /><Portals /><ChuteColumn /><Tunnel /><Frame />
    </>
  )
}
