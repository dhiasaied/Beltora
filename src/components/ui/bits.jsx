import { useEffect, useRef } from 'react'
import { thumb } from '../../data/products.js'
import { priceOf } from '../../lib/deals.js'
import { euros } from '../../lib/money.js'
import { stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'

export function Price({ id, big = false }) {
  const { now, was } = priceOf(id)
  return (
    <span className={big ? 'price big' : 'price'}>
      <span className={was ? 'now deal' : 'now'}>{euros(now)}</span>
      {was && <s><span className="sr">Before </span>{euros(was)}</s>}
    </span>
  )
}

export const Photo = ({ id, colour, size = 88, lazy = true }) => <img className="photo" src={thumb(id, colour)} width={size} height={size} alt="" loading={lazy ? 'lazy' : undefined} decoding="async" />

export function Quantity({ value, onChange, label, min = 1, max = 9 }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min && min > 0} aria-label={value === 1 && min === 0 ? 'Remove' : 'One less'}><Icon name={value === 1 && min === 0 ? 'bin' : 'minus'} size={18} /></button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more"><Icon name="plus" size={18} /></button>
    </div>
  )
}

export function SaveButton({ id, name }) {
  const on = useStore((s) => s.saved.includes(id))
  const toggle = useStore((s) => s.toggleSaved)
  return <button type="button" className="icon-button save" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => toggle(id)}><Icon name="heart" filled={on} /></button>
}

/** Side sheet on wide screens, bottom sheet on phones. Tells the camera how much room is left. */
export function Panel({ title, onClose, children, footer, className = '' }) {
  const ref = useRef()
  useEffect(() => {
    const back = document.activeElement
    ref.current.focus({ preventScroll: true })
    const size = () => {
      const r = ref.current.getBoundingClientRect()
      const side = r.height > innerHeight * 0.7 && r.width < innerWidth * 0.7
      const top = (document.querySelector('.top')?.offsetHeight ?? 0) / innerHeight
      const w = side ? 1 - (r.width + 16) / innerWidth : 1
      const h = Math.max(0.22, 1 - top - (side ? 0 : r.height / innerHeight))
      stage.free = { w, h, cx: w / 2, cy: top + h / 2 }
    }
    size()
    const watch = new ResizeObserver(size)
    watch.observe(ref.current); window.addEventListener('resize', size)
    return () => { watch.disconnect(); window.removeEventListener('resize', size); stage.free = { w: 1, h: 1, cx: 0.5, cy: 0.5 }; if (back?.isConnected) back.focus({ preventScroll: true }) }
  }, [])
  return (
    <section ref={ref} className={`panel ${className}`} tabIndex={-1} aria-label={title} data-lenis-prevent>
      <header className="panel-head"><h2>{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></header>
      <div className="panel-body">{children}</div>
      {footer && <div className="panel-foot">{footer}</div>}
    </section>
  )
}
