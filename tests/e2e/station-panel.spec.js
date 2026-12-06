import { test, expect, clickStation } from './support/fixtures.js'

const OPEN = '10001 - PLACE BELLECOUR'
const EMPTY = '10002 - GARE PART-DIEU'
const CLOSED = '10003 - HOTEL DE VILLE'

test.describe('Station panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('shows the details of an open station with bikes', async ({ page }) => {
    await clickStation(page, OPEN)

    const panel = page.locator('#infos')
    await expect(panel).toBeVisible()
    await expect(panel).toContainText('Nom de la station : 10001 - PLACE BELLECOUR')
    await expect(panel).toContainText('Adresse de la station : Place Bellecour')
    await expect(panel).toContainText('Vélos disponibles : 5')
    await expect(panel).toContainText('Emplacements disponibles : 15')
    await expect(panel).toContainText('Emplacements de vélos : 20')
    await expect(panel).toContainText('Station : Ouverte')
    await expect(panel).toHaveClass(/bg-station-green/)
  })

  test('offers to book a bike at an open station with bikes', async ({ page }) => {
    await clickStation(page, OPEN)

    const button = page.locator('#btnreservation')
    await expect(button).toHaveText(/Réserver/)
    await expect(button).toBeEnabled()
    await expect(button).not.toHaveAttribute('aria-disabled')
  })

  test('disables booking at an open station without bikes', async ({ page }) => {
    await clickStation(page, EMPTY)

    await expect(page.locator('#infos')).toContainText('Vélos disponibles : 0')
    await expect(page.locator('#infos')).toHaveClass(/bg-station-blue/)
    await expect(page.locator('#btnnoreservation')).toHaveText(/Aucun vélo disponible/)
    await expect(page.locator('#btnnoreservation')).toHaveAttribute('aria-disabled', 'true')
    await expect(page.locator('#btnreservation')).toHaveCount(0)
  })

  test('disables booking at a closed station', async ({ page }) => {
    await clickStation(page, CLOSED)

    await expect(page.locator('#infos')).toContainText('Station : Fermée')
    await expect(page.locator('#infos')).toHaveClass(/bg-station-red/)
    await expect(page.locator('#btnclosed')).toHaveText(/Fermée/)
    await expect(page.locator('#btnclosed')).toHaveAttribute('aria-disabled', 'true')
    await expect(page.locator('#btnreservation')).toHaveCount(0)
  })

  test('shrinks the map to make room for the panel', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const fullWidth = (await page.locator('#map').boundingBox()).width
    await clickStation(page, OPEN)
    await expect(page.locator('#infos')).toBeVisible()

    const map = await page.locator('#map').boundingBox()
    const infos = await page.locator('#infos').boundingBox()
    expect(map.width).toBeLessThan(fullWidth * 0.8)
    // Side by side: the panel starts where the map ends, on the same row.
    expect(infos.x).toBeCloseTo(map.x + map.width, 0)
    expect(infos.y).toBeCloseTo(map.y, 0)
  })

  test('opens the panel in a sheet at the bottom of small screens', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 })
    await clickStation(page, OPEN)
    await expect(page.locator('#infos')).toBeVisible()

    const sheet = await page.locator('#stationSheet').boundingBox()
    expect(sheet.width).toBeCloseTo(400, 0)
    expect(sheet.y + sheet.height).toBeCloseTo(800, 0)
    expect(sheet.height).toBeLessThanOrEqual(800 * 0.6 + 1)
  })

  test('replaces the panel when another station is clicked', async ({ page }) => {
    await clickStation(page, OPEN)
    await clickStation(page, CLOSED)

    await expect(page.locator('#infos')).toHaveCount(1)
    await expect(page.locator('#infos')).toContainText(CLOSED)
    await expect(page.locator('#infos')).not.toContainText(OPEN)
  })
})

// Playwright waits for aria-disabled elements to be enabled before a click:
// force the click, as a user can still click them.
test.describe('Unavailable booking buttons', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('explain why a closed station cannot be booked', async ({ page }) => {
    await clickStation(page, CLOSED)
    await page.locator('#btnclosed').click({ force: true })

    await expect(page.getByRole('dialog')).toHaveText(
      /Cette station est fermée, pas de réservation possible/,
    )
  })

  test('explain why a station without bikes cannot be booked', async ({ page }) => {
    await clickStation(page, EMPTY)
    await page.locator('#btnnoreservation').click({ force: true })

    await expect(page.getByRole('dialog')).toHaveText(
      /Cette station n'a pas de vélo disponible, pas de réservation possible/,
    )
  })

  test('open a single reservation block, however many clicks', async ({ page }) => {
    await clickStation(page, OPEN)
    await page.locator('#btnreservation').click()
    await page.locator('#btnreservation').click({ force: true })

    await expect(page.locator('#reservation')).toHaveCount(1)
  })
})

test.describe('Electric bikes', () => {
  test('are told apart in the panel, the list and on the pin', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, '10004 - OPERA')

    await expect(page.locator('#electric_bikes')).toHaveText('3')
    await expect(page.locator('#mechanical_bikes')).toHaveText('5')
    const pinCount = () =>
      page.evaluate(
        () =>
          window.__markers.find((m) => m.title === '10004 - OPERA').marker.options.icon.options
            .html,
      )
    expect(await pinCount()).toContain('<span class="station-pin-count">8</span>')

    await page.getByRole('button', { name: 'Liste' }).click()
    await expect(page.locator('#stations')).toContainText(
      '8 vélos disponibles (dont 3 électriques), 8 places libres',
    )
  })
})

test.describe('Station trend', () => {
  test('shows the bikes of the last 24 hours, as bars and as a table', async ({ page }) => {
    await page.goto('/')
    await clickStation(page, '10004 - OPERA')

    const trend = page.locator('.station-trend')
    await expect(trend.locator('figcaption')).toHaveText(
      "Vélos ces dernières 24 heures (jusqu'à 11)",
    )
    await expect(trend.locator('.station-trend-bar')).toHaveCount(24)
    await expect(trend.getByRole('table')).toBeAttached()
    await expect(trend.locator('tbody tr')).toHaveCount(24)
  })

  test('says when the history is unavailable', async ({ page }) => {
    await page.route('**/api/history?*', (route) => route.fulfill({ status: 502, json: {} }))
    await page.goto('/')
    await clickStation(page, '10004 - OPERA')

    await expect(page.getByText('Historique de la station indisponible')).toBeVisible()
  })
})
