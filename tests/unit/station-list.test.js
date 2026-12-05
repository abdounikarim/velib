import { describe, it, expect } from 'vitest'
import { availabilityLabel, filterStations, normalize } from '../../src/app/station-list.ts'

const marker = (name, address, extra = {}) => ({
  name,
  address,
  available_bikes: 2,
  available_bike_stands: 1,
  bgcolor: 'green',
  ...extra,
})

describe('normalize', () => {
  it('ignores case and accents', () => {
    expect(normalize('Hôtel de Ville')).toBe('hotel de ville')
  })
})

describe('filterStations', () => {
  const markers = [
    marker('10003 - HOTEL DE VILLE', 'Place des Terreaux'),
    marker('10001 - PLACE BELLECOUR', 'Place Bellecour'),
    marker('10002 - GARE PART-DIEU', 'Boulevard Vivier Merle'),
  ]

  it('sorts every station by name when the query is empty', () => {
    expect(filterStations(markers, '  ').map((m) => m.name)).toEqual([
      '10001 - PLACE BELLECOUR',
      '10002 - GARE PART-DIEU',
      '10003 - HOTEL DE VILLE',
    ])
  })

  it('finds stations by name or address, without accents', () => {
    expect(filterStations(markers, 'hôtel').map((m) => m.name)).toEqual(['10003 - HOTEL DE VILLE'])
    expect(filterStations(markers, 'vivier').map((m) => m.name)).toEqual(['10002 - GARE PART-DIEU'])
    expect(filterStations(markers, 'place')).toHaveLength(2)
  })
})

describe('availabilityLabel', () => {
  it('gives bikes and free stands, singular or plural', () => {
    expect(availabilityLabel(marker('A', ''))).toBe('2 vélos disponibles, 1 place libre')
    expect(
      availabilityLabel(marker('A', '', { available_bikes: 1, available_bike_stands: 0 })),
    ).toBe('1 vélo disponible, 0 place libre')
  })

  it('says when the station is closed', () => {
    expect(availabilityLabel(marker('A', '', { bgcolor: 'red' }))).toBe('Fermée')
  })
})
