import { productById } from '../../data/products.js'
import { countOf, keyOf, totals } from '../../lib/cart.js'
import { priceOf } from '../../lib/deals.js'
import { FREE_FROM } from '../../lib/delivery.js'
import { euros, money } from '../../lib/money.js'
import { useStore } from '../../lib/store.js'
import { Panel, Photo, Quantity } from './bits.jsx'

export default function ParcelPanel() {
  const lines = useStore((s) => s.lines)
  const { close, openCheckout, setQty, show, open } = useStore.getState()
  const t = totals(lines)
  const n = countOf(lines)
  const left = FREE_FROM - t.goods
  return (
    <Panel title={n ? `Your parcel, ${n} ${n === 1 ? 'item' : 'items'}` : 'Your parcel'} onClose={close} className="parcel-panel" footer={n > 0 && (
      <>
        <dl className="sums"><div><dt>Goods</dt><dd>{euros(t.goods)}</dd></div><div><dt>Standard delivery</dt><dd>{money(t.shipping)}</dd></div><div className="total"><dt>Total</dt><dd>{euros(t.total)}</dd></div></dl>
        <button type="button" className="primary full" onClick={openCheckout}>Go to delivery</button>
      </>
    )}>
      {n === 0 ? (
        <div className="empty"><p>The carton is empty. Pick something off the belt and the arm will pack it.</p><button type="button" className="primary" onClick={() => show('goods')}>See all goods</button></div>
      ) : (
        <>
          {left > 0 && <p className="hint">Add {euros(left)} more and standard delivery is free.</p>}
          <ul className="lines">
            {lines.map((l) => {
              const p = productById[l.id], k = keyOf(l.id, l.colour)
              return (
                <li key={k}>
                  <button type="button" className="pic" onClick={() => { useStore.getState().pickColour(l.id, l.colour); open(l.id) }} aria-label={`Look at ${p.name}`}><Photo id={l.id} colour={l.colour} size={76} /></button>
                  <div><b>{p.name}</b><span>{l.colour}</span><Quantity value={l.qty} min={0} onChange={(q) => setQty(k, q)} label={`Quantity of ${p.name}`} /></div>
                  <strong>{euros(priceOf(l.id).now * l.qty)}</strong>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Panel>
  )
}
