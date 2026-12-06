import type { Station } from '../types.ts'
import type { StationSource } from './station-source.ts'

/** Vélo'v GBFS feed of the Métropole de Lyon: open data, no API key. */
export const LYON_GBFS_URL = 'https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov'

/**
 * Where the app reads that feed: through the site's own relay, cached by
 * Vercel (api/gbfs/), and by Vite's proxy in development (vite.config.js).
 */
export const GBFS_RELAY_URL = '/api/gbfs'

/** A station in the GBFS station_information feed. */
export interface GbfsStationInformation {
  station_id: string
  name: string
  lat: number
  lon: number
  address?: string
  capacity?: number
  /** Vélo'v extension: bonus station. */
  _is_bonus?: boolean
}

/** A station in the GBFS station_status feed. */
export interface GbfsStationStatus {
  station_id: string | number
  num_bikes_available: number
  num_docks_available: number
  is_installed: boolean
  is_renting: boolean
  last_reported?: number
  /** GBFS 2.1+: the available bikes by type (Vélo'v: mechanical, electrical). */
  vehicle_types_available?: { vehicle_type_id: string; count: number }[]
}

/** The electric bikes among the available ones, or null if the feed does not say. */
export function electricBikes(status: GbfsStationStatus): number | null {
  const types = status.vehicle_types_available
  if (!Array.isArray(types)) return null
  return types
    .filter((type) => /elec/i.test(type.vehicle_type_id))
    .reduce((sum, type) => sum + type.count, 0)
}

interface GbfsFeed<T> {
  data: { stations: T[] }
}

/** Builds the station the app shows from its GBFS information and status. */
export function toStation(info: GbfsStationInformation, status: GbfsStationStatus): Station {
  return {
    number: Number(info.station_id),
    contract_name: 'Lyon',
    name: info.name,
    address: info.address ?? '',
    position: { lat: info.lat, lng: info.lon },
    banking: false,
    bonus: info._is_bonus ?? false,
    bike_stands: info.capacity ?? status.num_bikes_available + status.num_docks_available,
    available_bike_stands: status.num_docks_available,
    available_bikes: status.num_bikes_available,
    electric_bikes: electricBikes(status),
    status: status.is_installed && status.is_renting ? 'OPEN' : 'CLOSED',
    last_update: status.last_reported ? status.last_reported * 1000 : null,
  }
}

/** Stations from a GBFS 2.x feed, by default the Vélo'v one through the relay. */
export class GbfsSource implements StationSource {
  private readonly baseUrl: string
  private readonly query: string

  /** query: added to each feed's address, such as ?city=nantes for the relay. */
  constructor(baseUrl = GBFS_RELAY_URL, query = '') {
    this.baseUrl = baseUrl
    this.query = query
  }

  private async feed<T>(name: string): Promise<T[]> {
    const response = await fetch(`${this.baseUrl}/${name}.json${this.query}`)
    if (!response.ok) {
      throw new Error(`Station request failed: HTTP ${response.status}`)
    }
    const feed = (await response.json()) as GbfsFeed<T>
    return feed.data.stations
  }

  async fetchStations(): Promise<Station[]> {
    const [information, statuses] = await Promise.all([
      this.feed<GbfsStationInformation>('station_information'),
      this.feed<GbfsStationStatus>('station_status'),
    ])
    const statusById = new Map(statuses.map((status) => [String(status.station_id), status]))
    return information.flatMap((info) => {
      const status = statusById.get(String(info.station_id))
      // A station without a status cannot be shown: skip it.
      return status ? [toStation(info, status)] : []
    })
  }
}
