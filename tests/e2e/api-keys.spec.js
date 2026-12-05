import { test, expect, stations, GBFS_URL } from './support/fixtures.js'

// playwright.config.js builds the site with fake keys.
test.describe('API keys and map ID', () => {
  test('come from the environment', async ({ page }) => {
    const mapsRequest = page.waitForRequest('https://maps.googleapis.com/maps/api/js**')
    await page.goto('/')

    const mapsUrl = new URL((await mapsRequest).url())
    expect(mapsUrl.searchParams.get('key')).toBe('test-google-maps-key')
  })

  test("are not needed for the stations, which come from the Vélo'v open data feed", async ({
    page,
  }) => {
    const jcdecauxRequests = []
    page.on('request', (request) => {
      if (request.url().startsWith('https://api.jcdecaux.com/')) jcdecauxRequests.push(request)
    })
    const stationsRequest = page.waitForRequest(`${GBFS_URL}/station_status.json`)
    await page.goto('/')

    expect(new URL((await stationsRequest).url()).search).toBe('')
    await expect.poll(() => page.evaluate(() => window.__markers.length)).toBe(stations.length)
    expect(jcdecauxRequests).toHaveLength(0)
  })

  test('use the map ID from the environment', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('#map')).toHaveAttribute('data-test-map-id', 'test-map-id')
  })
})
