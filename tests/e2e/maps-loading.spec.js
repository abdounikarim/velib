import { test, expect, stations } from './support/fixtures.js'

test.describe('Google Maps loading', () => {
  test('waits for the map before placing the markers (B18)', async ({ page }) => {
    // The stations arrive long before the Maps script.
    await page.route('https://maps.googleapis.com/maps/api/js**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const callback = new URL(route.request().url()).searchParams.get('callback')
      await route.fulfill({
        contentType: 'text/javascript',
        body: `google.maps.importLibrary = async () => google.maps; ${callback}();`,
      })
    })
    await page.goto('/')

    await expect
      .poll(() => page.evaluate(() => window.__clusterers.map((c) => c.markers.length)))
      .toEqual([stations.length])
    expect(await page.evaluate(() => window.__clusterers[0].fakeMap)).toBeTruthy()
  })
})
