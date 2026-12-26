const eur = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
export const money = (cents) => (cents === 0 ? 'Free' : eur.format(cents / 100))
export const euros = (cents) => eur.format(cents / 100)
