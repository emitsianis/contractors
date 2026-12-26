import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // fetch("/api/...") in the browser goes to the Node server
  server: { proxy: { '/api': 'http://localhost:3100' } },
  // page tests run in jsdom, a fake browser inside Node
  test: { environment: 'jsdom', include: ['src/**/*.test.tsx'] },
})
