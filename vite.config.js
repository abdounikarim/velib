import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { nominatimParams } from './api/geocode.js'
import { CONTENT_SECURITY_POLICY } from './csp.config.js'

// Local HTTPS: certificates created by `pnpm cert` (mkcert), if any.
const certDir = resolve(import.meta.dirname, '.certs')
const https = existsSync(resolve(certDir, 'cert.pem'))
  ? {
      cert: readFileSync(resolve(certDir, 'cert.pem')),
      key: readFileSync(resolve(certDir, 'key.pem')),
    }
  : undefined

// On Vercel, the functions in api/ relay the Vélo'v feed and the address
// search, with a cache. Locally, Vite's proxy does.
const apiProxy = {
  '/api/gbfs': {
    target: 'https://download.data.grandlyon.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/gbfs/, '/files/rdata/jcd_jcdecaux.jcdvelov'),
  },
  '/api/geocode': {
    target: 'https://nominatim.openstreetmap.org',
    changeOrigin: true,
    headers: { 'User-Agent': 'velib-lyon/1.0 (development)' },
    rewrite: (path) => {
      const params = new URL(path, 'http://localhost').searchParams
      return `/search?${nominatimParams(params.get('q') ?? '', params.get('lang') ?? 'fr')}`
    },
  },
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte(),
    // A service worker keeps the app and the last stations for offline use.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      // The manifest is public/manifest.webmanifest.
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Not kept ahead: the slideshow pictures, and Sentry, loaded only when it is set up.
        globIgnores: ['images/slider/**', 'assets/sentry-*.js'],
        runtimeCaching: [
          {
            // The stations: fresh when online, the last ones known offline.
            urlPattern: ({ url }) => url.pathname.startsWith('/api/gbfs/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'stations',
              networkTimeoutSeconds: 5,
              expiration: { maxAgeSeconds: 7 * 24 * 3600 },
            },
          },
          {
            // Map tiles seen before, within OpenStreetMap's tile usage policy.
            urlPattern: ({ url }) => url.origin === 'https://tile.openstreetmap.org',
            handler: 'CacheFirst',
            options: {
              cacheName: 'map-tiles',
              expiration: { maxEntries: 500, maxAgeSeconds: 7 * 24 * 3600 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: { https, proxy: apiProxy },
  // The tests run the preview server over plain HTTP.
  preview: {
    https: false,
    proxy: apiProxy,
    // The production policy, so that the tests catch what it would block.
    headers: { 'Content-Security-Policy': CONTENT_SECURITY_POLICY },
  },
  build: {
    rolldownOptions: {
      // Sentry in its own file, which the service worker leaves out.
      output: { codeSplitting: { groups: [{ name: 'sentry', test: /@sentry/ }] } },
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
