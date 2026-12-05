import { test, expect, clickStation, stations } from './support/fixtures.js'
import { signWithMouse } from './support/signature.js'

const NAME = '10009 - <img src=x onerror="window.__injected = true">'

test.describe('Station data with HTML', () => {
  test('is shown as text, never run', async ({ page }) => {
    const station = { ...stations[0], number: 10009, name: NAME, address: '<b>Rue</b>' }
    await page.route('https://api.jcdecaux.com/vls/v1/stations**', (route) =>
      route.fulfill({ json: [station] }),
    )
    await page.goto('/')

    await clickStation(page, NAME)
    await expect(page.locator('#infos')).toContainText(NAME)
    await expect(page.locator('#infos')).toContainText('<b>Rue</b>')

    await page.locator('#btnreservation').click()
    await expect(page.locator('#reservation')).toContainText(NAME)
    await signWithMouse(page)
    await page.locator('#valider').click()
    await expect(page.locator('#isReservation')).toContainText(NAME)

    await expect(page.locator('img[src="x"]')).toHaveCount(0)
    expect(await page.evaluate(() => window.__injected)).toBeUndefined()
  })
})
