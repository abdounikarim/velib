import { test, expect } from './support/fixtures.js'

test.describe('Legal notice', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/mentions.html')
  })

  test('names the current host and data sources', async ({ page }) => {
    const main = page.getByRole('main')

    await expect(page).toHaveTitle(/Mentions légales/)
    await expect(main).toContainText('Vercel Inc.')
    await expect(main).not.toContainText('OVH')
    await expect(main.getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()
    await expect(main.getByRole('link', { name: 'Licence Ouverte 2.0' })).toBeVisible()
  })

  test('says there are no cookies and that the booking is simulated', async ({ page }) => {
    const main = page.getByRole('main')

    await expect(main).toContainText('ne dépose aucun cookie')
    await expect(main).toContainText('La réservation est une simulation.')
  })
})
