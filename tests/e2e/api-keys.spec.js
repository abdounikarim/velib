import { test, expect } from './support/fixtures.js'

// playwright.config.js builds the site with fake keys.
test.describe('API keys', () => {
  test('come from the environment', async ({ page }) => {
    const mapsRequest = page.waitForRequest('https://maps.googleapis.com/maps/api/js**')
    const stationsRequest = page.waitForRequest('https://api.jcdecaux.com/vls/v1/stations**')
    await page.goto('/')

    const mapsUrl = new URL((await mapsRequest).url())
    expect(mapsUrl.searchParams.get('key')).toBe('test-google-maps-key')

    const stationsUrl = new URL((await stationsRequest).url())
    expect(stationsUrl.searchParams.get('apiKey')).toBe('test-jcdecaux-key')
    expect(stationsUrl.searchParams.get('contract')).toBe('Lyon')
  })
})
