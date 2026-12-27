import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { verifyContent } from './scripts/verify-content.mjs'

// Use the very same public translations during prerendering and hydration.
const locales = {
  name: 'portfolio-locales',
  resolveId(id) {
    if (id === 'virtual:portfolio-locales') return '\0' + id
  },
  load(id) {
    if (id !== '\0virtual:portfolio-locales') return
    return ['en', 'de'].map(lang => {
      const file = join(process.cwd(), 'public', 'locales', lang, 'translation.json')
      this.addWatchFile(file)
      const data = JSON.parse(readFileSync(file, 'utf8'))
      return 'export const ' + lang + ' = ' + JSON.stringify(data)
    }).join('\n')
  },
}

// Local preview mirrors extensionless production paths without a blanket SPA fallback.
function previewPages(server) {
  const root = server.config.build.outDir
  // Resolve against the current build, including new hashed assets after a rebuild.
  const page = path => path + (path.endsWith('/') ? 'index.html' : '.html')
  server.middlewares.use((req, res, next) => {
    const { pathname, search } = new URL(req.url, 'http://localhost')
    const pagePath = /^\/[a-z0-9/-]*$/.test(pathname)
    if (pagePath && pathname !== '/404' && existsSync(join(root, page(pathname)))) {
      req.url = page(pathname) + search
      return next()
    }
    const clean = pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/'
    const preferred = clean === '/de' ? '/de/' : clean
    if (/^\/[a-z0-9/-]*$/.test(preferred) && preferred !== '/404' && existsSync(join(root, page(preferred)))) {
      res.writeHead(308, { Location: preferred + search })
      return res.end()
    }
    if (!pathname.endsWith('.html') && /\.[a-z0-9]+$/i.test(pathname) &&
      existsSync(join(root, pathname.replaceAll('%20', ' ')))) return next()
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync(join(root, '404.html')))
  })
}

export default defineConfig({
  plugins: [locales, { name: 'portfolio-content', buildStart: verifyContent, configurePreviewServer: previewPages }, react(), tailwindcss()],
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
