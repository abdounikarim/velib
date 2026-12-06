import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import * as account from './api/account.js'
import * as gbfs from './api/gbfs/[feed].js'
import * as geocode from './api/geocode.js'
import * as history from './api/history.js'
import { CONTENT_SECURITY_POLICY } from './csp.config.js'

// Local HTTPS: certificates created by `pnpm cert` (mkcert), if any.
const certDir = resolve(import.meta.dirname, '.certs')
const https = existsSync(resolve(certDir, 'cert.pem'))
  ? {
      cert: readFileSync(resolve(certDir, 'cert.pem')),
      key: readFileSync(resolve(certDir, 'key.pem')),
    }
  : undefined

// On Vercel, the functions in api/ relay the bike-share feeds, the address
// search and the station history, with a cache, and delete accounts. Locally,
// Vite's servers call the same functions, by HTTP method as Vercel does.
const apiFunctions = {
  '/api/account': account,
  '/api/gbfs/': gbfs,
  '/api/geocode': geocode,
  '/api/history': history,
}

/** @type {import('vite').Connect.NextHandleFunction} */
async function serveApi(req, res, next) {
  const route = Object.keys(apiFunctions).find((prefix) => req.url?.startsWith(prefix))
  if (!route) return next()
  const handler = apiFunctions[route][req.method ?? 'GET']
  if (typeof handler !== 'function') {
    res.statusCode = 405
    return res.end()
  }
  try {
    const headers = new Headers()
    for (const [name, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(name, value)
    }
    const response = await handler(
      new Request(`http://localhost${req.url}`, { method: req.method, headers }),
    )
    res.statusCode = response.status
    response.headers.forEach((value, name) => res.setHeader(name, value))
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    next(error)
  }
}

/** Serves api/ in development and preview, as Vercel does once deployed. */
const vercelFunctions = {
  name: 'vercel-functions',
  configureServer: (server) => void server.middlewares.use(serveApi),
  configurePreviewServer: (server) => void server.middlewares.use(serveApi),
}

// The site's public address, for share previews and the sitemap. On Vercel,
// the production domain; elsewhere, SITE_URL or the local preview.
const SITE_URL = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4173')
).replace(/\/$/, '')
// Only production is for search engines: previews stay out of them.
const INDEXED = (process.env.VERCEL_ENV ?? 'production') === 'production'

/** Fills in %SITE_URL% in the pages, and writes robots.txt and sitemap.xml. */
const seo = {
  name: 'seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: INDEXED
        ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n',
    })
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...['/', '/mentions.html', '/accessibilite.html'].map(
          (path) => `  <url><loc>${SITE_URL}${path}</loc></url>`,
        ),
        '</urlset>',
        '',
      ].join('\n'),
    })
  },
}

export default defineConfig({
  plugins: [
    vercelFunctions,
    seo,
    tailwindcss(),
    svelte(),
    // In Vitest only: Svelte's browser build, and clean-up after each test.
    svelteTesting(),
    // A service worker keeps the app and the last stations for offline use.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      // The manifest is public/manifest.webmanifest.
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Not kept ahead: Sentry, loaded only when it is set up.
        globIgnores: ['assets/sentry-*.js'],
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
  server: { https },
  // The tests run the preview server over plain HTTP.
  preview: {
    https: false,
    // The production policy, so that the tests catch what it would block.
    headers: { 'Content-Security-Policy': CONTENT_SECURITY_POLICY },
  },
  build: {
    rolldownOptions: {
      // Sentry in its own file, which the service worker leaves out; Supabase
      // in its own, loaded once the map is on its way.
      output: {
        codeSplitting: {
          groups: [
            { name: 'sentry', test: /@sentry/ },
            { name: 'supabase', test: /@supabase/ },
          ],
        },
      },
      // The site's pages: the map, the legal notice and the accessibility statement.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mentions: resolve(import.meta.dirname, 'mentions.html'),
        accessibilite: resolve(import.meta.dirname, 'accessibilite.html'),
      },
    },
  },
  test: {
    // Playwright runs the end-to-end tests in tests/e2e/.
    include: ['tests/unit/**/*.test.js'],
    // A browser-like window and document for the app modules.
    environment: 'happy-dom',
    setupFiles: ['tests/unit/setup.js'],
    // pnpm test:coverage: what the unit and component tests run, in coverage/.
    coverage: {
      provider: 'v8',
      include: ['src/**', 'api/**', 'scripts/**'],
      reporter: ['text-summary', 'html', 'lcov'],
      // Under these, the check fails: raise them as tests are added. The
      // end-to-end tests cover the rest of the app.
      thresholds: { statements: 40, branches: 45, functions: 40, lines: 40 },
    },
  },
})
