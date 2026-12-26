import { useEffect, useState } from 'react'
import { S_END } from '../lib/path.js'
import { goTo, stage } from '../lib/stage.js'

const measure = () => {
  const w = document.documentElement.clientWidth, h = window.innerHeight
  return { w, h, tall: w / h < 0.8, unit: Math.round(h * (w / h < 0.8 ? 0.15 : 0.1)) }
}

/** Length of the scroll track. Address bars that slide in and out on phones do not change it. */
export function useLayout() {
  const [m, set] = useState(() => { const v = measure(); stage.unit = v.unit; return v })
  useEffect(() => {
    const on = () => set((old) => {
      const v = measure()
      if (v.w === old.w && Math.abs(v.h - old.h) < 140) return old
      return v
    })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  useEffect(() => {
    if (stage.unit === m.unit) return
    const s = stage.s
    stage.unit = m.unit
    requestAnimationFrame(() => { stage.lenis?.resize(); goTo(s, { immediate: true }) })
  }, [m])
  return { ...m, track: S_END * m.unit }
}
