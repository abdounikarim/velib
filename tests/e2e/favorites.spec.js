import { test, expect, clickStation } from './support/fixtures.js'

test.describe('Favorites', () => {
  test('keeps a favorite station, and shows the favorites only', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, '10001 - PLACE BELLECOUR')
    const star = page.getByRole('button', { name: 'Station favorite' })
    await expect(star).toHaveAttribute('aria-pressed', 'false')

    await star.click()
    await expect(star).toHaveAttribute('aria-pressed', 'true')

    await page.reload()
    await page.getByLabel('les favorites').check()
    await page.getByRole('button', { name: 'Liste' }).click()
    await expect(page.locator('#stations li')).toHaveCount(1)
    await expect(page.locator('#stations')).toContainText('10001 - PLACE BELLECOUR')
  })
})
