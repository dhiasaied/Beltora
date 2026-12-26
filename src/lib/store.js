import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { productById } from '../data/products.js'
import { addLine, sanitize, setQty } from './cart.js'

/**
 * view     belt | item | parcel | checkout | sending | sent
 * overlay  null | goods | orders | saved
 */
export const useStore = create(
  persist(
    (set, get) => ({
      view: 'belt',
      overlay: null,
      ready: false,
      item: null,
      dept: -1,
      colours: {},
      lines: [],
      saved: [],
      orders: [],
      address: { name: '', street: '', zip: '', city: '' },
      speed: 'standard',
      browse: { q: '', dept: 'all', max: null, deals: false, sort: 'match' },
      flight: null,
      lastOrder: null,
      notice: '',

      setReady: () => set({ ready: true }),
      setDept: (dept) => dept !== get().dept && set({ dept }),
      say: (notice) => set({ notice }),

      open: (id) => Object.hasOwn(productById, id) && get().view !== 'sending' && set({ view: 'item', item: id, overlay: null, flight: null }),
      openParcel: () => get().view !== 'sending' && set({ view: 'parcel', overlay: null, flight: null }),
      openCheckout: () => get().lines.length && set({ view: 'checkout' }),
      close: () => get().view !== 'sending' && set({ view: 'belt', flight: null }),
      show: (overlay) => get().view !== 'sending' && set({ overlay, view: 'belt', flight: null }),
      hide: () => set({ overlay: null }),
      setBrowse: (patch) => set({ browse: { ...get().browse, ...patch } }),

      pickColour: (id, colour) => set({ colours: { ...get().colours, [id]: colour } }),
      colour: (id) => get().colours[id] ?? productById[id].colours[0][0],

      add: (id, qty = 1, fly = false) => {
        const colour = get().colour(id)
        set({
          lines: addLine(get().lines, id, colour, qty),
          flight: fly ? { id, colour, at: Date.now() } : null,
          notice: `${productById[id].name}, ${colour}, is in your parcel.`
        })
      },
      landed: () => set({ flight: null }),
      setQty: (key, qty) => set({ lines: setQty(get().lines, key, qty) }),
      toggleSaved: (id) => set({ saved: get().saved.includes(id) ? get().saved.filter((x) => x !== id) : [...get().saved, id] }),
      setAddress: (patch) => set({ address: { ...get().address, ...patch } }),
      setSpeed: (speed) => set({ speed }),

      send: (order) => set({ view: 'sending', lastOrder: order, orders: [order, ...get().orders].slice(0, 30) }),
      sent: () => get().view === 'sending' && set({ view: 'sent', lines: [] }),
      forget: () => set({ orders: [], address: { name: '', street: '', zip: '', city: '' }, lastOrder: null })
    }),
    {
      name: 'beltora.v1',
      partialize: ({ lines, saved, orders, address, speed, colours }) => ({ lines, saved, orders, address, speed, colours }),
      merge: (kept, now) => {
        const k = kept && typeof kept === 'object' ? kept : {}
        return {
          ...now,
          ...k,
          lines: sanitize(k.lines),
          saved: Array.isArray(k.saved) ? k.saved.filter((id) => Object.hasOwn(productById, id)) : [],
          orders: Array.isArray(k.orders) ? k.orders.filter((o) => o?.number && Array.isArray(o.lines)).map((o) => ({ ...o, lines: sanitize(o.lines) })) : []
        }
      }
    }
  )
)
