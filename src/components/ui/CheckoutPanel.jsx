import { useState } from 'react'
import { priceOf } from '../../lib/deals.js'
import { countOf, totals } from '../../lib/cart.js'
import { FIELDS, orderNumber, validate } from '../../lib/checkout.js'
import { arrival, HEAVY_KG, shortDate, SPEEDS, shippingPrice } from '../../lib/delivery.js'
import { euros, money } from '../../lib/money.js'
import { useStore } from '../../lib/store.js'
import { Panel } from './bits.jsx'

export default function CheckoutPanel() {
  const { lines, address, speed } = useStore()
  const { openParcel, send, setAddress, setSpeed } = useStore.getState()
  const [tried, setTried] = useState(false)
  const errors = tried ? validate(address) : {}
  const t = totals(lines, speed)
  const submit = (e) => {
    e.preventDefault()
    const bad = Object.keys(validate(address))
    setTried(true)
    if (bad.length) { document.getElementById(`f-${bad[0]}`).focus(); return }
    const now = new Date()
    send({
      number: orderNumber(), placed: now.toISOString(), arrives: arrival(speed, now).toISOString(), speed,
      address: Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()])),
      lines: lines.map((l) => ({ ...l, paid: priceOf(l.id).now })), total: t.total, shipping: t.shipping
    })
  }
  return (
    <Panel title="Where should it go?" onClose={openParcel} className="checkout" footer={
      <>
        <dl className="sums"><div><dt>{countOf(lines)} {countOf(lines) === 1 ? 'item' : 'items'}</dt><dd>{euros(t.goods)}</dd></div><div><dt>{SPEEDS[speed].name} delivery</dt><dd>{money(t.shipping)}</dd></div><div className="total"><dt>Total</dt><dd>{euros(t.total)}</dd></div></dl>
        <button type="submit" form="checkout" className="primary full">Seal and send</button>
        <p className="small">Demo store: nothing is charged and nothing is shipped.</p>
      </>
    }>
      <form id="checkout" onSubmit={submit} noValidate>
        {Object.entries(FIELDS).map(([k, f]) => (
          <div key={k} className={`field ${k}`}>
            <label htmlFor={`f-${k}`}>{f.label}</label>
            <input id={`f-${k}`} value={address[k]} maxLength={f.max} autoComplete={f.auto} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} onChange={(e) => setAddress({ [k]: e.target.value })} />
            {errors[k] && <span id={`e-${k}`} className="error">{errors[k]}</span>}
          </div>
        ))}
        <fieldset className="speeds">
          <legend>Delivery</legend>
          {Object.entries(SPEEDS).map(([k, s]) => (
            <label key={k}><input type="radio" name="speed" checked={speed === k} onChange={() => setSpeed(k)} /><span><b>{s.name}</b><small>By {shortDate(arrival(k))}</small></span><strong>{money(shippingPrice(k, t.goods, t.kg))}</strong></label>
          ))}
        </fieldset>
        {t.kg > HEAVY_KG && <p className="hint">This parcel weighs {t.kg.toFixed(1)} kg. Over {HEAVY_KG} kg, delivery costs €9.00 more.</p>}
      </form>
    </Panel>
  )
}
