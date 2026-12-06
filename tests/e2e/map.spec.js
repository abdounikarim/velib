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
    // A marker at the edge of the map can sit under the page around it, where
    // a pointer cannot reach it: such markers get the click event directly.
    const settled = () => expect(map).not.toHaveClass(/leaflet-zoom-anim/)
    const reachable = (locator) =>
      locator.evaluate((marker) => {
        const box = marker.getBoundingClientRect()
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        return hit !== null && marker.contains(hit)
      })
    const click = async (locator) => {
      if (await reachable(locator)) await locator.click()
      else await locator.dispatchEvent('click')
      await settled()
    }
    await expect.poll(() => page.evaluate(() => (window.__markers || []).length)).toBeGreaterThan(0)
    await map.scrollIntoViewIfNeeded()
    await settled()
    const pin = map.locator('.station-pin').first()
    // What the map shows, to explain a failure.
    const state = () =>
      page.evaluate(() => {
        const leaflet = window.__map
        const box = document.getElementById('map').getBoundingClientRect()
        return JSON.stringify({
          size: leaflet.getSize(),
          box: [box.width, box.height],
          zoom: leaflet.getZoom(),
          center: leaflet.getCenter(),
        })
      })
    while ((await pin.count()) === 0) {
      const cluster = map.locator('.marker-cluster').first()
      await expect(cluster, `no cluster on the map: ${await state()}`).toBeAttached()
      await click(cluster)
    }
    await click(pin)

    await expect(page.locator('#infos')).toBeVisible()
  })
})
