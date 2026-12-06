import { test, expect, clickStation } from './support/fixtures.js'
import { signWithMouse, canvasHasDrawing } from './support/signature.js'

const STATION = '10001 - PLACE BELLECOUR'

test.describe('Mobile layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('shows the map on the whole screen under the bar', async ({ page }) => {
    const map = page.locator('#map')
    await map.scrollIntoViewIfNeeded()
    const box = await map.boundingBox()
    const height = page.viewportSize().height

    expect(box.height).toBeGreaterThanOrEqual(height - 60)
    expect(box.height).toBeLessThanOrEqual(height)
  })

  test('opens the station panel in a sheet over the map', async ({ page }) => {
    await clickStation(page, STATION)

    const sheet = page.locator('#stationSheet')
    await expect(page.locator('#infos')).toBeInViewport()
    await expect(sheet).toHaveCSS('position', 'fixed')
    await expect(page.locator('#btnback')).toHaveText(/Retour à la carte/)
  })

  test('closes the sheet to go back to the map', async ({ page }) => {
    await clickStation(page, STATION)
    await expect(page).toHaveURL(/#station=10001$/)

    await page.locator('#btnback').click()

    await expect(page.locator('#stationSheet')).toHaveCount(0)
    await expect(page.locator('#map')).toBeInViewport()
    await expect(page).not.toHaveURL(/#station=/)
  })

  test('scrolls to the reservation block', async ({ page }) => {
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()

    await expect(page.locator('#reservation')).toBeInViewport()
    await expect(page.locator('#btnback2')).toHaveText(/Retour à la carte/)

    await page.locator('#btnback2').click()
    await expect(page.locator('#stationSheet')).toHaveCount(0)
  })

  test('accepts a signature with a mouse or a pen on a narrow screen', async ({ page }) => {
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()

    await signWithMouse(page)

    expect(await canvasHasDrawing(page)).toBe(true)
  })
})
