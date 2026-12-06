import { afterEach, describe, it, expect, vi } from 'vitest'
import { GbfsSource, GBFS_RELAY_URL, toStation } from '../../src/app/sources/gbfs-source.ts'

const info = {
  station_id: '1024',
  name: 'ROUVILLE',
  lat: 45.769684,
  lon: 4.824607,
  address: 'PLACE ROUVILLE',
  capacity: 17,
  _is_bonus: true,
}
const status = {
  station_id: 1024,
  num_bikes_available: 3,
  num_docks_available: 14,
  is_installed: true,
  is_renting: true,
  last_reported: 1795227391,
}

const feed = (stations) => new Response(JSON.stringify({ data: { stations } }))

describe('toStation', () => {
  it('maps the GBFS information and status of a station', () => {
    expect(toStation(info, status)).toEqual({
      number: 1024,
      contract_name: 'Lyon',
      name: 'ROUVILLE',
      address: 'PLACE ROUVILLE',
      position: { lat: 45.769684, lng: 4.824607 },
      banking: false,
      bonus: true,
      bike_stands: 17,
      available_bike_stands: 14,
      available_bikes: 3,
      electric_bikes: null,
      status: 'OPEN',
      last_update: 1795227391000,
    })
  })

  it('counts the electric bikes when the feed gives the bikes by type', () => {
    const typed = {
      ...status,
      vehicle_types_available: [
        { vehicle_type_id: 'mechanical', count: 1 },
        { vehicle_type_id: 'electrical', count: 2 },
      ],
    }
    expect(toStation(info, typed).electric_bikes).toBe(2)
    expect(toStation(info, { ...status, vehicle_types_available: [] }).electric_bikes).toBe(0)
  })

  it('marks a station closed when it is not installed or not renting', () => {
    expect(toStation(info, { ...status, is_renting: false }).status).toBe('CLOSED')
    expect(toStation(info, { ...status, is_installed: false }).status).toBe('CLOSED')
  })

  it('fills in missing optional fields', () => {
    const station = toStation(
      { station_id: '7', name: 'X', lat: 1, lon: 2 },
      { ...status, station_id: '7', last_reported: undefined },
    )
    expect(station.address).toBe('')
    expect(station.bonus).toBe(false)
    expect(station.bike_stands).toBe(17)
    expect(station.last_update).toBeNull()
  })
})

describe('GbfsSource', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('joins station information and status from the Vélo’v feed', async () => {
    const fetch = vi.fn((url) =>
      Promise.resolve(
        url.endsWith('station_information.json')
          ? feed([info, { ...info, station_id: '9999', name: 'NO STATUS' }])
          : feed([status]),
      ),
    )
    vi.stubGlobal('fetch', fetch)

    const stations = await new GbfsSource().fetchStations()

    expect(fetch).toHaveBeenCalledWith(`${GBFS_RELAY_URL}/station_information.json`)
    expect(fetch).toHaveBeenCalledWith(`${GBFS_RELAY_URL}/station_status.json`)
    expect(stations.map((station) => station.name)).toEqual(['ROUVILLE'])
  })

  it('throws when a feed answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))

    await expect(new GbfsSource().fetchStations()).rejects.toThrow('HTTP 503')
  })
})
