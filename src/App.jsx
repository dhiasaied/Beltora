import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { useLayout } from './hooks/useLayout.js'
import { useRoute } from './hooks/useRoute.js'
import { useScroll } from './hooks/useScroll.js'
import { useStore } from './lib/store.js'
import { Captions, Rail, Tags } from './components/ui/Belt.jsx'
import CheckoutPanel from './components/ui/CheckoutPanel.jsx'
import Footer from './components/ui/Footer.jsx'
import GoodsPage, { SavedPage } from './components/ui/Goods.jsx'
import Header from './components/ui/Header.jsx'
import ItemPanel from './components/ui/ItemPanel.jsx'
import OrdersPage from './components/ui/Orders.jsx'
import ParcelPanel from './components/ui/ParcelPanel.jsx'
import SentPanel, { Sending } from './components/ui/SentPanel.jsx'

const Stage = lazy(() => import('./components/scene/Stage.jsx'))

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

/** If the 3D part fails, the store carries on as a normal catalogue. */
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function App() {
  const [flat, setFlat] = useState(() => !hasWebGL())
  return flat ? <FlatStore /> : <HallStore onFail={() => setFlat(true)} />
}

function useKeys() {
  useEffect(() => {
    const key = (e) => {
      const st = useStore.getState()
      if (e.key === 'Escape') { if (st.overlay) st.hide(); else if (st.view === 'checkout') st.openParcel(); else st.close() }
      if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); document.getElementById('search')?.focus() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
}

const Notice = () => <p className="sr" role="status">{useStore((s) => s.notice)}</p>

function HallStore({ onFail }) {
  const { track } = useLayout()
  useScroll(); useRoute(); useKeys()
  const { view, overlay, item, ready } = useStore()
  const free = view === 'belt' && !overlay
  return (
    <>
      <Header />
      <Guard onFail={onFail}><Suspense fallback={null}><Stage /></Suspense></Guard>
      <div className="hall" inert={!free} data-hidden={!free}><Tags /><Captions /><Rail /></div>
      <div style={{ height: track }} aria-hidden="true" /><div className="screen" aria-hidden="true" />
      <div inert={!free}><Footer /></div>
      {view === 'item' && item && <ItemPanel key={item} id={item} fly />}
      {view === 'item' && <p className="turn-hint">Drag to turn it</p>}
      {view === 'parcel' && <ParcelPanel />}
      {view === 'checkout' && <CheckoutPanel />}
      {view === 'sending' && <Sending />}
      {view === 'sent' && <SentPanel />}
      <Pages />
      <Notice />
      <div className="veil" data-gone={ready} aria-hidden={ready}><p>Starting the belt</p><div className="veil-belt"><i /><i /><i /></div></div>
    </>
  )
}

function Pages({ flat = false }) {
  const overlay = useStore((s) => s.overlay)
  if (overlay === 'orders') return <OrdersPage />
  if (overlay === 'saved') return <SavedPage />
  if (overlay === 'goods' || flat) return <GoodsPage closable={!flat} />
  return null
}

function FlatStore() {
  useKeys()
  const { view, item } = useStore()
  useEffect(() => { if (view === 'sending') useStore.getState().sent() }, [view])
  return (
    <>
      <Header />
      <Pages flat />
      {view === 'item' && <ItemPanel key={item} id={item} fly={false} />}
      {view === 'parcel' && <ParcelPanel />}
      {view === 'checkout' && <CheckoutPanel />}
      {view === 'sent' && <SentPanel />}
      <Notice />
    </>
  )
}
