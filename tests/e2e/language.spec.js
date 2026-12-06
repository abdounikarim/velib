import { test, expect, clickStation } from './support/fixtures.js'

const STATION = '10001 - PLACE BELLECOUR'

test.describe('Language', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('is French by default', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.getByLabel('Langue')).toHaveValue('fr')
  })

  test('switches the page to English and remembers it', async ({ page }) => {
    await page.getByLabel('Langue').selectOption('en')

    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle('Bike booking')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bike booking')
    await expect(page.locator('#isReservation')).toHaveText('No booking in progress')
    await expect(page.getByRole('button', { name: 'Next slide' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bike booking')
    await expect(page.getByLabel('Language')).toHaveValue('en')
  })

  test('translates the station panel, the list and the booking', async ({ page }) => {
    await page.getByLabel('Langue').selectOption('en')

    await clickStation(page, STATION)
    const panel = page.locator('#infos')
    await expect(panel).toContainText(`Station name: ${STATION}`)
    await expect(panel).toContainText('Bonus station: No')
    await expect(panel).toContainText('Station: Open')

    await page.getByRole('button', { name: 'Book' }).click()
    await expect(page.locator('#reservation')).toContainText(
      `Book a bike at the station: ${STATION}`,
    )
    await page.locator('#valider').click()
    await expect(page.getByRole('dialog')).toHaveText(/Please sign before confirming the booking/)
    await page.getByRole('dialog').getByRole('button', { name: 'OK' }).click()

    await page.getByRole('button', { name: 'List' }).click()
    await expect(page.locator('#stations li').first()).toContainText(
      '5 bikes available, 15 free stands',
    )
  })

  for (const [lang, heading, button] of [
    ['es', 'Reserva de bicicletas', 'Diapositiva siguiente'],
    ['nl', 'Fietsen reserveren', 'Volgende dia'],
    ['de', 'Fahrradreservierung', 'Nächste Folie'],
  ]) {
    test(`switches the page to ${lang}`, async ({ page }) => {
      await page.getByLabel('Langue').selectOption(lang)

      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      await expect(page.getByRole('button', { name: button })).toBeVisible()
    })
  }

  test('translates the open station panel at once', async ({ page }) => {
    await clickStation(page, STATION)
    await expect(page.locator('#infos')).toContainText('Station : Ouverte')

    await page.getByLabel('Langue').selectOption('en')

    await expect(page.locator('#infos')).toContainText('Station: Open')
    await expect(page.locator('#infos')).toHaveCount(1)
  })
})

test.describe('Language on a first visit', () => {
  test.use({ locale: 'de-DE' })

  test("follows the browser's language", async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.getByLabel('Sprache')).toHaveValue('de')
  })
})
