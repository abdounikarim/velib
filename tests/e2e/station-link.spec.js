import { test, expect, clickStation } from './support/fixtures.js'

const STATION = '10001 - PLACE BELLECOUR'

test.describe('Station link', () => {
  test('opens the station named in the link', async ({ page }) => {
    await page.goto('/#station=10001')

    await expect(page.locator('#infos')).toContainText(STATION)
  })

  test('puts the open station in the address bar', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, STATION)

    await expect(page).toHaveURL(/#station=10001$/)
    await page.reload()
    await expect(page.locator('#infos')).toContainText(STATION)
  })

  test('copies the link to the station', async ({ page }) => {
    await page.addInitScript(() => {
      // No share sheet here: the link goes to the clipboard, kept for the test.
      Object.defineProperty(navigator, 'share', { value: undefined })
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (text) => (window.__copied = text) },
      })
    })
    await page.goto('/')
    await clickStation(page, STATION)
    await page.getByRole('button', { name: 'Partager la station' }).click()

    await expect(page.getByRole('dialog')).toContainText('Lien de la station copié.')
    expect(await page.evaluate(() => window.__copied)).toMatch(/\/#station=10001$/)
  })

  test('ignores a link to a station that does not exist', async ({ page }) => {
    await page.goto('/#station=99999')

    await expect.poll(() => page.evaluate(() => (window.__markers || []).length)).toBeGreaterThan(0)
    await expect(page.locator('#infos')).toHaveCount(0)
  })
})
