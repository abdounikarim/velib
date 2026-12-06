// Types of cities.config.js.

export interface City {
  /** JCDecaux's name for the city, in its feed address. */
  id: string
  name: string
  /** The bike-share system's own name. */
  system: string
  /** Country code, for the address search. */
  country: string
  /** Where the map opens, before it fits the stations: latitude, longitude. */
  center: [number, number]
  /** The GBFS feed, without the file name. */
  feed: string
  /** Where addresses are searched (west,north,east,south), if not around the center. */
  viewbox?: string
  /** Who to credit for the data. */
  credit: { label: string; url: string }
}

export const DEFAULT_CITY: string
export const CITIES: City[]
export function findCity(id: string | null | undefined): City
