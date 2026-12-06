import { afterEach, describe, expect, it, vi } from 'vitest'

const inject = vi.fn()
vi.mock('@vercel/analytics', () => ({ inject }))

const { startAnalytics } = await import('../../src/app/analytics.ts')

describe('startAnalytics', () => {
  afterEach(() => inject.mockClear())

  it('measures the production site only', async () => {
    await startAnalytics('preview')
    await startAnalytics(undefined)
    expect(inject).not.toHaveBeenCalled()

    await startAnalytics('production')
    expect(inject).toHaveBeenCalledOnce()
  })

  it('leaves the open station out of the page address', async () => {
    await startAnalytics('production')
    const { beforeSend } = inject.mock.calls[0][0]

    expect(
      beforeSend({ type: 'pageview', url: 'https://velib.example/?city=nantes#station=5' }),
    ).toEqual({
      type: 'pageview',
      url: 'https://velib.example/?city=nantes',
    })
  })
})
