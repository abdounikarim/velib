import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { VelibReservation } from '../../src/app/VelibReservation.ts'

describe('VelibReservation.countDown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.setItem('date', String(Date.now()))
    document.body.innerHTML = '<p id="isReservation"></p>'
  })

  afterEach(() => {
    vi.useRealTimers()
    sessionStorage.clear()
    document.body.innerHTML = ''
  })

  it('keeps a single countdown after several reservations', () => {
    VelibReservation.countDown()
    VelibReservation.countDown()
    VelibReservation.countDown()

    expect(vi.getTimerCount()).toBe(1)
  })
})
