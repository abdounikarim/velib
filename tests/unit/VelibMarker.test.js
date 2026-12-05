import { describe, it, expect } from 'vitest'
import { VelibMarker } from '../../src/app/VelibMarker.ts'

describe('VelibMarker.icon', () => {
  it('shows a green icon when bikes are available', () => {
    const icon = VelibMarker.icon({ status: 'OPEN', available_bikes: 5 })
    expect(icon).toBe('https://maps.google.com/mapfiles/ms/icons/green-dot.png')
    expect(VelibMarker.bgcolor).toBe('green')
  })

  it('shows a blue icon when the station is empty', () => {
    const icon = VelibMarker.icon({ status: 'OPEN', available_bikes: 0 })
    expect(icon).toBe('https://maps.google.com/mapfiles/ms/icons/blue-dot.png')
    expect(VelibMarker.bgcolor).toBe('blue')
  })

  it('shows a red icon when the station is closed', () => {
    const icon = VelibMarker.icon({ status: 'CLOSED', available_bikes: 5 })
    expect(icon).toBe('https://maps.google.com/mapfiles/ms/icons/red-dot.png')
    expect(VelibMarker.bgcolor).toBe('red')
  })
})

describe('VelibMarker.stop', () => {
  it('gives the reserved station its own icon back', () => {
    sessionStorage.setItem('station', 'GARE PART-DIEU')
    sessionStorage.setItem('date', String(Date.now()))
    const emptyStation = {
      name: 'GARE PART-DIEU',
      icon: 'https://maps.google.com/mapfiles/ms/icons/ltblue-dot.png',
      defaultIcon: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
      setAnimation: () => {},
    }
    VelibMarker.locations = [emptyStation]

    VelibMarker.stop()

    expect(emptyStation.icon).toBe('https://maps.google.com/mapfiles/ms/icons/blue-dot.png')
    sessionStorage.clear()
  })
})
