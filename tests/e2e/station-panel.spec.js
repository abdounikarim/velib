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
    await expect(panel).toHaveClass(/green/)
  })

  test('offers to book a bike at an open station with bikes', async ({ page }) => {
    await clickStation(page, OPEN)

    const button = page.locator('#btnreservation')
    await expect(button).toHaveText(/Réserver/)
    await expect(button).toBeEnabled()
    await expect(button).not.toHaveClass(/disabled/)
  })

  test('disables booking at an open station without bikes', async ({ page }) => {
    await clickStation(page, EMPTY)

    await expect(page.locator('#infos')).toContainText('Vélos disponibles : 0')
    await expect(page.locator('#infos')).toHaveClass(/light-blue/)
    await expect(page.locator('#btnnoreservation')).toHaveText(/Aucun vélo disponible/)
    await expect(page.locator('#btnnoreservation')).toHaveClass(/disabled/)
    await expect(page.locator('#btnreservation')).toHaveCount(0)
  })

  test('disables booking at a closed station', async ({ page }) => {
    await clickStation(page, CLOSED)

    await expect(page.locator('#infos')).toContainText('Station : Fermée')
    await expect(page.locator('#infos')).toHaveClass(/red/)
    await expect(page.locator('#btnclosed')).toHaveText(/Fermée/)
    await expect(page.locator('#btnclosed')).toHaveClass(/disabled/)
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

  test('puts the panel under the map on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 })
    await clickStation(page, OPEN)
    await expect(page.locator('#infos')).toBeVisible()

    // Measured together: the page scrolls to the panel meanwhile.
    const [map, infos] = await page.evaluate(() =>
      ['#map', '#infos'].map((selector) => {
        const box = document.querySelector(selector).getBoundingClientRect()
        return { y: box.top, height: box.height, width: box.width }
      }),
    )
    expect(infos.y).toBeGreaterThanOrEqual(map.y + map.height - 1)
    expect(infos.width).toBeCloseTo(map.width, 0)
  })

  test('replaces the panel when another station is clicked', async ({ page }) => {
    await clickStation(page, OPEN)
    await clickStation(page, CLOSED)

    await expect(page.locator('#infos')).toHaveCount(1)
    await expect(page.locator('#infos')).toContainText(CLOSED)
    await expect(page.locator('#infos')).not.toContainText(OPEN)
  })
})
