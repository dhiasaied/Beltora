import { Suspense, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import CameraRig from './CameraRig.jsx'
import Cart from './Cart.jsx'
import Dock from './Dock.jsx'
import Goods from './Goods.jsx'
import Gripper from './Gripper.jsx'
import Hall from './Hall.jsx'
import Lights from './Lights.jsx'
import Moving from './Moving.jsx'
import { HALL } from './palette.js'

/** Tells the page when the first frames are on screen. */
function Ready() {
  const three = useThree()
  const [n, setN] = useState(0)
  useFrame(() => { if (n < 3) setN(n + 1) })
  useEffect(() => { if (n === 3) useStore.getState().setReady() }, [n])
  useEffect(() => { if (new URLSearchParams(location.search).has('debug')) window.__beltora = { three, stage, useStore } }, [three])
  return null
}

export default function Stage() {
  const small = typeof innerWidth !== 'undefined' && innerWidth < 760
  const top = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75)
  const [dpr, setDpr] = useState(top)
  const covered = useStore((s) => s.overlay !== null)
  return (
    <div className="stage" aria-hidden="true">
      <Canvas shadows="percentage" dpr={dpr} frameloop={covered ? 'never' : 'always'} gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.95 }} camera={{ fov: 30, near: 0.3, far: 90 }}>
        <color attach="background" args={[HALL]} />
        <fog attach="fog" args={[HALL, 22, 62]} />
        <PerformanceMonitor bounds={() => [40, 57]} onDecline={() => setDpr((d) => Math.max(0.8, d - 0.25))} onIncline={() => setDpr((d) => Math.min(top, d + 0.25))} flipflops={4} />
        <CameraRig />
        <Lights small={small} />
        <Suspense fallback={null}>
          <Hall /><Moving /><Dock /><Goods /><Cart /><Gripper /><Ready />
        </Suspense>
      </Canvas>
    </div>
  )
}
