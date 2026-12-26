import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5370, strictPort: true },
  preview: { port: 5370, strictPort: true },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules[\\/](three|@react-three|three-stdlib|camera-controls|maath|troika)/.test(id)) return 'three'
          if (/node_modules[\\/](react|react-dom|scheduler|zustand|gsap|lenis)[\\/]/.test(id)) return 'app-vendor'
          return undefined
        }
      }
    }
  }
})
