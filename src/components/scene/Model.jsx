import { getModel } from '../../models/index.js'

/** A catalogue product in one colour. Geometry is merged by material, so most products are 3 to 8 draw calls. */
export default function Model({ id, hex, cast = true, ...props }) {
  const { meshes } = getModel(id, hex)
  return (
    <group {...props}>
      {meshes.map((m, i) => <mesh key={i} geometry={m.geometry} material={m.material} castShadow={cast} receiveShadow />)}
    </group>
  )
}
