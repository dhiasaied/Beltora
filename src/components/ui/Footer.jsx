import { DEPARTMENTS } from '../../data/departments.js'
import { FREE_FROM, HEAVY_KG, SPEEDS } from '../../lib/delivery.js'
import { stationS } from '../../lib/path.js'
import { euros } from '../../lib/money.js'
import { goTo } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import Icon from '../icons/Icon.jsx'

export default function Footer() {
  const { show } = useStore.getState()
  return (
    <footer className="foot">
      <button type="button" className="back" onClick={() => goTo(0, { duration: 2.6 })}><Icon name="up" size={18} />Back to the top of the belt</button>
      <div className="foot-in">
        <div>
          <h2>Delivery</h2>
          <table><tbody>{Object.values(SPEEDS).map((s) => <tr key={s.name}><th scope="row">{s.name}</th><td>{s.days} {s.days === 1 ? 'day' : 'days'}</td><td>{euros(s.price)}</td></tr>)}</tbody></table>
          <p>Standard and pick-up are free from {euros(FREE_FROM)}. Parcels over {HEAVY_KG} kg cost €9.00 more. No deliveries on Sunday.</p>
        </div>
        <div><h2>Departments</h2><ul>{DEPARTMENTS.map((d, i) => <li key={d.id}><button type="button" onClick={() => goTo(stationS(i), { duration: 2 })}>{d.name}</button></li>)}</ul></div>
        <div><h2>Your things</h2><ul><li><button type="button" onClick={() => useStore.getState().openParcel()}>Parcel</button></li><li><button type="button" onClick={() => show('orders')}>Orders</button></li><li><button type="button" onClick={() => show('saved')}>Saved</button></li></ul></div>
      </div>
      <p className="legal">Beltora is a demonstration store with made-up products. No payment is taken and nothing is shipped. © Dhia Eddine Saied</p>
    </footer>
  )
}
