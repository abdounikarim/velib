import { test, expect, signIn } from './support/fixtures.js'

test.describe('Account', () => {
  test('sends a sign-in link by email', async ({ page }) => {
    await page.goto('/')
    const otp = page.waitForRequest((request) => request.url().includes('/auth/v1/otp'))
    await page.getByRole('button', { name: 'Mon compte' }).click()

    const dialog = page.getByRole('dialog', { name: 'Mon compte' })
    await dialog.getByLabel('Adresse e-mail').fill('ada@example.com')
    await dialog.getByRole('button', { name: 'Recevoir le lien de connexion' }).click()

    const body = (await otp).postDataJSON()
    expect(body.email).toBe('ada@example.com')
    await expect(dialog.locator('#accountSent')).toContainText(
      'Un lien de connexion a été envoyé à ada@example.com',
    )
  })

  test('shows who is signed in, and signs out', async ({ page }) => {
    await signIn(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Mon compte' }).click()

    const dialog = page.getByRole('dialog', { name: 'Mon compte' })
    await expect(dialog.locator('#accountSignedIn')).toHaveText('Connecté avec ada@example.com')
    await dialog.getByRole('button', { name: 'Se déconnecter' }).click()
    await expect(dialog.getByLabel('Adresse e-mail')).toBeVisible()
  })
})
