import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { verifyContent } from './scripts/verify-content.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [{ name: 'portfolio-content', buildStart: verifyContent }, react(), tailwindcss()],
  preview: { proxy: {} },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      }
    }
  }
})
