import { test, expect } from './support/fixtures.js'

test.describe('Search engines and share previews', () => {
  test('describes the page and gives a share preview', async ({ page }) => {
    await page.goto('/')

    const meta = (selector) => page.locator(selector).getAttribute('content')
    expect(await meta('meta[name="description"]')).toContain('temps réel')
    expect(await meta('meta[property="og:title"]')).toContain('Velib')
    const image = await meta('meta[property="og:image"]')
    expect(image).toMatch(/^https?:\/\/[^%]+\/og-image\.png$/)
    expect((await page.request.get(new URL(image).pathname)).ok()).toBe(true)
  })

  test('lists the pages in the sitemap, named in robots.txt', async ({ page }) => {
    const robots = await (await page.request.get('/robots.txt')).text()
    expect(robots).toContain('Sitemap: ')

    const sitemap = await (await page.request.get('/sitemap.xml')).text()
    expect(sitemap).toContain('/mentions.html</loc>')
  })
})
