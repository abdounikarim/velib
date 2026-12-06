import { test, expect, markerState, routeStations, stations } from './support/fixtures.js'

const BELLECOUR = '10001 - PLACE BELLECOUR'
const PART_DIEU = '10002 - GARE PART-DIEU'

test.describe('Station data refresh', () => {
  test('updates the markers every minute', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await expect.poll(() => markerState(page, BELLECOUR)).toBe('green')
    await expect.poll(() => markerState(page, PART_DIEU)).toBe('blue')

    // A minute later, Bellecour is empty and Part-Dieu has bikes again.
    await routeStations(
      page,
      stations.map((s) => {
        if (s.name === BELLECOUR) return { ...s, available_bikes: 0 }
        if (s.name === PART_DIEU) return { ...s, available_bikes: 4 }
        return s
      }),
    )
    const refresh = page.waitForRequest('**/station_status.json')
    await page.clock.runFor('01:00')
    await refresh

    await expect.poll(() => markerState(page, BELLECOUR)).toBe('blue')
    await expect.poll(() => markerState(page, PART_DIEU)).toBe('green')
  })

  test('keeps the current data when the refresh fails', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await expect.poll(() => markerState(page, BELLECOUR)).toBe('green')

    await page.route('**/station_status.json', (route) => route.abort('internetdisconnected'))
    const refresh = page.waitForEvent('requestfailed')
    await page.clock.runFor('01:00')
    await refresh

    expect(await markerState(page, BELLECOUR)).toBe('green')
    await expect(page.getByRole('alert')).toBeHidden()
    await expect(page.locator('#dataStale')).toBeVisible()
    await expect(page.locator('#dataStale')).toContainText(
      /les données affichées datent de\s+\d\d:\d\d\. Nouvel essai dans une minute\./,
    )

    // The next refresh works again: the warning goes away.
    await page.unroute('**/station_status.json')
    const next = page.waitForResponse('**/station_status.json')
    await page.clock.runFor('01:00')
    await next
    await expect(page.locator('#dataStale')).toBeHidden()
  })
  test('shows when the stations were updated, and refreshes them on demand', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-06T09:30:00') })
    await page.goto('/')
    await expect(page.locator('#dataUpdated')).toContainText('Stations mises à jour à 09:30')
    await expect.poll(() => markerState(page, BELLECOUR)).toBe('green')

    await routeStations(
      page,
      stations.map((s) => (s.name === BELLECOUR ? { ...s, available_bikes: 0 } : s)),
    )
    await page.clock.runFor('00:20')
    const refresh = page.waitForRequest('**/station_status.json')
    await page.getByRole('button', { name: 'Actualiser' }).click()
    await refresh

    await expect.poll(() => markerState(page, BELLECOUR)).toBe('blue')
    await expect(page.locator('#dataUpdated')).toContainText('Stations mises à jour à 09:30')
  })
})
