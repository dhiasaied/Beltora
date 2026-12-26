/** Delivery options, dates and the tracking timeline. All figures are the demo store's own rules. */
export const FREE_FROM = 5000
export const HEAVY_KG = 20

export const SPEEDS = {
  standard: { name: 'Standard', days: 3, price: 490 },
  express: { name: 'Tomorrow', days: 1, price: 990 },
  pickup: { name: 'Pick-up point', days: 2, price: 290 }
}

/** Standard and pick-up are free from 50 euros. Parcels over 20 kg add 9 euros to the delivery. */
export function shippingPrice(speed, subtotal, kg) {
  const base = speed !== 'express' && subtotal >= FREE_FROM ? 0 : SPEEDS[speed].price
  return base + (kg > HEAVY_KG ? 900 : 0)
}

/** Orders after 18:00 leave the next day. Nothing is delivered on Sunday. */
export function arrival(speed, from = new Date()) {
  const d = new Date(from)
  if (d.getHours() >= 18) d.setDate(d.getDate() + 1)
  for (let left = SPEEDS[speed].days; left > 0; ) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0) left--
  }
  d.setHours(18, 0, 0, 0)
  return d
}

export const longDate = (d) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d))
export const shortDate = (d) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(d))

export const STAGES = ['Packed', 'Left the hall', 'At your local depot', 'Out for delivery', 'Delivered']

/** Index of the last stage reached, worked out from the clock. */
export function stageOf(order, now = Date.now()) {
  const start = new Date(order.placed).getTime()
  const end = new Date(order.arrives).getTime()
  const f = (now - start) / (end - start)
  if (f >= 1) return 4
  if (f >= 0.85) return 3
  if (f >= 0.5) return 2
  if (now - start >= 60_000) return 1
  return 0
}
