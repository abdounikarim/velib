import { describe, it, expect, vi, beforeEach } from 'vitest'

const init = vi.fn()
vi.mock('@sentry/svelte', () => ({ init }))

const { startErrorTracking } = await import('../../src/app/error-tracking.ts')

describe('startErrorTracking', () => {
  beforeEach(() => init.mockClear())

  it('does nothing without a Sentry key', async () => {
    await startErrorTracking('')
    expect(init).not.toHaveBeenCalled()
  })

  it('starts Sentry without personal data when the key is set', async () => {
    await startErrorTracking('https://key@sentry.example/1')
    expect(init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://key@sentry.example/1',
        dataCollection: expect.objectContaining({ userInfo: false, cookies: false }),
      }),
    )
  })
})
