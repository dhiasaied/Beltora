import { useEffect } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { stage } from '../lib/stage.js'
import { useStore } from '../lib/store.js'

/** Smooth scrolling, driven by the GSAP clock. The page is locked while a panel is open. */
export function useScroll() {
  const locked = useStore((s) => s.view !== 'belt' || s.overlay !== null)
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false, lerp: stage.reduced ? 1 : 0.1, smoothWheel: !stage.reduced })
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    stage.lenis = lenis
    return () => { gsap.ticker.remove(tick); lenis.destroy(); stage.lenis = null }
  }, [])
  useEffect(() => {
    if (locked) stage.lenis?.stop()
    else stage.lenis?.start()
    document.documentElement.classList.toggle('locked', locked)
  }, [locked])
}
