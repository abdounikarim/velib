import { describe, it, expect } from 'vitest'
import { LeafletMapProvider } from '../../src/app/maps/leaflet-map-provider.ts'

function addMarker() {
  return new LeafletMapProvider().addMarker({ lat: 45.76, lng: 4.83 }, 'OPERA')
}

describe('LeafletMapProvider markers', () => {
  it('shows the station state on the pin', () => {
    const marker = addMarker()

    marker.setState('blue')
    let html = marker.marker.options.icon.options.html
    expect(html).toContain('data-state="blue"')
    expect(html).not.toContain('marker-reserved')

    marker.setState('reserved')
    html = marker.marker.options.icon.options.html
    expect(html).toContain('data-state="reserved"')
    expect(html).toContain('marker-reserved')
    expect(marker.state).toBe('reserved')
  })

  it('shows the number of available bikes on the pin', () => {
    const marker = addMarker()
    marker.setState('green')
    expect(marker.marker.options.icon.options.html).not.toContain('station-pin-count')

    marker.setCount(7)
    expect(marker.marker.options.icon.options.html).toContain(
      '<span class="station-pin-count">7</span>',
    )

    marker.setState('reserved')
    expect(marker.marker.options.icon.options.html).toContain('>7</span>')
  })

  it('names the marker after its station, for screen readers', () => {
    const marker = addMarker()

    expect(marker.marker.options.title).toBe('OPERA')
    expect(marker.marker.options.alt).toBe('OPERA')
    expect(marker.marker.options.keyboard).toBe(true)
  })

  it('calls the click handler when the marker is clicked', () => {
    const marker = addMarker()
    let clicked = false

    marker.onClick(() => (clicked = true))
    marker.marker.fire('click')

    expect(clicked).toBe(true)
  })
})
