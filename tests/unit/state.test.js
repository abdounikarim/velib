import { afterEach, describe, it, expect } from 'vitest'
import { state } from '../../src/app/state.ts'

describe('state.reservation', () => {
  afterEach(() => sessionStorage.clear())

  it('is empty before any reservation', () => {
    expect(state.reservation()).toBeNull()
    expect(state.isReserved('10001 - PLACE BELLECOUR')).toBe(false)
  })

  it('remembers the reserved station and the bikes left there', () => {
    state.reserve('10001 - PLACE BELLECOUR', 1764928800000, 4)

    expect(state.reservation()).toEqual({
      station: '10001 - PLACE BELLECOUR',
      startedAt: 1764928800000,
    })
    expect(state.isReserved('10001 - PLACE BELLECOUR')).toBe(true)
    expect(state.isReserved('10004 - OPERA')).toBe(false)
    expect(sessionStorage.getItem('bikes')).toBe('4')
  })

  it('replaces the previous reservation', () => {
    state.reserve('10001 - PLACE BELLECOUR', 1764928800000, 4)
    state.reserve('10004 - OPERA', 1764929000000, 7)

    expect(state.reservation()?.station).toBe('10004 - OPERA')
    expect(state.isReserved('10001 - PLACE BELLECOUR')).toBe(false)
  })
})
