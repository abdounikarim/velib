import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { VelibMarker } from '../../src/app/VelibMarker.ts'

// Minimal stand-in for the Google Maps marker library.
class PinElement {
  constructor(options) {
    Object.assign(this, options)
    this.element = document.createElement('div')
  }
}

function stationMarker(name, bgcolor) {
  return { name, bgcolor, element: { content: null } }
}

describe('VelibMarker.setReserved', () => {
  beforeEach(() => {
    globalThis.google = { maps: { marker: { PinElement } } }
  })

  afterEach(() => {
    delete globalThis.google
    sessionStorage.clear()
  })

  it('shows the station color', () => {
    const marker = stationMarker('GARE PART-DIEU', 'blue')

    VelibMarker.setReserved(marker, false)

    expect(marker.element.content.dataset.state).toBe('blue')
    expect(marker.element.content.classList.contains('marker-reserved')).toBe(false)
  })

  it('highlights the reserved station', () => {
    const marker = stationMarker('PLACE BELLECOUR', 'green')

    VelibMarker.setReserved(marker, true)

    expect(marker.element.content.dataset.state).toBe('reserved')
    expect(marker.element.content.classList.contains('marker-reserved')).toBe(true)
  })

  it('gives the previously reserved station its own color back (B5)', () => {
    sessionStorage.setItem('station', 'GARE PART-DIEU')
    sessionStorage.setItem('date', String(Date.now()))
    const emptyStation = stationMarker('GARE PART-DIEU', 'blue')
    VelibMarker.setReserved(emptyStation, true)
    VelibMarker.locations = [emptyStation]

    VelibMarker.stop()

    expect(emptyStation.element.content.dataset.state).toBe('blue')
  })
})
