import { afterEach, describe, it, expect, vi } from 'vitest'
import { VelibMarker } from '../../src/app/VelibMarker.ts'

function stationMarker(name, bgcolor) {
  return { name, bgcolor, pin: { setState: vi.fn(), setCount: vi.fn(), onClick: vi.fn() } }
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

describe('VelibMarker.update', () => {
  afterEach(() => {
    sessionStorage.clear()
    VelibMarker.locations = []
  })

  const station = {
    number: 10001,
    name: 'BELLECOUR',
    address: 'Place Bellecour',
    bike_stands: 20,
    available_bike_stands: 20,
    available_bikes: 0,
    bonus: false,
    status: 'OPEN',
  }

  it('shows the fresh numbers and color of each station', () => {
    const marker = { ...stationMarker('BELLECOUR', 'green'), number: 10001, available_bikes: 5 }
    VelibMarker.locations = [marker]

    VelibMarker.update([station])

    expect(marker.available_bikes).toBe(0)
    expect(marker.available_bike_stands).toBe(20)
    expect(marker.bgcolor).toBe('blue')
    expect(marker.pin.setState).toHaveBeenLastCalledWith('blue')
  })

  it('keeps the reserved look of the reserved station', () => {
    sessionStorage.setItem('station', 'BELLECOUR')
    sessionStorage.setItem('date', String(Date.now()))
    const marker = { ...stationMarker('BELLECOUR', 'green'), number: 10001 }
    VelibMarker.locations = [marker]

    VelibMarker.update([station])

    expect(marker.pin.setState).toHaveBeenLastCalledWith('reserved')
  })

  it('leaves a station missing from the fresh data as it was', () => {
    const marker = { ...stationMarker('OPERA', 'green'), number: 10004, available_bikes: 2 }
    VelibMarker.locations = [marker]

    VelibMarker.update([station])

    expect(marker.available_bikes).toBe(2)
    expect(marker.pin.setState).not.toHaveBeenCalled()
  })
})
