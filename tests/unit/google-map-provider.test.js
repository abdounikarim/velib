import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { GoogleMapProvider } from '../../src/app/maps/google-map-provider.ts'

// Minimal stand-in for the Google Maps marker library.
class AdvancedMarkerElement {
  constructor(options) {
    Object.assign(this, options)
    this.listeners = {}
  }
  addEventListener(event, handler) {
    this.listeners[event] = handler
  }
}
class PinElement {
  constructor(options) {
    Object.assign(this, options)
    this.element = document.createElement('div')
  }
}

describe('GoogleMapProvider markers', () => {
  beforeEach(() => {
    globalThis.google = { maps: { marker: { AdvancedMarkerElement, PinElement } } }
  })

  afterEach(() => {
    delete globalThis.google
  })

  it('shows the station state on the pin', () => {
    const marker = new GoogleMapProvider('key', 'map-id').addMarker({ lat: 45, lng: 4 }, 'OPERA')

    marker.setState('blue')
    expect(marker.element.content.dataset.state).toBe('blue')
    expect(marker.element.content.classList.contains('marker-reserved')).toBe(false)

    marker.setState('reserved')
    expect(marker.element.content.dataset.state).toBe('reserved')
    expect(marker.element.content.classList.contains('marker-reserved')).toBe(true)
  })

  it('calls the click handler when the marker is clicked', () => {
    const marker = new GoogleMapProvider('key', 'map-id').addMarker({ lat: 45, lng: 4 }, 'OPERA')
    let clicked = false

    marker.onClick(() => (clicked = true))
    marker.element.listeners['gmp-click']()

    expect(clicked).toBe(true)
  })
})
