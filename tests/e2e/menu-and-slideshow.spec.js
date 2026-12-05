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
    await expect(page.locator('nav').getByRole('link', { name: 'Diaporama' })).toBeVisible()
  })
})

test.describe('Slideshow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  const slide = (page, n) => page.locator('.slideshow-slide').nth(n - 1)
  const dot = (page, n) => page.getByRole('button', { name: `Diapositive ${n}`, exact: true })

  test('shows the first of six slides', async ({ page }) => {
    await expect(page.locator('.slideshow-slide')).toHaveCount(6)
    await expect(slide(page, 1)).toBeInViewport({ ratio: 0.9 })
    await expect(dot(page, 1)).toHaveAttribute('aria-current', 'true')
  })

  test('moves with the next and previous buttons, wrapping around', async ({ page }) => {
    await page.getByRole('button', { name: 'Diapositive suivante' }).click()
    await expect(slide(page, 2)).toBeInViewport({ ratio: 0.9 })
    await expect(dot(page, 2)).toHaveAttribute('aria-current', 'true')

    await page.getByRole('button', { name: 'Diapositive précédente' }).click()
    await expect(slide(page, 1)).toBeInViewport({ ratio: 0.9 })

    await page.getByRole('button', { name: 'Diapositive précédente' }).click()
    await expect(slide(page, 6)).toBeInViewport({ ratio: 0.9 })
    await expect(dot(page, 6)).toHaveAttribute('aria-current', 'true')
  })

  test('goes to a slide from its button', async ({ page }) => {
    await dot(page, 4).click()

    await expect(slide(page, 4)).toBeInViewport({ ratio: 0.9 })
    await expect(dot(page, 4)).toHaveAttribute('aria-current', 'true')
    await expect(dot(page, 1)).toHaveAttribute('aria-current', 'false')
  })

  test('moves with the arrow keys', async ({ page }) => {
    await page.getByRole('list', { name: 'Diapositives' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(slide(page, 2)).toBeInViewport({ ratio: 0.9 })

    await page.keyboard.press('ArrowLeft')
    await expect(slide(page, 1)).toBeInViewport({ ratio: 0.9 })
  })
})
