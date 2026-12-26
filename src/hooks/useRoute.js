import { useEffect } from 'react'
import { productById } from '../data/products.js'
import { stopFor } from '../lib/path.js'
import { goTo } from '../lib/stage.js'
import { useStore } from '../lib/store.js'

const write = ({ view, overlay, item }) => (overlay ? `#${overlay}` : view === 'item' ? `#item=${item}` : view === 'parcel' || view === 'checkout' ? `#${view}` : '')

function read() {
  const h = location.hash.slice(1)
  const st = useStore.getState()
  if (st.view === 'sending') return
  if (h.startsWith('item=') && Object.hasOwn(productById, h.slice(5))) st.open(h.slice(5))
  else if (['goods', 'orders', 'saved'].includes(h)) st.show(h)
  else if (h === 'parcel') st.openParcel()
  else if (h === 'checkout' && st.lines.length) st.openCheckout()
  else { st.hide(); st.close() }
}

/** Keeps the address in step with the view, so the back button and shared links work. */
export function useRoute() {
  useEffect(() => {
    if (location.hash) read()
    const off = useStore.subscribe((now, old) => {
      if (now.view === old.view && now.overlay === old.overlay && now.item === old.item) return
      const h = write(now)
      if (h !== location.hash) history.pushState(null, '', h || location.pathname + location.search)
    })
    window.addEventListener('popstate', read)
    return () => { off(); window.removeEventListener('popstate', read) }
  }, [])

  // opening a product runs the belt to it
  const view = useStore((s) => s.view)
  const item = useStore((s) => s.item)
  const ready = useStore((s) => s.ready)
  useEffect(() => { if (view === 'item' && item && ready) goTo(stopFor(item), { duration: 1.3 }) }, [view, item, ready])
}
