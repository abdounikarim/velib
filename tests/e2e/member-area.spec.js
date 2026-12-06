import { test, expect, clickStation, routeSupabase, signIn, USER } from './support/fixtures.js'

const OPERA = '10004 - OPERA'
const BELLECOUR = '10001 - PLACE BELLECOUR'

const openAccount = async (page) => {
  await page.getByRole('button', { name: /My account|Mon compte/ }).click()
  return page.getByRole('dialog', { name: /My account|Mon compte/ })
}

test.describe('Member area', () => {
  test('brings the account favorites in, and saves new ones to it', async ({ page }) => {
    const tables = { favorites: [{ user_id: USER.id, city: 'lyon', station: '#10004' }] }
    await routeSupabase(page, tables)
    await signIn(page)
    await page.goto('/')

    const dialog = await openAccount(page)
    await expect(dialog.locator('#memberFavorites')).toContainText(OPERA)
    await dialog.getByRole('button', { name: 'Fermer' }).click()

    await clickStation(page, BELLECOUR)
    const saved = page.waitForRequest(
      (request) => request.url().includes('/rest/v1/favorites') && request.method() === 'POST',
    )
    await page.getByRole('button', { name: 'Station favorite' }).click()
    expect((await saved).postDataJSON()).toMatchObject({ city: 'lyon', station: '#10001' })

    const removed = page.waitForRequest(
      (request) => request.url().includes('/rest/v1/favorites') && request.method() === 'DELETE',
    )
    await page.getByRole('button', { name: 'Station favorite' }).click()
    expect((await removed).url()).toContain('station=eq.%2310001')
  })

  test('takes the language kept with the account', async ({ page }) => {
    await routeSupabase(page, {
      preferences: [{ user_id: USER.id, language: 'en', city: 'lyon' }],
    })
    await signIn(page)
    await page.goto('/')

    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('keeps each booking in the history', async ({ page }) => {
    await signIn(page)
    await page.goto('/')
    await clickStation(page, BELLECOUR)
    await page.locator('#btnreservation').click()
    await page.getByLabel('Ou signez en saisissant votre nom').fill('Ada')
    const recorded = page.waitForRequest(
      (request) => request.url().includes('/rest/v1/reservations') && request.method() === 'POST',
    )
    await page.locator('#valider').click()
    expect((await recorded).postDataJSON()).toMatchObject({ city: 'lyon', station: BELLECOUR })

    const dialog = await openAccount(page)
    await expect(dialog.locator('#memberReservations')).toContainText(BELLECOUR)
  })

  test('deletes the account after a confirmation', async ({ page }) => {
    await page.route('**/api/account', (route) => route.fulfill({ status: 204 }))
    await signIn(page)
    await page.goto('/')

    const dialog = await openAccount(page)
    await dialog.getByRole('button', { name: 'Supprimer mon compte' }).click()
    const deletion = page.waitForRequest((request) => request.url().endsWith('/api/account'))
    await dialog.getByRole('button', { name: 'Oui, supprimer mon compte' }).click()

    const request = await deletion
    expect(request.method()).toBe('DELETE')
    expect(request.headers().authorization).toBe('Bearer e2e-access-token')
    await expect(dialog.locator('#accountDeleted')).toHaveText('Votre compte a été supprimé.')
  })
})
