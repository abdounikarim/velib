import { readFileSync } from 'node:fs'
import { test as base, expect } from '@playwright/test'

export const stations = JSON.parse(
  readFileSync(new URL('./stations.json', import.meta.url), 'utf8'),
)

/** The app reads the Vélo'v feed through the site's relay (api/gbfs/). */
export const GBFS_URL = '**/api/gbfs'

/** The test stations as the GBFS station_information and station_status feeds give them. */
export function gbfsFeeds(list = stations) {
  const feed = (items) => ({ last_updated: 0, ttl: 60, version: '2.3', data: { stations: items } })
  return {
    station_information: feed(
      list.map((s) => ({
        station_id: String(s.number),
        name: s.name,
        lat: s.position.lat,
        lon: s.position.lng,
        address: s.address,
        capacity: s.bike_stands,
        _is_bonus: s.bonus,
      })),
    ),
    station_status: feed(
      list.map((s) => ({
        station_id: String(s.number),
        num_bikes_available: s.available_bikes,
        num_docks_available: s.available_bike_stands,
        is_installed: true,
        is_renting: s.status === 'OPEN',
        is_returning: s.status === 'OPEN',
        last_reported: Math.floor(s.last_update / 1000),
        // Bikes by type, for the stations that give them.
        ...(s.electric_bikes === undefined
          ? {}
          : {
              vehicle_types_available: [
                { vehicle_type_id: 'mechanical', count: s.available_bikes - s.electric_bikes },
                { vehicle_type_id: 'electrical', count: s.electric_bikes },
              ],
            }),
      })),
    ),
  }
}

/** Serves the given stations from the GBFS feed. */
export async function routeStations(page, list = stations) {
  const feeds = gbfsFeeds(list)
  // Any city: the relay takes the city as ?city=.
  const isFeed = (url) => url.pathname.startsWith('/api/gbfs/') && url.pathname.endsWith('.json')
  await page.route(isFeed, (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop().replace('.json', '')
    return feeds[name] ? route.fulfill({ json: feeds[name] }) : route.fulfill({ status: 404 })
  })
}

/** A station's last 24 hours, as api/history.js gives them: 0 to 11 bikes. */
export function historyPoints(now = Date.parse('2026-12-06T10:00:00Z')) {
  return Array.from({ length: 24 }, (_, i) => ({
    time: new Date(now - (23 - i) * 3_600_000).toISOString(),
    bikes: i % 12,
    docks: 20 - (i % 12),
  }))
}

/** The Supabase project of the end-to-end build (playwright.config.js). */
export const SUPABASE_URL = 'https://e2e.supabase.co'

/** A signed-in user, as Supabase gives it. */
export const USER = { id: '00000000-0000-4000-8000-000000000001', email: 'ada@example.com' }

/**
 * Stubs Supabase: sign-in links are "sent", the user is USER, and the tables
 * (rest/v1) hold what `tables` holds, changed by the app's writes.
 */
export async function routeSupabase(page, tables = {}) {
  await page.route(`${SUPABASE_URL}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.pathname === '/auth/v1/otp') return route.fulfill({ json: {} })
    if (url.pathname === '/auth/v1/user') return route.fulfill({ json: USER })
    if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204 })
    if (url.pathname.startsWith('/rest/v1/')) {
      const table = url.pathname.split('/').pop()
      tables[table] ??= []
      // PostgREST filters such as ?city=eq.lyon.
      const filters = [...url.searchParams]
        .filter(([, value]) => value.startsWith('eq.'))
        .map(([key, value]) => [key, value.slice(3)])
      const matches = (row) => filters.every(([key, value]) => String(row[key]) === value)
      if (request.method() === 'GET') return route.fulfill({ json: tables[table].filter(matches) })
      if (request.method() === 'POST') {
        const rows = [request.postDataJSON()].flat()
        tables[table].push(...rows)
        return route.fulfill({ status: 201, json: rows })
      }
      if (request.method() === 'DELETE') {
        tables[table] = tables[table].filter((row) => !matches(row))
        return route.fulfill({ status: 204 })
      }
    }
    return route.fulfill({ status: 404, json: {} })
  })
}

/** Starts the page signed in as USER, with a session Supabase keeps in localStorage. */
export async function signIn(page) {
  await page.addInitScript((user) => {
    const expires = Math.floor(Date.now() / 1000) + 3600
    localStorage.setItem(
      'sb-e2e-auth-token',
      JSON.stringify({
        access_token: 'e2e-access-token',
        refresh_token: 'e2e-refresh-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: expires,
        user: { ...user, aud: 'authenticated', role: 'authenticated' },
      }),
    )
  }, USER)
}

/** OpenStreetMap tile server, used by the Leaflet map. */
export const TILES_URL = 'https://tile.openstreetmap.org'

// A transparent 1x1 PNG, served for every map tile.
const BLANK_TILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

export const test = base.extend({
  // Stub every third-party service so tests are fast, free and stable.
  page: async ({ page }, use) => {
    await page.route(`${TILES_URL}/**`, (route) =>
      route.fulfill({ contentType: 'image/png', body: BLANK_TILE }),
    )
    await routeStations(page)
    await routeSupabase(page)
    await page.route('**/api/history?*', (route) =>
      route.fulfill({ json: { station: 0, points: historyPoints() } }),
    )
    // The preview server sends the production Content Security Policy: any
    // resource it blocks fails the test.
    const blocked = []
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) blocked.push(message.text())
    })
    await use(page)
    expect(blocked, 'blocked by the Content Security Policy').toEqual([])
  },
})

// The app lists its map markers in window.__markers when built for the tests
// (VITE_E2E, see playwright.config.js): clustered markers are not in the page.

/** Returns the state the marker of a station shows: green, blue, red or reserved. */
export function markerState(page, name) {
  return page.evaluate(
    (stationName) => (window.__markers || []).find((marker) => marker.title === stationName)?.state,
    name,
  )
}

/** Simulates a click on the map marker of the given station. */
export async function clickStation(page, name) {
  await page.waitForFunction(
    (stationName) => (window.__markers || []).some((marker) => marker.title === stationName),
    name,
  )
  await page.evaluate((stationName) => {
    window.__markers.find((marker) => marker.title === stationName).marker.fire('click')
  }, name)
}

export { expect }
