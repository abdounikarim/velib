import AxeBuilder from '@axe-core/playwright'
import { test, expect, clickStation } from './support/fixtures.js'

const STATION = '10001 - PLACE BELLECOUR'
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** Checks the page against WCAG 2.2 AA, apart from the map provider's own markup. */
async function audit(page) {
  // Icon buttons read their ligature text until the icon font is loaded.
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const results = await new AxeBuilder({ page }).withTags(WCAG_AA).exclude('#map').analyze()
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    targets: v.nodes.map((n) => n.target.join(' ')),
  }))
  expect(summary).toEqual([])
}

// Light and dark themes (css/style.css) both meet the contrast rules.
for (const colorScheme of ['light', 'dark']) {
  test.describe(`WCAG 2.2 AA audit, ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('home page', async ({ page }) => {
      await page.goto('/')
      await expect
        .poll(() => page.evaluate(() => (window.__markers || []).length))
        .toBeGreaterThan(0)
      await audit(page)
    })

    test('station panel and reservation block', async ({ page }) => {
      await page.goto('/')
      await clickStation(page, STATION)
      await page.locator('#btnreservation').click()
      await expect(page.locator('#reservation')).toBeVisible()
      await page.waitForTimeout(2100)
      await audit(page)
    })

    test('station list', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Liste' }).click()
      await expect(page.locator('#stations li').first()).toBeVisible()
      await audit(page)
    })

    test('message dialog', async ({ page }) => {
      await page.goto('/')
      await clickStation(page, STATION)
      await page.locator('#btnreservation').click()
      await page.locator('#valider').click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await audit(page)
    })

    test('mobile menu', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 700 })
      await page.goto('/')
      await page.getByRole('button', { name: 'Menu', exact: true }).click()
      await audit(page)
    })

    test('legal notice', async ({ page }) => {
      await page.goto('/mentions.html')
      await audit(page)
    })

    test('account dialog', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Mon compte' }).click()
      await expect(page.getByRole('dialog', { name: 'Mon compte' })).toBeVisible()
      await audit(page)
    })

    test('accessibility statement', async ({ page }) => {
      await page.goto('/accessibilite.html')
      await audit(page)
    })
  })
}

test.describe('Keyboard and pointer alternatives', () => {
  test('a skip link leads to the content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const skip = page.getByRole('link', { name: 'Aller au contenu' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.locator('#main')).toBeFocused()
  })

  test('typing a name signs the reservation, instead of drawing', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()

    await expect(page.getByRole('img', { name: /Zone de signature/ })).toBeVisible()
    await page.getByLabel('Ou signez en saisissant votre nom').fill('Camille Martin')
    await page.locator('#valider').click()

    await expect(page.locator('#isReservation')).toContainText(
      `1 réservation à la station : ${STATION}`,
    )
  })

  test('clearing the signature clears the typed name too', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()
    const name = page.getByLabel('Ou signez en saisissant votre nom')
    await name.fill('Camille Martin')

    await page.locator('#deleteCanvas').click()

    await expect(name).toHaveValue('')
  })
})
