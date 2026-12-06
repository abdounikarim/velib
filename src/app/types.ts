import type { MapMarker } from './maps/map-provider.ts'

/** A station, as the app uses it (see sources/ for where it comes from). */
export interface Station {
  number: number
  contract_name: string
  name: string
  address: string
  position: { lat: number; lng: number }
  banking: boolean
  bonus: boolean
  bike_stands: number
  available_bike_stands: number
  available_bikes: number
  /** Electric bikes among the available ones, when the feed tells them apart. */
  electric_bikes: number | null
  status: 'OPEN' | 'CLOSED'
  last_update: number | null
}

/** Marker color, which also sets the color of the station panel. */
export type StationColor = 'green' | 'blue' | 'red'

/** A station on the map: its marker and the data the panel shows. */
export interface StationMarker {
  /** Its marker on the map. */
  pin: MapMarker
  position: Station['position']
  address: string
  available_bike_stands: number
  available_bikes: number
  electric_bikes: Station['electric_bikes']
  bike_stands: number
  bonus: boolean
  name: string
  number: number
  status: Station['status']
  id: string
  bgcolor: StationColor
}
