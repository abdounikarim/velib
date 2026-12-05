/** A station, as the JCDecaux API returns it. */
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
  status: 'OPEN' | 'CLOSED'
  last_update: number | null
}

/** Marker color, which also sets the color of the station panel. */
export type StationColor = 'green' | 'blue' | 'red'

/** A map marker that carries the data of its station. */
export interface StationMarker extends google.maps.Marker {
  address: string
  available_bike_stands: number
  available_bikes: number
  bike_stands: number
  /** From the API, then 'Oui' or 'Non' once the panel has shown it. */
  bonus: boolean | 'Oui' | 'Non'
  name: string
  number: number
  /** 'OPEN' or 'CLOSED' from the API, then 'Ouverte' or 'Fermée' once shown. */
  status: string
  id: string
  icon: string
  /** Kept to restore the icon when a reservation ends. */
  defaultIcon: string
  bgcolor: StationColor
}
