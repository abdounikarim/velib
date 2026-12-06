import { test, expect, routeStations, stations } from './support/fixtures.js'

test.describe('Station list', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Liste' }).click()
  })

  test('replaces the map with every station, sorted by name', async ({ page }) => {
    await expect(page.locator('#map')).toBeHidden()
    await expect(page.getByRole('button', { name: 'Liste' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const list = page.getByRole('region', { name: 'Liste des stations' })
    await expect(list.getByRole('listitem')).toHaveCount(stations.length)
    await expect(list.getByRole('listitem').first()).toContainText('10001 - PLACE BELLECOUR')
    await expect(list.getByRole('listitem').first()).toContainText(
      '5 vélos disponibles, 15 places libres',
    )
    await expect(page.locator('#stationCount')).toHaveText(`${stations.length} stations`)
  })

  test('finds a station by name or address', async ({ page }) => {
    const search = page.getByLabel('Rechercher une station')

    await search.fill('terreaux')
    await expect(page.locator('#stations li')).toHaveCount(1)
    await expect(page.locator('#stations li')).toContainText('10003 - HOTEL DE VILLE')
    await expect(page.locator('#stations li')).toContainText('Fermée')

    await search.fill('nulle part')
    await expect(page.locator('#stationCount')).toHaveText('Aucune station trouvée')
  })

  test('opens the station panel and the reservation from the list', async ({ page }) => {
    await page.getByRole('button', { name: /10001 - PLACE BELLECOUR/ }).click()

    await expect(page.locator('#infos')).toContainText(
      'Nom de la station : 10001 - PLACE BELLECOUR',
    )
    await page.locator('#btnreservation').click()
    await expect(page.locator('#reservation')).toBeVisible()
  })

  test('goes back to the map', async ({ page }) => {
    await page.getByRole('button', { name: 'Carte' }).click()

    await expect(page.locator('#map')).toBeVisible()
    await expect(page.locator('#stationList')).toBeHidden()
  })

  test('shows fresh data after a refresh', async ({ page }) => {
    await page.clock.install()
    await page.reload()
    await page.getByRole('button', { name: 'Liste' }).click()
    await expect(page.locator('#stations li')).toHaveCount(stations.length)

    await routeStations(
      page,
      stations.map((s) => (s.number === 10001 ? { ...s, available_bikes: 1 } : s)),
    )
    const refresh = page.waitForResponse('**/station_status.json')
    await page.clock.runFor('01:00')
    await refresh

    await expect(page.locator('#stations li').first()).toContainText('1 vélo disponible')
  })
})

test.describe('Filters', () => {
  test('show only the stations with a bike, or with a free dock', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Liste' }).click()
    const items = page.locator('#stations li')
    await expect(items).toHaveCount(4)

    await page.getByLabel('avec un vélo').check()
    await expect(items).toHaveCount(2)
    await expect(page.locator('#stations')).not.toContainText('GARE PART-DIEU')

    await page.getByLabel('avec un vélo').uncheck()
    await page.getByLabel('avec une place libre').check()
    await expect(items).toHaveCount(3)
    await expect(page.locator('#stations')).not.toContainText('HOTEL DE VILLE')
  })
})
