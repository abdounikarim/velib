import { afterEach, describe, it, expect, vi } from 'vitest'
import { VelibMarker } from '../../src/app/VelibMarker.ts'

function stationMarker(name, bgcolor) {
  return { name, bgcolor, pin: { setState: vi.fn(), onClick: vi.fn() } }
}

describe('VelibMarker.setReserved', () => {
  afterEach(() => sessionStorage.clear())

  it('shows the station color, or the reserved look', () => {
    const marker = stationMarker('GARE PART-DIEU', 'blue')

    VelibMarker.setReserved(marker, false)
    VelibMarker.setReserved(marker, true)

    expect(marker.pin.setState.mock.calls).toEqual([['blue'], ['reserved']])
  })

  it('gives the previously reserved station its own color back (B5)', () => {
    sessionStorage.setItem('station', 'GARE PART-DIEU')
    sessionStorage.setItem('date', String(Date.now()))
    const emptyStation = stationMarker('GARE PART-DIEU', 'blue')
    VelibMarker.locations = [emptyStation]

    VelibMarker.stop()

    expect(emptyStation.pin.setState).toHaveBeenLastCalledWith('blue')
  })
})
