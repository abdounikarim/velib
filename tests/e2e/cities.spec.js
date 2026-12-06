import { test, expect } from './support/fixtures.js'

test.describe('Other cities', () => {
  test('loads the chosen city, its stations and its data credit', async ({ page }) => {
    await page.goto('/')
    const feed = page.waitForRequest((request) =>
      request.url().includes('/api/gbfs/station_status.json?city=nantes'),
    )
    await page.getByLabel('Ville').selectOption('nantes')

    await expect(page).toHaveURL(/\?city=nantes$/)
    await feed
    await expect(page.getByLabel('Ville')).toHaveValue('nantes')
    await expect(page.getByText('Rechercher une adresse à Nantes')).toBeVisible()
    await expect(
      page.locator('footer').getByRole('link', { name: 'Naolib, JCDecaux' }),
    ).toBeVisible()
    await expect.poll(() => page.evaluate(() => (window.__markers || []).length)).toBeGreaterThan(0)
  })

  test('remembers the city for the next visit', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Ville').selectOption('dublin')
    await expect(page).toHaveURL(/\?city=dublin$/)
    await page.goto('/')

    await expect(page.getByLabel('Ville')).toHaveValue('dublin')
  })
})
