import { test, expect } from '@playwright/test'

// Runs against the deployed site, with the real Vélo'v feed and map tiles.

test('the map page shows the Lyon stations', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/')

  await expect(page).toHaveTitle(/vélib/i)
  // Markers only appear once the real feed has loaded in the browser.
  await expect(page.locator('#map .marker-cluster, #map .station-pin').first()).toBeVisible({
    timeout: 20_000,
  })
  await expect(page.locator('#dataError')).toBeHidden()
  expect(errors).toEqual([])
})

test('the legal notice page is online', async ({ page }) => {
  const response = await page.goto('/mentions.html')
  expect(response?.status()).toBe(200)
})

test('the security headers are sent', async ({ request }) => {
  const response = await request.get('/')
  expect(response.headers()['x-content-type-options']).toBe('nosniff')
  expect(response.headers()['x-frame-options']).toBe('DENY')
})
