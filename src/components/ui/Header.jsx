import { useMemo, useRef, useState } from 'react'
import { DEPARTMENTS } from '../../data/departments.js'
import { countOf } from '../../lib/cart.js'
import { search } from '../../lib/search.js'
import { goTo } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import Icon, { Logo } from '../icons/Icon.jsx'
import { Photo, Price } from './bits.jsx'

function Search() {
  const { browse, setBrowse, show, open } = useStore.getState()
  const applied = useStore((s) => s.browse)
  const [q, setQ] = useState(browse.q)
  const [dept, setDept] = useState(browse.dept)
  const [seen, setSeen] = useState(applied)
  const [focus, setFocus] = useState(false)
  const [at, setAt] = useState(-1)
  const input = useRef()
  if (seen !== applied) { setSeen(applied); setQ(applied.q); setDept(applied.dept) }
  const hits = useMemo(() => (q.trim() ? search(q, dept).slice(0, 5) : []), [q, dept])
  const list = focus && q.trim().length > 0
  const go = () => { input.current.blur(); setFocus(false); setBrowse({ q: q.trim(), dept, deals: false, max: null, sort: 'match' }); show('goods') }
  const pick = (id) => { input.current.blur(); setFocus(false); setQ(''); open(id) }
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(hits.length - 1, i + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(-1, i - 1)) }
    if (e.key === 'Escape') { e.stopPropagation(); input.current.blur() }
  }
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); at >= 0 && hits[at] ? pick(hits[at].id) : go() }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false) }}>
      <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department to search">
        <option value="all">All</option>
        {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <input ref={input} id="search" type="search" value={q} placeholder="Search the belt" autoComplete="off" maxLength={60} enterKeyHint="search"
        role="combobox" aria-expanded={list} aria-controls="hits" aria-autocomplete="list" aria-activedescendant={at >= 0 ? `hit-${at}` : undefined} aria-label="Search products"
        onChange={(e) => { setQ(e.target.value); setAt(-1); setFocus(true) }} onFocus={() => setFocus(true)} onKeyDown={key} />
      <button type="submit" aria-label="Search"><Icon name="search" /></button>
      {list && (
        <ul id="hits" className="hits" role="listbox" aria-label="Suggestions">
          {hits.map((p, i) => (
            <li key={p.id} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(p.id)}>
              <Photo id={p.id} size={48} lazy={false} /><span>{p.name}</span><Price id={p.id} />
            </li>
          ))}
          {!hits.length && <li className="none" role="option" aria-selected="false">Nothing on the belt matches “{q.trim()}”.</li>}
        </ul>
      )}
    </form>
  )
}

export default function Header() {
  const count = useStore((s) => countOf(s.lines))
  const saved = useStore((s) => s.saved.length)
  const busy = useStore((s) => s.view === 'sending')
  const { show, openParcel, close, hide } = useStore.getState()
  const deals = () => { useStore.getState().setBrowse({ q: '', dept: 'all', deals: true, max: null, sort: 'match' }); show('goods') }
  const all = () => { useStore.getState().setBrowse({ q: '', dept: 'all', deals: false, max: null, sort: 'match' }); show('goods') }
  return (
    <header className="top" inert={busy}>
      <a className="brand" href="./" onClick={(e) => { e.preventDefault(); hide(); close(); goTo(0) }}><Logo /><span>beltora</span></a>
      <Search />
      <nav aria-label="Store">
        <button type="button" className="text" onClick={all}><Icon name="grid" /><span>All goods</span></button>
        <button type="button" className="text wide" onClick={deals}><span>Today’s deals</span></button>
        <button type="button" className="text" onClick={() => show('saved')}><Icon name="heart" /><span>Saved{saved > 0 && ` ${saved}`}</span></button>
        <button type="button" className="text" onClick={() => show('orders')}><Icon name="list" /><span>Orders</span></button>
        <button type="button" className="parcel" onClick={openParcel} aria-label={`Parcel, ${count} ${count === 1 ? 'item' : 'items'}`}><Icon name="carton" size={26} /><span className="label">Parcel</span><b key={count}>{count}</b></button>
      </nav>
    </header>
  )
}
