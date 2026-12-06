import { test, expect } from './support/fixtures.js'

test.describe('Mobile menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 })
    await page.goto('/')
  })

  test('opens the links in a panel and closes once one is followed', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Menu', exact: true })
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await button.click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')

    await menu.getByRole('link', { name: 'Carte' }).click()
    await expect(menu).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(page).toHaveURL(/#map$/)
  })

  test('closes with Escape or its close button', async ({ page }) => {
    const menu = page.getByRole('dialog', { name: 'Menu' })

    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('button', { name: 'Fermer le menu' }).click()
    await expect(menu).toBeHidden()
  })

  test('is replaced by the links in the bar on large screens', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })

    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden()
    await expect(page.locator('nav').getByRole('link', { name: 'Aide' })).toBeVisible()
  })
})

test.describe('Help', () => {
  test('is folded so that the map shows first', async ({ page }) => {
    await page.goto('/')
    const help = page.locator('#help')

    await expect(help.getByText('Comment ça marche ?')).toBeVisible()
    await expect(help.getByText('Appuyez sur Réserver, signez, puis validez.')).toBeHidden()
    await expect(page.locator('#map')).toBeInViewport()
  })

  test('unfolds the steps and the pin colors', async ({ page }) => {
    await page.goto('/')
    await page.getByText('Comment ça marche ?').click()

    const help = page.locator('#help')
    await expect(help.getByRole('listitem')).toHaveCount(8)
    await expect(help.getByText('Appuyez sur Réserver, signez, puis validez.')).toBeVisible()
    await expect(help.getByText('votre réservation')).toBeVisible()
  })

  test('opens from the Help link', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await page.locator('nav').getByRole('link', { name: 'Aide' }).click()

    await expect(page).toHaveURL(/#help$/)
    await expect(page.locator('#help')).toHaveAttribute('open')
  })
})
