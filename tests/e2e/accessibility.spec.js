import { test, expect } from './support/fixtures.js'

for (const path of ['/', '/mentions.html', '/accessibilite.html']) {
  test.describe(`Accessibility basics on ${path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path)
    })

    test('lets users zoom', async ({ page }) => {
      const viewport = await page.locator('meta[name="viewport"]').getAttribute('content')
      expect(viewport).not.toMatch(/maximum-scale|user-scalable\s*=\s*no/)
    })

    test('describes every image, or marks it as decorative', async ({ page }) => {
      const withoutAlt = await page.locator('img:not([alt])').count()
      expect(withoutAlt).toBe(0)
    })

    test('hides decorative icons from screen readers', async ({ page }) => {
      const icons = page.locator('svg.icon')
      const visibleToScreenReaders = page.locator('svg.icon:not([aria-hidden="true"])')
      expect(await icons.count()).toBeGreaterThan(0)
      await expect(visibleToScreenReaders).toHaveCount(0)
    })
  })
}

test('shows where the keyboard focus is', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')

  const outline = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  expect(outline.style).not.toBe('none')
  expect(outline.width).toBeGreaterThanOrEqual(2)
})

test('names the mobile menu button', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto('/')

  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeVisible()
})
