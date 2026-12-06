import { test, expect } from './support/fixtures.js'

// Users stand at the Part-Dieu station, which has no bike left.
const PART_DIEU = { latitude: 45.7606, longitude: 4.8593 }

test.describe('Nearest station', () => {
  test.use({ geolocation: PART_DIEU, permissions: ['geolocation'] })

  test('opens the nearest station with a bike', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Vélo le plus proche' }).click()

    await expect(page.locator('#infos')).toContainText('10004 - OPERA')
    await expect(page.locator('#nearbyResult')).toContainText(/10004 - OPERA, à 1,9\s?km de vous/)
  })

  test('opens the nearest station with a free dock', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Place libre la plus proche' }).click()

    await expect(page.locator('#infos')).toContainText('10002 - GARE PART-DIEU')
    await expect(page.locator('#nearbyResult')).toContainText(/10002 - GARE PART-DIEU, à 10\s?m/)
  })
})

test.describe('Nearest station without the location', () => {
  test.use({ permissions: [] })

  test('says how to allow it', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Vélo le plus proche' }).click()

    await expect(page.getByRole('dialog')).toContainText('Autorisez la localisation')
  })
})
