import { test, expect } from './support/fixtures.js'

test.describe('Installable app', () => {
  test('has a manifest with its name, colors and icons', async ({ page, request }) => {
    await page.goto('/')
    const href = await page.locator('link[rel="manifest"]').getAttribute('href')

    const manifest = await (await request.get(href)).json()
    expect(manifest).toMatchObject({ name: 'Vélib Lyon', display: 'standalone', start_url: '/' })
    for (const icon of manifest.icons) {
      const response = await request.get(icon.src)
      expect(response.status(), icon.src).toBe(200)
      expect(response.headers()['content-type']).toBe('image/png')
    }
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
  })
})

test.describe('Offline', () => {
  test('says that the map shows the last data known', async ({ page, context }) => {
    await page.goto('/')
    await expect(page.locator('#dataOffline')).toBeHidden()

    await context.setOffline(true)
    await expect(page.locator('#dataOffline')).toHaveText(
      'Vous êtes hors ligne : la carte montre les dernières données connues.',
    )

    await context.setOffline(false)
    await expect(page.locator('#dataOffline')).toBeHidden()
  })
})

test.describe('Service worker', () => {
  test.use({ serviceWorkers: 'allow' })

  test('keeps the app for offline use', async ({ page }) => {
    await page.goto('/')
    const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)
    expect(new URL(scope).pathname).toBe('/')
  })
})
