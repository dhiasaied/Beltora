import { useMemo } from 'react'
import { DEPARTMENTS } from '../../data/departments.js'
import { PRODUCTS } from '../../data/products.js'
import { priceOf } from '../../lib/deals.js'
import { euros } from '../../lib/money.js'
import { browse, SORTS } from '../../lib/search.js'
import { useStore } from '../../lib/store.js'
import { Photo, Price, SaveButton } from './bits.jsx'
import Page from './Page.jsx'

const TOP = Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 1000) * 10

export function Card({ p }) {
  const { open, add } = useStore.getState()
  const colour = useStore((s) => s.colours[p.id]) ?? p.colours[0][0]
  const deal = priceOf(p.id).was != null
  const inside = useStore((s) => s.lines.filter((l) => l.id === p.id).reduce((n, l) => n + l.qty, 0))
  return (
    <li className="card">
      <button type="button" className="shot" onClick={() => open(p.id)} aria-label={`Look at ${p.name} in 3D`}><Photo id={p.id} colour={colour} size={300} />{deal && <span className="flag">Deal of the day</span>}</button>
      <SaveButton id={p.id} name={p.name} />
      <h3><button type="button" onClick={() => open(p.id)}>{p.name}</button></h3>
      <Price id={p.id} />
      <button type="button" className="secondary" onClick={() => add(p.id)}>{inside ? `Add another (${inside} in parcel)` : 'Add to parcel'}</button>
    </li>
  )
}

export default function GoodsPage({ closable }) {
  const b = useStore((s) => s.browse)
  const set = useStore((s) => s.setBrowse)
  const list = useMemo(() => browse(b, priceOf), [b])
  const name = b.dept === 'all' ? 'All goods' : DEPARTMENTS.find((d) => d.id === b.dept).name
  const title = b.q ? `Results for “${b.q}”` : b.deals ? 'Today’s deals' : name
  const max = b.max == null ? TOP : b.max / 100
  return (
    <Page title={title} closable={closable}>
      <div className="browse">
        <aside className="filters" aria-label="Filters">
          <div className="depts" role="group" aria-label="Department">
            {[{ id: 'all', name: 'All' }, ...DEPARTMENTS].map((d) => <button key={d.id} type="button" aria-pressed={b.dept === d.id} onClick={() => set({ dept: d.id })}>{d.name}</button>)}
          </div>
          <label className="range"><span>Up to <b>{euros(max * 100)}</b></span><input type="range" min={10} max={TOP} step={10} value={max} onChange={(e) => set({ max: +e.target.value >= TOP ? null : +e.target.value * 100 })} /></label>
          <label className="tick"><input type="checkbox" checked={b.deals} onChange={(e) => set({ deals: e.target.checked })} /><span>Today’s deals only</span></label>
        </aside>
        <div>
          <div className="bar"><p role="status">{list.length} {list.length === 1 ? 'product' : 'products'}</p><label>Sort <select value={b.sort} onChange={(e) => set({ sort: e.target.value })}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label></div>
          {list.length ? <ul className="cards">{list.map((p) => <Card key={p.id} p={p} />)}</ul> : (
            <div className="empty"><p>Nothing matches these filters. Try fewer words or a higher price.</p><button type="button" className="primary" onClick={() => set({ q: '', dept: 'all', max: null, deals: false })}>Clear everything</button></div>
          )}
        </div>
      </div>
    </Page>
  )
}

export function SavedPage() {
  const saved = useStore((s) => s.saved)
  const list = PRODUCTS.filter((p) => saved.includes(p.id))
  return (
    <Page title="Saved">
      {list.length ? <ul className="cards">{list.map((p) => <Card key={p.id} p={p} />)}</ul> : <div className="empty"><p>Nothing saved yet. Press the heart on a product to keep it here.</p></div>}
    </Page>
  )
}
