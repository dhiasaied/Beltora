import '@fontsource-variable/familjen-grotesk'
import '@fontsource-variable/hanken-grotesk'
import './styles/index.css'
import { createRoot } from 'react-dom/client'

const params = new URLSearchParams(location.search)

// Signs, labels and book covers are drawn on canvas, so the fonts have to be ready first.
await Promise.all(['700 40px "Familjen Grotesk Variable"', '600 20px "Hanken Grotesk Variable"'].map((f) => document.fonts.load(f))).catch(() => {})

if (params.has('studio')) {
  const { openStudio } = await import('./studio.js')
  openStudio()
} else {
  const { default: App } = await import('./App.jsx')
  createRoot(document.getElementById('root')).render(<App />)
}
