import { test, expect } from './support/fixtures.js'

// Nominatim, through the site's relay, finds an address near the Part-Dieu station.
const PLACE = { label: '5 Place Charles Béraudier, Lyon', lat: 45.7606, lng: 4.8593 }

test.describe('Address search', () => {
  test('opens the station with a bike nearest to the chosen address', async ({ page }) => {
    await page.route('**/api/geocode?*', (route) => route.fulfill({ json: [PLACE] }))
    await page.goto('/')

    await page.getByLabel('Rechercher une adresse à Lyon').fill('place charles beraudier')
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click()
    await expect(page.getByText('1 adresse trouvée')).toBeVisible()
    await page.getByRole('button', { name: PLACE.label }).click()

    await expect(page.locator('#infos')).toContainText('10004 - OPERA')
    await expect(page.locator('#addressNearest')).toContainText(/10004 - OPERA, à 1,9\s?km/)
  })

  test('opens the station with a free dock nearest to a destination', async ({ page }) => {
    await page.route('**/api/geocode?*', (route) => route.fulfill({ json: [PLACE] }))
    await page.goto('/')

    await page.getByLabel('une place libre, pour y aller').check()
    await page.getByLabel('Rechercher une adresse à Lyon').fill('place charles beraudier')
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click()
    await page.getByRole('button', { name: PLACE.label }).click()

    await expect(page.locator('#infos')).toContainText('10002 - GARE PART-DIEU')
    await expect(page.locator('#addressNearest')).toContainText(
      /Place libre la plus proche : 10002 - GARE PART-DIEU/,
    )
  })

  test('says when no address matches', async ({ page }) => {
    await page.route('**/api/geocode?*', (route) => route.fulfill({ json: [] }))
    await page.goto('/')

    await page.getByLabel('Rechercher une adresse à Lyon').fill('nulle part')
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click()

    await expect(page.getByText('Aucune adresse trouvée')).toBeVisible()
  })

  test('says when the search is unavailable', async ({ page }) => {
    await page.route('**/api/geocode?*', (route) => route.fulfill({ status: 502, json: {} }))
    await page.goto('/')

    await page.getByLabel('Rechercher une adresse à Lyon').fill('bellecour')
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click()

    await expect(page.getByText("La recherche d'adresse est indisponible")).toBeVisible()
  })
})
