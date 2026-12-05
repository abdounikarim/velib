import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { loadScript } from './support/load-script.js'

const VelibReservation = loadScript('VelibReservation.js', 'VelibReservation')

describe('VelibReservation.countDown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    globalThis.sessionStorage = { getItem: () => String(Date.now()) }
    globalThis.$ = () => ({ html: () => {} })
  })

  afterEach(() => {
    vi.useRealTimers()
    delete globalThis.sessionStorage
    delete globalThis.$
  })

  it('keeps a single countdown after several reservations', () => {
    VelibReservation.countDown()
    VelibReservation.countDown()
    VelibReservation.countDown()

    expect(vi.getTimerCount()).toBe(1)
  })
})
