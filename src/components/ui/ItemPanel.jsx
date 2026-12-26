import { useState } from 'react'
import { departmentById } from '../../data/departments.js'
import { productById, productsOf } from '../../data/products.js'
import { priceOf } from '../../lib/deals.js'
import { arrival, FREE_FROM, longDate } from '../../lib/delivery.js'
import { euros } from '../../lib/money.js'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'
import { Panel, Photo, Price, Quantity, SaveButton } from './bits.jsx'

export default function ItemPanel({ id, fly }) {
  const p = productById[id]
  const colour = useStore((s) => s.colours[id]) ?? p.colours[0][0]
  const flight = useStore((s) => s.flight)
  const inParcel = useStore((s) => s.lines.filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0))
  const [qty, setQty] = useState(1)
  const { add, close, open, openParcel, pickColour } = useStore.getState()
  const deal = priceOf(id).was != null
  const others = productsOf(p.dept).filter((x) => x.id !== id)
  return (
    <Panel title={p.name} onClose={close} className="item" footer={
      <>
        <div className="buy">
          <Quantity value={qty} onChange={setQty} label="Quantity" />
          <button type="button" className="primary" disabled={!!flight} onClick={() => add(id, qty, fly)}>{flight ? 'Packing…' : 'Add to parcel'}</button>
        </div>
        {inParcel > 0 && <button type="button" className="link" onClick={openParcel}><Icon name="check" size={18} />{inParcel} in your parcel. Open it</button>}
      </>
    }>
      <div className="line"><Price id={id} big />{deal && <span className="flag">Deal of the day</span>}<SaveButton id={id} name={p.name} /></div>
      <p className="lead">{p.line}</p>
      <fieldset className="colours">
        <legend>Colour: <b>{colour}</b></legend>
        <div role="radiogroup" aria-label="Colour">
          {p.colours.map(([name, hex]) => (
            <label key={name} title={name}><input type="radio" name="colour" checked={name === colour} onChange={() => pickColour(id, name)} /><i style={{ background: hex }} /><span className="sr">{name}</span></label>
          ))}
        </div>
      </fieldset>
      <p className="arrives"><Icon name="truck" /><span>Arrives <b>{longDate(arrival('standard'))}</b>. {priceOf(id).now >= FREE_FROM ? 'Delivery is free.' : `Delivery is free from ${euros(FREE_FROM)}.`}</span></p>
      <dl className="specs">
        <div><dt>Size</dt><dd>{p.size}</dd></div>
        <div><dt>Weight</dt><dd>{p.kg} kg</dd></div>
        <div><dt>Made of</dt><dd>{p.material}</dd></div>
      </dl>
      <h3>Also in {departmentById[p.dept].name}</h3>
      <div className="others">{others.map((o) => <button key={o.id} type="button" onClick={() => { setQty(1); open(o.id) }}><Photo id={o.id} size={76} /><span>{o.name}</span></button>)}</div>
    </Panel>
  )
}
