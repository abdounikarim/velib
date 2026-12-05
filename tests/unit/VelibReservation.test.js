import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { VelibReservation } from '../../src/app/VelibReservation.ts'

describe('VelibReservation.countDown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.setItem('date', String(Date.now()))
    globalThis.$ = () => ({ html: () => {} })
  })

  afterEach(() => {
    vi.useRealTimers()
    sessionStorage.clear()
    delete globalThis.$
  })

  it('keeps a single countdown after several reservations', () => {
    VelibReservation.countDown()
    VelibReservation.countDown()
    VelibReservation.countDown()

    expect(vi.getTimerCount()).toBe(1)
  })
})
