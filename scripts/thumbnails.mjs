/**
 * Takes the catalogue pictures from the 3D models and saves them in public/products.
 *   npm run dev            (in another terminal)
 *   node scripts/thumbnails.mjs
 * Needs Playwright. Set PLAYWRIGHT to its folder if it is not installed in this project.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright')
const out = new URL('../public/products/', import.meta.url)
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto('http://localhost:5370/?studio')
await page.waitForFunction(() => window.__studio, null, { timeout: 60000 })
const list = await page.evaluate(() => window.__studio.list)
const only = process.argv.slice(2) // optional: product ids to retake
let bytes = 0
for (const [id, n] of list.filter(([id]) => !only.length || only.includes(id))) for (let i = 0; i < n; i++) {
  const url = await page.evaluate(([a, b]) => window.__studio.shoot(a, b), [id, i])
  const data = Buffer.from(url.split(',')[1], 'base64')
  bytes += data.length
  await writeFile(new URL(`${id}-${i}.webp`, out), data)
}
console.log(`${(bytes / 1024).toFixed(0)} kB written`)
await browser.close()
