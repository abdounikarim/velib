// The city on show: ?city=nantes in the page address, else the last one
// chosen, else Lyon. Choosing another one reloads the page for it.
import { CITIES, DEFAULT_CITY, findCity } from '../../cities.config.js'
import type { City } from '../../cities.config.js'

export type { City }
export { CITIES }

const STORAGE_KEY = 'city'

function stored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** The city named in this page address or, failing that, the stored one. */
export function cityFrom(search: string, saved: string | null): City {
  return findCity(new URLSearchParams(search).get('city') ?? saved)
}

/** The city on show. */
export const city: City = cityFrom(location.search, stored())

/** Whether the city is the default one (Lyon), whose addresses carry no ?city=. */
export function isDefaultCity(id: string = city.id): boolean {
  return id === DEFAULT_CITY
}

/** The query string that shows this city: none for the default one. */
export function cityQuery(id: string): string {
  return isDefaultCity(id) ? '' : `?city=${encodeURIComponent(id)}`
}

/** Shows another city: remembers it, then loads the page for it. */
export function chooseCity(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // Then only the address keeps the choice.
  }
  location.assign(location.pathname + cityQuery(id))
}
