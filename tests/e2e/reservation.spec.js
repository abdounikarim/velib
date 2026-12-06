import { test, expect, clickStation, markerState } from './support/fixtures.js'
import { signWithMouse, canvasHasDrawing, canvasIsDrawnAt } from './support/signature.js'

const STATION = '10001 - PLACE BELLECOUR'

async function openReservation(page) {
  await clickStation(page, STATION)
  await page.locator('#btnreservation').click()
  await expect(page.locator('#reservation')).toBeVisible()
}

test.describe('Reservation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('opens the reservation block with a signature pad', async ({ page }) => {
    await openReservation(page)

    await expect(page.locator('#reservation')).toContainText(
      `Réserver un vélo à la station : ${STATION}`,
    )
    await expect(page.locator('#simulationNotice')).toHaveText(
      "Démonstration : cette réservation est simulée. Aucun vélo n'est bloqué pour vous à la station.",
    )
    await expect(page.locator('#canvas')).toBeVisible()
    await expect(page.locator('#valider')).toHaveText(/Valider la réservation/)
    await expect(page.locator('#deleteCanvas')).toHaveText(/Effacer la signature/)
    await expect(page.locator('#btnback2')).toHaveText(/Retour à la carte/)
    await expect(page.locator('#btnreservation')).toHaveAttribute('aria-disabled', 'true')
  })

  test('draws the signature and clears it', async ({ page }) => {
    await openReservation(page)
    expect(await canvasHasDrawing(page)).toBe(false)

    await signWithMouse(page)
    expect(await canvasHasDrawing(page)).toBe(true)

    await page.locator('#deleteCanvas').click()
    expect(await canvasHasDrawing(page)).toBe(false)
  })

  test('draws exactly under the pointer', async ({ page }) => {
    await openReservation(page)
    const canvas = page.locator('#canvas')
    await canvas.scrollIntoViewIfNeeded()
    const box = await canvas.boundingBox()

    await page.mouse.move(box.x + 40, box.y + 150)
    await page.mouse.down()
    await page.mouse.move(box.x + 240, box.y + 150, { steps: 20 })
    await page.mouse.up()

    expect(await canvasIsDrawnAt(page, 140, 150)).toBe(true)
    expect(await canvasIsDrawnAt(page, 140, 100)).toBe(false)
  })

  test('refuses to confirm without a signature', async ({ page }) => {
    await openReservation(page)

    await page.locator('#valider').click()

    const notice = page.getByRole('dialog')
    await expect(notice).toHaveText(/Veuillez signer avant de valider la réservation/)
    await notice.getByRole('button', { name: 'OK' }).click()
    await expect(notice).toBeHidden()
    await expect(page.locator('#isReservation')).toHaveText('Aucune réservation en cours')
    await expect(page.locator('#reservation')).toBeVisible()
  })

  test('confirms the reservation and starts a 20-minute countdown', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()

    await expect(page.locator('#isReservation')).toHaveText(
      new RegExp(
        `^1 réservation à la station : ${STATION} pendant 19 minutes et \\d+ secondes \\(simulation\\)$`,
      ),
    )
    const storage = await page.evaluate(() => ({ ...sessionStorage }))
    expect(storage.station).toBe(STATION)
    expect(Number(storage.date)).toBeGreaterThan(0)
  })

  test('takes one bike off the station and highlights its marker', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()

    await expect(page.locator('#available_bike')).toHaveText('4')
    expect(await markerState(page, STATION)).toBe('reserved')
  })

  test('closes the reservation block after confirmation', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()

    await expect(page.locator('#reservation')).toHaveCount(0)
  })

  test('shows the reservation in progress when the station is opened again', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()
    await clickStation(page, STATION)

    await expect(page.locator('#btnreservation')).toHaveText(/Réservation en cours/)
    await expect(page.locator('#btnreservation')).toHaveAttribute('aria-disabled', 'true')
  })
})

test.describe('Reservation expiry', () => {
  test('expires the reservation after 20 minutes', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()

    await page.clock.runFor('20:02')

    await expect(page.locator('#isReservation')).toHaveText('Réservation expirée')
  })
})

test.describe('Reservation block', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('keeps the block of another station opened right after a confirmation', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()

    await clickStation(page, '10004 - OPERA')
    await page.locator('#btnreservation').click()
    await page.waitForTimeout(1500)

    await expect(page.locator('#reservation')).toContainText('10004 - OPERA')
  })

  test('warns once per click on a station already reserved', async ({ page }) => {
    const browserDialogs = []
    page.on('dialog', (dialog) => {
      browserDialogs.push(dialog.message())
      dialog.accept()
    })
    await openReservation(page)
    await signWithMouse(page)
    // A second click while the block fades out.
    await page.locator('#valider').click()
    await page.locator('#valider').dispatchEvent('click')

    await page.locator('#btnreservation').dispatchEvent('click')

    const notice = page.getByRole('dialog')
    await expect(notice).toHaveText(/Vous avez déjà réservé un vélo dans cette station/)
    await expect(page.locator('#notice p')).toHaveCount(1)
    expect(browserDialogs).toEqual([])
    await expect(page.locator('#reservation')).toHaveCount(0)
  })

  test('takes off a single bike, however often the reservation is confirmed', async ({ page }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()
    await page.locator('#valider').dispatchEvent('click')

    await expect(page.locator('#available_bike')).toHaveText('4')
    await clickStation(page, STATION)
    await expect(page.locator('#available_bike')).toHaveText('4')
  })

  test('gives the previous station its own color back after a new reservation', async ({
    page,
  }) => {
    await openReservation(page)
    await signWithMouse(page)
    await page.locator('#valider').click()
    expect(await markerState(page, STATION)).toBe('reserved')

    await clickStation(page, '10004 - OPERA')
    await page.locator('#btnreservation').click()
    await signWithMouse(page)
    await page.locator('#valider').click()

    expect(await markerState(page, '10004 - OPERA')).toBe('reserved')
    expect(await markerState(page, STATION)).toBe('green')
  })
})
