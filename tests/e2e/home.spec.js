import { test, expect, stations, TILES_URL } from './support/fixtures.js'

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('shows the page title and heading', async ({ page }) => {
    await expect(page).toHaveTitle('Réservation de vélibs')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Réservation de vélibs')
  })

  test('shows the reservation steps', async ({ page }) => {
    await expect(page.getByText('Étape 1')).toBeVisible()
    await expect(page.getByText('Étape 4')).toBeVisible()
  })

  test('initializes the map centered on Lyon', async ({ page }) => {
    // At zoom 13, the center of Lyon is on OpenStreetMap tile 4206/2922.
    const tile = page.waitForRequest(`${TILES_URL}/13/4206/2922.png`)
    await page.reload()
    await tile
    await expect(page.locator('#map')).toHaveClass(/leaflet-container/)
  })

  test('creates one marker per station', async ({ page }) => {
    await expect
      .poll(() => page.evaluate(() => (window.__markers || []).length))
      .toBe(stations.length)
    // Clusters or single pins: something shows the stations on the map.
    await expect(page.locator('#map .leaflet-marker-icon').first()).toBeVisible()
  })

  test('says there is no reservation yet', async ({ page }) => {
    await expect(page.locator('#isReservation')).toHaveText('Aucune réservation en cours')
  })

  test('links to the legal notice', async ({ page }) => {
    await page.getByRole('link', { name: 'Mentions légales' }).click()
    await expect(page).toHaveURL(/mentions\.html$/)
  })
})

test('credits the Vélo’v open data feed under its license', async ({ page }) => {
  await page.goto('/')

  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: "Vélo'v, Métropole de Lyon" })).toBeVisible()
  await expect(footer.getByRole('link', { name: 'Licence Ouverte 2.0' })).toBeVisible()
})
