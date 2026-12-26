import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { at } from '../../lib/path.js'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'

const p = {}

/** Daylight from the roof. The shadow camera travels with the customer, so it can stay small and sharp. */
export default function Lights({ small }) {
  const sun = useRef()
  useFrame(() => {
    const l = sun.current
    const s = useStore.getState().view === 'sending' ? stage.cart.s : stage.s
    at(Math.round(s * 4) / 4 + (s < 6 ? 1 : 0), 0.4, 0.8, true, p)
    l.target.position.set(p.x, p.y, p.z)
    l.position.set(p.x - 5, p.y + 11, p.z + 7.5)
    l.target.updateMatrixWorld()
  })
  return (
    <>
      <hemisphereLight args={['#ffffff', '#b8c4c0', 0.75]} />
      <directionalLight ref={sun} color="#fff3df" intensity={2.3} castShadow shadow-mapSize={small ? [1024, 1024] : [1536, 1536]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 8, -8, 1, 30]} />
      </directionalLight>
      <Environment frames={1} resolution={256} environmentIntensity={0.7}>
        <color attach="background" args={['#aebbba']} />
        {[-6, 0, 6].map((x) => <Lightformer key={x} form="rect" intensity={3.2} position={[x, 7, 1]} rotation-x={Math.PI / 2} scale={[2.6, 14, 1]} />)}
        <Lightformer form="rect" intensity={1.6} position={[-9, 2, 5]} rotation-y={Math.PI / 2} scale={[9, 5, 1]} color="#fff0dc" />
        <Lightformer form="rect" intensity={1.1} position={[0, 2, 10]} rotation-y={Math.PI} scale={[14, 3, 1]} />
        <Lightformer form="rect" intensity={0.5} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} color="#8d9a98" />
      </Environment>
    </>
  )
}
