/** Live values shared by the 3D loop and the page. Plain object on purpose: nothing here re-renders React. */
export const stage = {
  /** customer position along the belt, metres */
  s: 0,
  /** pixels of scroll per metre */
  unit: 80,
  /** robot cart */
  cart: { s: -2, n: 2.4, free: false, carton: { x: 0, y: 0, z: 0, k: 0 } },
  /** product in the gripper */
  hold: { k: 0, fly: 0, turn: 0, tilt: 0, zoom: 1, drop: 0 },
  van: { drive: 0, doors: 0 },
  /** part of the window that the header and panels leave free, and its middle, all 0..1 */
  free: { w: 1, h: 1, cx: 0.5, cy: 0.5 },
  tags: new Map(),
  lenis: null,
  reduced: typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function goTo(s, { duration = 1.2, immediate = false } = {}) {
  const y = s * stage.unit
  const quick = immediate || stage.reduced
  if (stage.lenis) stage.lenis.scrollTo(y, { duration, immediate: quick, force: true, lock: !quick })
  else window.scrollTo(0, y)
}
