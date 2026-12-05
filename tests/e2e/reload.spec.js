import { test, expect, clickStation } from './support/fixtures.js'
import { signWithMouse } from './support/signature.js'

const STATION = '10001 - PLACE BELLECOUR'

test.describe('Reservation after a page reload', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await clickStation(page, STATION)
    await page.locator('#btnreservation').click()
    await signWithMouse(page)
    await page.locator('#valider').click()
    await expect(page.locator('#isReservation')).toContainText(STATION)
    await page.reload()
  })

  test('keeps the countdown running', async ({ page }) => {
    await expect(page.locator('#isReservation')).toHaveText(
      new RegExp(`^1 réservation à la station : ${STATION} pendant 19 minutes et \\d+ secondes$`),
    )
  })

  test('keeps the reserved station highlighted', async ({ page }) => {
    await expect
      .poll(() =>
        page.evaluate(
          (name) => (window.__markers || []).find((marker) => marker.name === name)?.animation,
          STATION,
        ),
      )
      .toBe(1)
  })

  test('keeps the reservation in progress on the station panel', async ({ page }) => {
    await clickStation(page, STATION)

    await expect(page.locator('#btnreservation')).toHaveText(/Réservation en cours/)
  })
})
