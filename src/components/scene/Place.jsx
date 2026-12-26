import { useMemo } from 'react'
import { at } from '../../lib/path.js'

/** Stands its children at a fixed point of the hall, facing the customer. */
export default function Place({ s, n = 0, y = 0, floor = true, children }) {
  const p = useMemo(() => at(s, n, y, floor), [s, n, y, floor])
  return <group position={[p.x, p.y, p.z]} rotation-y={-p.h}>{children}</group>
}
