import { longDate } from '../../lib/delivery.js'
import { goTo } from '../../lib/stage.js'
import { useStore } from '../../lib/store.js'
import { Panel } from './bits.jsx'
import { Timeline } from './Orders.jsx'

export function Sending() {
  return <div className="sending" role="status"><p>Sealing your parcel and driving it to the van.</p><button type="button" className="quiet" onClick={() => window.__skip?.()}>Skip</button></div>
}

export default function SentPanel() {
  const o = useStore((s) => s.lastOrder)
  const { close, show } = useStore.getState()
  if (!o) return null
  return (
    <Panel title="It’s on its way" onClose={close} className="sent" footer={
      <div className="row"><button type="button" className="primary" onClick={() => { close(); goTo(0, { duration: 2.6 }) }}>Back to the belt</button><button type="button" className="quiet" onClick={() => show('orders')}>See my orders</button></div>
    }>
      <p className="lead">Arrives by <b>{longDate(o.arrives)}</b> at {o.address.street}, {o.address.zip} {o.address.city}.</p>
      <p>Order <b>{o.number}</b></p>
      <Timeline order={o} />
    </Panel>
  )
}
