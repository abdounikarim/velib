import { test, expect, clickStation } from './support/fixtures.js'
import { signWithMouse, canvasHasDrawing } from './support/signature.js'

const STATION = '10001 - PLACE BELLECOUR'

test.describe('Mobile layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('scrolls to the station panel and offers a way back to the map', async ({ page }) => {
    await clickStation(page, STATION)

    await expect(page.locator('#infos')).toBeInViewport()
    await expect(page.locator('#btnback')).toHaveText(/Retour à la carte/)
  })

  test('goes back to the map from the station panel', async ({ page }) => {
    await clickStation(page, STATION)
    await expect(page.locator('#infos')).toBeInViewport()

    await page.locator('#btnback').click()

    await expect(page.locator('#map')).toBeInViewport()
  })

  test('scrolls to the reservation block', async ({ page }) => {
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()

    await expect(page.locator('#reservation')).toBeInViewport()
    await expect(page.locator('#btnback2')).toHaveText(/Retour à la carte/)
  })

  test('accepts a signature with a mouse or a pen on a narrow screen', async ({ page }) => {
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()

    await signWithMouse(page)

    expect(await canvasHasDrawing(page)).toBe(true)
  })
})
