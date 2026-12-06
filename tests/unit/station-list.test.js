import { describe, it, expect } from 'vitest'
import {
  availabilityLabel,
  filterStations,
  normalize,
  passesFilters,
} from '../../src/app/station-list.ts'

const marker = (name, address, extra = {}) => ({
  name,
  address,
  available_bikes: 2,
  electric_bikes: null,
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

  it('tells the electric bikes apart when the feed does', () => {
    expect(availabilityLabel(marker('A', '', { electric_bikes: 1 }))).toBe(
      '2 vélos disponibles (dont 1 électrique), 1 place libre',
    )
    expect(availabilityLabel(marker('A', '', { available_bikes: 0, electric_bikes: 0 }))).toBe(
      '0 vélo disponible, 1 place libre',
    )
  })

  it('says when the station is closed', () => {
    expect(availabilityLabel(marker('A', '', { bgcolor: 'red' }))).toBe('Fermée')
  })
})

describe('passesFilters', () => {
  const open = marker('A', '', { status: 'OPEN', available_bikes: 2, available_bike_stands: 0 })
  const closed = marker('B', '', { status: 'CLOSED' })

  it('lets every station through without a filter', () => {
    expect(passesFilters(closed, { bikes: false, docks: false })).toBe(true)
  })

  it('keeps the open stations with a bike, or with a free dock', () => {
    expect(passesFilters(open, { bikes: true, docks: false })).toBe(true)
    expect(passesFilters(open, { bikes: false, docks: true })).toBe(false)
    expect(passesFilters(open, { bikes: true, docks: true })).toBe(false)
    expect(passesFilters(closed, { bikes: true, docks: false })).toBe(false)
  })
})
