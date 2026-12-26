import { useEffect, useRef } from 'react'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'

/** Full page that covers the hall. The 3D loop rests while one is open. */
export default function Page({ title, children, closable = true }) {
  const hide = useStore((s) => s.hide)
  const ref = useRef()
  useEffect(() => { ref.current.focus({ preventScroll: true }) }, [])
  return (
    <main ref={ref} className="page" tabIndex={-1} aria-label={title} data-lenis-prevent>
      <div className="page-in">
        <header className="page-head"><h1>{title}</h1>{closable && <button type="button" className="quiet" onClick={hide}><Icon name="close" size={18} />Back to the belt</button>}</header>
        {children}
      </div>
    </main>
  )
}
