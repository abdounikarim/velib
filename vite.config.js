import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { CONTENT_SECURITY_POLICY } from './csp.config.js'

// Local HTTPS: certificates created by `pnpm cert` (mkcert), if any.
const certDir = resolve(import.meta.dirname, '.certs')
const https = existsSync(resolve(certDir, 'cert.pem'))
  ? {
      cert: readFileSync(resolve(certDir, 'cert.pem')),
      key: readFileSync(resolve(certDir, 'key.pem')),
    }
  : undefined

// On Vercel, api/gbfs/ relays the Vélo'v feed with a cache. Locally, Vite does.
const gbfsProxy = {
  '/api/gbfs': {
    target: 'https://download.data.grandlyon.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/gbfs/, '/files/rdata/jcd_jcdecaux.jcdvelov'),
  },
}

export default defineConfig({
  plugins: [tailwindcss(), svelte()],
  server: { https, proxy: gbfsProxy },
  // The tests run the preview server over plain HTTP.
  preview: {
    https: false,
    proxy: gbfsProxy,
    // The production policy, so that the tests catch what it would block.
    headers: { 'Content-Security-Policy': CONTENT_SECURITY_POLICY },
  },
  build: {
    rolldownOptions: {
      // The site has two pages: the map and the legal notice.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mentions: resolve(import.meta.dirname, 'mentions.html'),
      },
    },
  },
  test: {
    // Playwright runs the end-to-end tests in tests/e2e/.
    include: ['tests/unit/**/*.test.js'],
    // A browser-like window and document for the app modules.
    environment: 'happy-dom',
    setupFiles: ['tests/unit/setup.js'],
  },
})
