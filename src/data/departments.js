/** The six departments, in the order the belt passes them. */
export const DEPARTMENTS = [
  { id: 'sound', name: 'Sound & Screens', wall: '#a9cdd0', ink: '#143a40', line: 'Things to listen to, look through and read on.' },
  { id: 'kitchen', name: 'Kitchen', wall: '#f1c550', ink: '#4a3204', line: 'For coffee at seven and dinner at eight.' },
  { id: 'desk', name: 'Books & Desk', wall: '#dd7f5f', ink: '#451507', line: 'A good lamp, a loud typewriter and something to read.' },
  { id: 'toys', name: 'Toys', wall: '#8fbfe6', ink: '#12324f', line: 'Wood, tin and one cube that will take all afternoon.' },
  { id: 'home', name: 'Home & Garden', wall: '#a7bf93', ink: '#22371a', line: 'Somewhere to sit, and something to water.' },
  { id: 'outdoor', name: 'Sport & Outdoors', wall: '#eba98f', ink: '#4a1d10', line: 'For the court, the street and the campsite.' }
]

export const departmentById = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]))
