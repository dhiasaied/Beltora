import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { DEPARTMENTS } from '../../data/departments.js'
import { PRODUCTS, productsOf } from '../../data/products.js'
import { DOCK, S_END, stationS } from '../../lib/path.js'
import { goTo, stage } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'
import { Price } from './bits.jsx'

/** Shelf labels under the products. The camera loop moves them. */
export function Tags() {
  const open = useStore((s) => s.open)
  return (
    <div className="tags">
      {PRODUCTS.map((p) => (
        <button key={p.id} type="button" className="tag" data-on="false" inert ref={(el) => { el ? stage.tags.set(p.id, el) : stage.tags.delete(p.id) }} onClick={() => open(p.id)}>
          <span>{p.name}</span><Price id={p.id} />
        </button>
      ))}
    </div>
  )
}

function browseDept(id) {
  const st = useStore.getState()
  st.setBrowse({ q: '', dept: id, deals: false, max: null, sort: 'match' })
  st.show('goods')
}

/** Words that belong to the place you are standing in. */
export function Captions() {
  const dept = useStore((s) => s.dept)
  const hero = useRef(), dock = useRef()
  useEffect(() => {
    const tick = () => {
      const a = Math.max(0, 1 - stage.s / 3.2), b = Math.max(0, Math.min(1, (stage.s - (DOCK - 3.5)) / 2.5))
      hero.current.style.opacity = a; hero.current.style.transform = `translateY(${(1 - a) * -40}px)`; hero.current.inert = a < 0.5
      dock.current.style.opacity = b; dock.current.inert = b < 0.5
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])
  return (
    <div className="captions">
      <div className="hero" ref={hero}>
        <h1>Everything rides one belt.</h1>
        <p>{PRODUCTS.length} things for the house, the desk and the weekend. Pick one up, turn it round, and a robot carries it home with you.</p>
        <div className="row">
          <button type="button" className="primary" onClick={() => goTo(stationS(0), { duration: 2.4 })}>Start the belt</button>
          <button type="button" className="quiet" onClick={() => browseDept('all')}>See all goods</button>
        </div>
      </div>
      {DEPARTMENTS.map((d, i) => (
        <section key={d.id} className="dept" data-on={dept === i} inert={dept !== i} aria-label={d.name}>
          <h2 className="sr">{d.name}</h2>
          <p>{d.line}</p>
          <button type="button" className="quiet" onClick={() => browseDept(d.id)}>See all {productsOf(d.id).length}</button>
        </section>
      ))}
      <div className="dock" ref={dock}>
        <h2>The van leaves at six.</h2>
        <p>Order before 18:00 and your parcel is on it today.</p>
        <button type="button" className="primary" onClick={() => useStore.getState().openParcel()}>Open my parcel</button>
      </div>
    </div>
  )
}

/** A small copy of the belt: one stop per department, and a marker for where you are. */
export function Rail() {
  const dept = useStore((s) => s.dept)
  const dot = useRef()
  useEffect(() => {
    const tick = () => { if (dot.current) dot.current.style.left = `${(stage.s / S_END) * 100}%` }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])
  return (
    <nav className="rail" aria-label="Departments">
      <div className="track">
        {DEPARTMENTS.map((d, i) => (
          <button key={d.id} type="button" style={{ left: `${(stationS(i) / S_END) * 100}%`, '--c': d.wall }} aria-current={dept === i ? 'true' : undefined} onClick={() => goTo(stationS(i), { duration: 1.6 })}><i /><span>{d.name}</span></button>
        ))}
        <b ref={dot} aria-hidden="true"><Icon name="carton" size={18} /></b>
      </div>
    </nav>
  )
}
