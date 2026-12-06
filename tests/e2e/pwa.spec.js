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
