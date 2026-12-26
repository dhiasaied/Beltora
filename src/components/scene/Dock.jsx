import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { at, DOCK } from '../../lib/path.js'
import { stage } from '../../lib/stage.js'
import { box, cyl, extrude, gloss, lathe, material, outline, plane, rubber, steel } from '../../models/kit.js'
import { canvas, FONT } from '../../models/textures.js'
import Place from './Place.jsx'
import Instances from './Instances.jsx'
import { darkMat, INK, orangeMat, whiteMat } from './palette.js'

const W = 2.1
const p = {}

/** Delivery van. x runs forward, the cargo opening is at x = 0. */
function Van() {
  const van = useRef(), doors = useRef([]), wheels = useRef([])
  const g = useMemo(() => {
    const wall = outline([[0, 0.62], [3.3, 0.62], [3.3, 2.62], [3.1, 2.7], [0.05, 2.7], [0, 2.65], [0, 0.62]])
    const cab = outline([[3.3, 0.5], [5.3, 0.5], [5.42, 0.55, 5.42, 0.75], [5.4, 1.15], [5.36, 1.3, 5.1, 1.38], [4.72, 1.5], [4.2, 2.45], [4.1, 2.56, 3.9, 2.58], [3.3, 2.6], [3.3, 0.5]])
    const glass = outline([[3.62, 1.5], [4.5, 1.5], [4.08, 2.3], [4.02, 2.38, 3.92, 2.38], [3.62, 2.38], [3.62, 1.5]])
    const screen = new THREE.PlaneGeometry(W * 0.86, 1.02)
    return {
      side: extrude(wall, 0.07, 0.02), cab: extrude(cab, W, 0.09), glass: extrude(glass, W + 0.02, 0.005), screen,
      floor: box(3.3, 0.08, W - 0.1, 0.02, 1), roof: box(3.3, 0.07, W, 0.03, 2), door: box(0.06, 2.0, W / 2 - 0.02, 0.02, 2).translate(0, 0, W / 4), chassis: box(5.0, 0.2, W * 0.86, 0.05, 2),
      tyre: lathe([[0.2, -0.13], [0.36, -0.13], [0.41, -0.08], [0.41, 0.08], [0.36, 0.13], [0.2, 0.13]], 40), rim: cyl(0.23, 0.23, 0.27, 32), nut: cyl(0.07, 0.07, 0.3, 6), stripe: box(3.2, 0.16, 0.02, 0.005, 1),
      arch: cyl(0.5, 0.5, W + 0.06, 36), lamp: box(0.05, 0.17, 0.4, 0.03, 2), tail: box(0.05, 0.3, 0.09, 0.02, 2), bumper: box(0.2, 0.22, W + 0.02, 0.07, 3), mirror: box(0.1, 0.3, 0.16, 0.04, 2), logo: plane(2.5, 0.78), handle: box(0.16, 0.035, 0.03, 0.01, 1)
    }
  }, [])
  const logo = useMemo(() => canvas(1024, 320, (c) => { c.fillStyle = '#fff'; c.font = `700 270px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('beltora', 512, 150) }), [])
  const paint = gloss('#17505c')
  const glassMat = material('#15252b', { r: 0.08, coat: 1 })
  useFrame(() => {
    const { drive, doors: open } = stage.van
    at(DOCK + 0.55 + drive * 24, 0, 0, true, p)
    van.current.position.set(p.x, Math.sin(drive * 60) * 0.012 * (drive > 0 && drive < 1 ? 1 : 0), p.z)
    van.current.rotation.y = -p.h
    doors.current[0].rotation.y = -(0.02 + open * 2.75)
    doors.current[1].rotation.y = 0.02 + open * 2.75
    for (const w of wheels.current) w.rotation.z = (-drive * 24) / 0.41
  })
  return (
    <group ref={van}>
      {[-1, 1].map((s) => <mesh key={s} geometry={g.side} material={paint} position-z={s * (W / 2 - 0.035)} castShadow receiveShadow />)}
      <mesh geometry={g.roof} material={paint} position={[1.65, 2.68, 0]} castShadow />
      <mesh geometry={g.floor} material={whiteMat} position={[1.65, 0.7, 0]} receiveShadow />
      <mesh geometry={g.cab} material={paint} castShadow receiveShadow />
      <mesh geometry={g.glass} material={glassMat} />
      <mesh geometry={g.screen} material={glassMat} position={[4.5, 1.98, 0]} rotation={[0, Math.PI / 2, 0]} onUpdate={(m) => { m.rotation.set(-1.08, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2; m.rotation.x = -0.5 }} />
      <mesh geometry={g.chassis} material={darkMat} position={[2.7, 0.52, 0]} castShadow />
      <mesh geometry={g.bumper} material={darkMat} position={[5.38, 0.55, 0]} /><mesh geometry={g.bumper} material={darkMat} position={[0.02, 0.56, 0]} />
      {[1, 4.45].flatMap((x) => [-1, 1].map((s) => (
        <group key={`${x}${s}`} position={[x, 0.41, s * (W / 2 - 0.1)]}>
          <mesh geometry={g.arch} material={darkMat} rotation-x={Math.PI / 2} scale={[1, 0.1, 1]} position-y={0.05} />
          <group ref={(el) => { if (el && !wheels.current.includes(el)) wheels.current.push(el) }}>
            <mesh geometry={g.tyre} material={rubber()} rotation-x={Math.PI / 2} castShadow /><mesh geometry={g.rim} material={steel('#d5d9da', 0.4)} rotation-x={Math.PI / 2} /><mesh geometry={g.nut} material={darkMat} rotation-x={Math.PI / 2} />
          </group>
        </group>
      )))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={g.lamp} material={material('#fff7dd', { glow: 0.8 })} position={[5.4, 0.98, s * 0.76]} />
          <mesh geometry={g.tail} material={material('#e2402a', { glow: 0.6 })} position={[-0.02, 1.0, s * (W / 2 - 0.06)]} />
          <mesh geometry={g.mirror} material={darkMat} position={[4.4, 1.62, s * (W / 2 + 0.14)]} />
          <mesh geometry={g.handle} material={darkMat} position={[3.6, 1.35, s * (W / 2 + 0.01)]} />
          <group position={[0, 1.66, -s * (W / 2 - 0.03)]} ref={(el) => { doors.current[s < 0 ? 1 : 0] = el }}><mesh geometry={g.door} material={paint} scale-z={s} castShadow /></group>
          <mesh geometry={g.stripe} material={orangeMat} position={[1.66, 0.98, s * (W / 2 + 0.016)]} />
          <mesh geometry={g.logo} position={[1.66, 1.75, s * (W / 2 + 0.024)]} rotation-y={s < 0 ? Math.PI : 0}><meshStandardMaterial map={logo} transparent roughness={0.5} /></mesh>
        </group>
      ))}
    </group>
  )
}

/** Three roller doors behind the van, one of them open to the street. */
function Doors() {
  const wall = useMemo(() => box(20, 6.4, 0.3, 0.02, 1), [])
  const ribs = useMemo(() => [-5.4, 5.4].flatMap((x) => Array.from({ length: 15 }, (_, i) => ({ s: DOCK + 3 + x, n: -3.55, y: 0.14 + i * 0.27 }))), [])
  const rib = useMemo(() => box(3.7, 0.25, 0.08, 0.03, 2), [])
  const numbers = useMemo(() => ['A', 'B', 'C'].map((t) => canvas(128, 128, (g) => { g.fillStyle = INK; g.font = `700 112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 70) })), [])
  return (
    <>
      <Place s={DOCK + 3} n={-3.8}>
        <mesh geometry={wall} material={material('#ffc83d', { r: 0.85 })} position-y={3.2} receiveShadow />
        <mesh geometry={box(3.9, 4.15, 0.1, 0.02, 1)} material={material('#bfe3f2', { glow: 0.55 })} position={[0, 2.07, 0.14]} />
        <mesh geometry={box(3.9, 0.9, 0.12, 0.02, 1)} material={material('#8fb08a', { glow: 0.25 })} position={[0, 0.45, 0.15]} />
        <mesh geometry={box(4.1, 0.5, 0.4, 0.06, 2)} material={whiteMat} position={[0, 4.35, 0.3]} castShadow />
        {[-5.4, 0, 5.4].map((x, i) => <mesh key={x} position={[x, 5.25, 0.17]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial map={numbers[i]} transparent /></mesh>)}
        {[-7.45, -3.35, -2.05, 2.05, 3.35, 7.45].map((x) => <mesh key={x} geometry={box(0.18, 4.3, 0.3, 0.04, 2)} material={darkMat} position={[x, 2.15, 0.22]} castShadow />)}
      </Place>
      <Instances items={ribs} geometry={rib} material={whiteMat} />
      <Place s={DOCK - 0.15}><mesh geometry={cyl(0.12, 0.12, 1.7, 28)} material={orangeMat} position-y={0.87} rotation-x={Math.PI / 2} /></Place>
    </>
  )
}

export default function Dock() {
  return <><Van /><Doors /></>
}
