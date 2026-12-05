import { describe, it, expect } from 'vitest'
import { loadScript } from './support/load-script.js'

const VelibMarker = loadScript('VelibMarker.js', 'VelibMarker')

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
