import { describe, it, expect } from 'vitest'
import { distanceMeters, formatDistance as format, nearestStation } from '../../src/app/nearby.ts'

// French puts a no-break space before the unit: compare with plain spaces.
const formatDistance = (meters, locale) => format(meters, locale).replace(/\s/g, ' ')

const BELLECOUR = { lat: 45.7578, lng: 4.832 }
const PART_DIEU = { lat: 45.7606, lng: 4.8593 }

const station = (name, position, extra = {}) => ({
  name,
  position,
  status: 'OPEN',
  available_bikes: 3,
  available_bike_stands: 3,
  ...extra,
})

describe('distanceMeters', () => {
  it('measures the distance between two places in Lyon', () => {
    // Place Bellecour to the Part-Dieu station: about 2.1 km as the crow flies.
    expect(distanceMeters(BELLECOUR, PART_DIEU)).toBeGreaterThan(2000)
    expect(distanceMeters(BELLECOUR, PART_DIEU)).toBeLessThan(2300)
    expect(distanceMeters(BELLECOUR, BELLECOUR)).toBe(0)
  })
})

describe('nearestStation', () => {
  const markers = [
    station('Bellecour', BELLECOUR),
    station('Part-Dieu', PART_DIEU, { available_bikes: 0 }),
    station('Closed', { lat: 45.7607, lng: 4.8594 }, { status: 'CLOSED' }),
  ]

  it('skips stations without a bike, and closed ones', () => {
    expect(nearestStation(markers, PART_DIEU, 'bike')?.marker.name).toBe('Bellecour')
  })

  it('finds the nearest free dock, even at a station without a bike', () => {
    expect(nearestStation(markers, PART_DIEU, 'dock')?.marker.name).toBe('Part-Dieu')
    const full = markers.map((m) => ({
      ...m,
      available_bike_stands: m.name === 'Part-Dieu' ? 0 : 3,
    }))
    expect(nearestStation(full, PART_DIEU, 'dock')?.marker.name).toBe('Bellecour')
  })

  it('gives the distance to it', () => {
    expect(nearestStation(markers, BELLECOUR, 'bike')?.meters).toBe(0)
  })

  it('finds nothing when no station fits', () => {
    expect(nearestStation([markers[1]], BELLECOUR, 'bike')).toBeNull()
  })
})

describe('formatDistance', () => {
  it('rounds short distances to 10 m', () => {
    expect(formatDistance(347, 'fr-FR')).toBe('350 m')
    expect(formatDistance(2, 'fr-FR')).toBe('10 m')
  })

  it('gives longer distances in km, in the language of the page', () => {
    expect(formatDistance(2140, 'fr-FR')).toBe('2,1 km')
    expect(formatDistance(2140, 'en-GB')).toBe('2.1 km')
  })
})
