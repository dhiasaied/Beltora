import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { placeMatrix } from './sweep.js'

const tint = new THREE.Color()

/** One draw call for many copies. `items`: [{ s, n, y, turn, scale, color }] */
export default function Instances({ items, geometry, material, cast = false, receive = true, order = 0, innerRef }) {
  const own = useRef()
  const ref = innerRef ?? own
  useLayoutEffect(() => {
    const mesh = ref.current
    items.forEach((it, i) => { mesh.setMatrixAt(i, placeMatrix(it)); if (it.color) mesh.setColorAt(i, tint.set(it.color)) })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items, ref])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={cast} receiveShadow={receive} renderOrder={order} />
}
