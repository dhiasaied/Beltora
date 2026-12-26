import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { PRODUCTS, colourOf, productById } from '../../data/products.js'
import { at, productS, SLOT } from '../../lib/path.js'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import { getModel } from '../../models/index.js'
import Model from './Model.jsx'

const REACH = 13

/** The 24 products riding the belt. One loop moves them all. */
export default function Goods() {
  const refs = useRef({})
  const [near, setNear] = useState('')
  const hover = useRef(null)
  const p = useMemo(() => ({}), [])

  useFrame((_, dt) => {
    const { view, item } = useStore.getState()
    let list = ''
    for (const { id } of PRODUCTS) {
      const s = productS(id, stage.s)
      if (Math.abs(s - stage.s) < REACH || SLOT[id].stop < 24) list += id + ' '
      const g = refs.current[id]
      if (!g) continue
      at(s, 0, 0.01, false, p)
      const held = item === id && view === 'item'
      const up = hover.current === id && view === 'belt' ? 1 : 0
      g.userData.lift = MathUtils.damp(g.userData.lift ?? 0, up, 9, dt)
      g.userData.size = held ? 0 : MathUtils.damp(g.userData.size ?? 1, 1, 7, dt)
      g.position.set(p.x, p.y + g.userData.lift * 0.14, p.z)
      g.rotation.y = -p.h - 0.28 + g.userData.lift * 0.35
      g.scale.setScalar(Math.max(0.001, g.userData.size))
      g.visible = !held
    }
    if (list !== near) setNear(list)
  })

  const on = near.split(' ').filter(Boolean)
  return on.map((id) => <Item key={id} id={id} bind={(g) => { refs.current[id] = g }} hover={hover} />)
}

function Item({ id, bind, hover }) {
  const colour = useStore((s) => s.colours[id])
  const hex = colourOf(productById[id], colour)[1]
  const { size } = getModel(id, hex)
  const enter = (e) => { if (e.pointerType === 'touch' || useStore.getState().view !== 'belt') return; e.stopPropagation(); hover.current = id; document.body.style.cursor = 'pointer' }
  const leave = () => { if (hover.current === id) { hover.current = null; document.body.style.cursor = '' } }
  const click = (e) => {
    const st = useStore.getState()
    if (st.view !== 'belt' || e.delta > 8) return
    e.stopPropagation(); leave(); st.open(id)
  }
  return (
    <group ref={bind}>
      <Model id={id} hex={hex} />
      <mesh position-y={size.y / 2} onPointerOver={enter} onPointerOut={leave} onClick={click} visible={false}>
        <boxGeometry args={[size.x * 1.05, size.y * 1.05, size.z * 1.1]} />
      </mesh>
    </group>
  )
}
