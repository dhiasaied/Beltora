export const FIELDS = {
  name: { label: 'Full name', auto: 'name', max: 60, test: (v) => v.trim().length >= 2, error: 'Enter the name for the label.' },
  street: { label: 'Street and number', auto: 'address-line1', max: 80, test: (v) => v.trim().length >= 4, error: 'Enter a street and number.' },
  zip: { label: 'Postcode', auto: 'postal-code', max: 10, test: (v) => /^[A-Za-z0-9 -]{3,10}$/.test(v.trim()), error: 'Enter a postcode, 3 to 10 characters.' },
  city: { label: 'City', auto: 'address-level2', max: 50, test: (v) => v.trim().length >= 2, error: 'Enter a city.' }
}

export function validate(address) {
  const errors = {}
  for (const [k, f] of Object.entries(FIELDS)) if (!f.test(address[k] ?? '')) errors[k] = f.error
  return errors
}

/** Short order number, for example BT-7K3M-Q2. Letters that look like digits are left out. */
export function orderNumber(random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) {
  const set = '23456789ABCDEFGHJKMNPQRSTVWXYZ'
  const pick = (n) => Array.from({ length: n }, () => set[Math.floor(random() * set.length)]).join('')
  return `BT-${pick(4)}-${pick(2)}`
}
