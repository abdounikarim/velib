import { test, expect, stations, GBFS_URL } from './support/fixtures.js'

test.describe('Map', () => {
  test("needs no API key: OpenStreetMap tiles, Vélo'v open data", async ({ page }) => {
    const keyedRequests = []
    page.on('request', (request) => {
      const url = request.url()
      if (url.includes('googleapis.com/maps') || url.startsWith('https://api.jcdecaux.com/')) {
        keyedRequests.push(url)
      }
    })
    const stationsRequest = page.waitForRequest(`${GBFS_URL}/station_status.json`)
    await page.goto('/')

    expect(new URL((await stationsRequest).url()).search).toBe('')
    await expect
      .poll(() => page.evaluate(() => (window.__markers || []).length))
      .toBe(stations.length)
    expect(keyedRequests).toHaveLength(0)
  })

  test('credits OpenStreetMap', async ({ page }) => {
    await page.goto('/')

    const link = page.locator('#map .leaflet-control-attribution').getByRole('link', {
      name: 'OpenStreetMap',
    })
    await expect(link).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright')
  })

  test('opens a station from its pin', async ({ page }) => {
    await page.goto('/')
    const map = page.locator('#map')

    // Zoom in until the clusters split into station pins, then click one.
    // Wait for each zoom animation to end, so clicks never hit moving markers.
    const pin = map.locator('.station-pin').first()
    const settled = () => expect(map).not.toHaveClass(/leaflet-zoom-anim/)
    await expect.poll(() => page.evaluate(() => (window.__markers || []).length)).toBeGreaterThan(0)
    await settled()
    while (!(await pin.isVisible())) {
      await map.locator('.marker-cluster').first().click()
      await settled()
    }
    await pin.click()

    await expect(page.locator('#infos')).toBeVisible()
  })
})
