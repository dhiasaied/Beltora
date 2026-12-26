import { useMemo } from 'react'
import { box, material, plane } from '../../models/kit.js'
import { canvas, FONT } from '../../models/textures.js'
import { INNER } from '../../lib/packing.js'
import { INK } from './palette.js'

const T = 0.022
export const OUT = { w: INNER.w + T * 2, d: INNER.d + T * 2 }
const board = material('#c99b66', { r: 0.92, bump: 'wood', bumpScale: 0.25 })
const inside = material('#d9b083', { r: 0.95 })
const tape = material('#ff8f2b', { r: 0.35 })

function label(order) {
  return canvas(512, 384, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = INK
    g.font = `700 46px ${FONT}`; g.fillText('BELTORA', 28, 62)
    g.font = `600 24px ${FONT}`; g.textAlign = 'right'; g.fillText(order.number, w - 28, 58); g.textAlign = 'left'
    g.fillRect(28, 82, w - 56, 4)
    g.font = `700 38px ${FONT}`; g.fillText(order.address.name.slice(0, 24), 28, 142)
    g.font = `500 28px ${FONT}`; g.fillText(order.address.street.slice(0, 32), 28, 184); g.fillText(`${order.address.zip} ${order.address.city}`.slice(0, 32), 28, 222)
    // bars made from the order number, for looks
    let x = 28
    for (let i = 0; x < w - 40; i++) { const c = order.number.charCodeAt(i % order.number.length) * (i + 3); g.fillRect(x, 256, 2 + (c % 4) * 2, 100); x += 6 + (c % 5) * 2 + (c % 4) }
  })
}

/** Open carton. `refs` receives the moving parts: four flaps, the tape and the label. */
export default function Carton({ height, refs, order }) {
  const g = useMemo(() => {
    const { w, d } = OUT
    return {
      base: box(w, T, d, 0.004, 1), long: box(w, height, T, 0.004, 1), short: box(T, height, d, 0.004, 1),
      flapL: box(w, T * 0.7, d / 2 - 0.004, 0.004, 1).translate(0, 0, d / 4), flapS: box(w * 0.3, T * 0.7, d - T * 2, 0.004, 1).translate(w * 0.15, 0, 0),
      tape: box(w + 0.012, 0.006, 0.13, 0.002, 1), side: box(0.006, 0.16, 0.13, 0.002, 1), label: plane(0.56, 0.42), mark: plane(0.5, 0.17)
    }
  }, [height])
  const map = useMemo(() => (order ? label(order) : null), [order])
  const mark = useMemo(() => canvas(512, 170, (c) => { c.fillStyle = '#6b431c'; c.font = `700 118px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('beltora', 256, 82) }), [])
  const set = (name) => (el) => { refs.current[name] = el }
  const { w, d } = OUT
  return (
    <group>
      <mesh geometry={g.base} material={inside} position-y={T / 2} receiveShadow />
      {[1, -1].map((s) => <mesh key={s} geometry={g.long} material={board} position={[0, height / 2, s * (d / 2 - T / 2)]} castShadow receiveShadow />)}
      {[1, -1].map((s) => <mesh key={s} geometry={g.short} material={board} position={[s * (w / 2 - T / 2), height / 2, 0]} castShadow receiveShadow />)}
      <mesh geometry={g.mark} position={[0, height * 0.42, d / 2 + 0.002]}><meshStandardMaterial map={mark} transparent roughness={0.9} /></mesh>
      {/* flaps hinge on the rim: 0 is closed, open is past vertical */}
      <group position={[-w / 2, height, 0]} ref={set('left')}><mesh geometry={g.flapS} material={board} castShadow receiveShadow /></group>
      <group position={[w / 2, height, 0]} rotation-y={Math.PI}><group ref={set('right')}><mesh geometry={g.flapS} material={board} castShadow receiveShadow /></group></group>
      <group position={[0, height + T, -d / 2]} ref={set('back')}><mesh geometry={g.flapL} material={board} castShadow receiveShadow /></group>
      <group position={[0, height + T, d / 2]} rotation-y={Math.PI}><group ref={set('front')}><mesh geometry={g.flapL} material={board} castShadow receiveShadow /></group></group>
      <group position={[-w / 2 - 0.006, height + T * 1.6, 0]} ref={set('tape')} scale-x={0.001}>
        <mesh geometry={g.tape} material={tape} position-x={w / 2 + 0.006} />
        <mesh geometry={g.side} material={tape} position={[0.002, -0.08, 0]} /><mesh geometry={g.side} material={tape} position={[w + 0.01, -0.08, 0]} />
      </group>
      <group position={[-w * 0.18, height + T * 1.75, d * 0.2]} rotation-x={-Math.PI / 2} ref={set('label')} scale={0.001}>
        {map && <mesh geometry={g.label}><meshStandardMaterial map={map} roughness={0.6} /></mesh>}
      </group>
    </group>
  )
}
