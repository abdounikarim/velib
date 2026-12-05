import { test, expect, stations, GBFS_URL, gbfsFeeds } from './support/fixtures.js'

test.describe('Station data error', () => {
  test('explains the error and loads the stations again on demand', async ({ page }) => {
    let failing = true
    const { station_status } = gbfsFeeds()
    await page.route(`${GBFS_URL}/station_status.json`, (route) =>
      failing ? route.abort('internetdisconnected') : route.fulfill({ json: station_status }),
    )
    await page.goto('/')

    const error = page.getByRole('alert')
    await expect(error).toContainText('Impossible de charger les stations.')
    expect(await page.evaluate(() => window.__markers.length)).toBe(0)

    failing = false
    await page.getByRole('button', { name: 'Réessayer' }).click()

    await expect(error).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.__markers.length)).toBe(stations.length)
  })

  test('explains the error when the server answers with an error status', async ({ page }) => {
    await page.route(`${GBFS_URL}/station_status.json`, (route) =>
      route.fulfill({ status: 503, body: 'Service Unavailable' }),
    )
    await page.goto('/')

    await expect(page.getByRole('alert')).toContainText('Impossible de charger les stations.')
  })
})
