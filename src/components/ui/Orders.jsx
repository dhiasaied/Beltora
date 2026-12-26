import { useEffect, useState } from 'react'
import { productById } from '../../data/products.js'
import { longDate, shortDate, stageOf, STAGES } from '../../lib/delivery.js'
import { euros } from '../../lib/money.js'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'
import { Photo } from './bits.jsx'
import Page from './Page.jsx'

/** Five stops on a small belt. The stage comes from the clock, not from a server. */
export function Timeline({ order }) {
  const [now, tick] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => tick(Date.now()), 15000); return () => clearInterval(t) }, [])
  const at = stageOf(order, now)
  return (
    <ol className="timeline" style={{ '--at': at / (STAGES.length - 1) }}>
      {STAGES.map((s, i) => <li key={s} data-done={i <= at} aria-current={i === at ? 'step' : undefined}><i>{i <= at && <Icon name="check" size={14} />}</i><span>{s}</span></li>)}
    </ol>
  )
}

export default function OrdersPage() {
  const orders = useStore((s) => s.orders)
  const forget = useStore((s) => s.forget)
  return (
    <Page title="Orders">
      {orders.length === 0 ? <div className="empty"><p>No orders yet. When you send a parcel, you can follow it here.</p></div> : (
        <>
          <ul className="orders">
            {orders.map((o) => (
              <li key={o.number}>
                <header><h2>{o.number}</h2><p>Placed {shortDate(o.placed)}, arrives by <b>{longDate(o.arrives)}</b></p><strong>{euros(o.total)}</strong></header>
                <Timeline order={o} />
                <div className="contents">{o.lines.map((l) => <span key={l.id + l.colour}><Photo id={l.id} colour={l.colour} size={72} /><small>{l.qty > 1 && `${l.qty} × `}{productById[l.id].name}</small></span>)}</div>
              </li>
            ))}
          </ul>
          <p className="small">Orders and your address are kept in this browser only. <button type="button" className="link" onClick={forget}>Delete them</button></p>
        </>
      )}
    </Page>
  )
}
