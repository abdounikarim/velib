// Address search in the Lyon area, through the site's relay (api/geocode.js).
import type { LatLng } from './maps/map-provider.ts'

export interface Place extends LatLng {
  /** The full address, as OpenStreetMap writes it. */
  label: string
}

/** Places matching the query, best first. Rejects when the search is unavailable. */
export async function searchAddress(query: string, language: string): Promise<Place[]> {
  const params = new URLSearchParams({ q: query, lang: language })
  const response = await fetch(`/api/geocode?${params}`)
  if (!response.ok) throw new Error(`Address search failed: HTTP ${response.status}`)
  return (await response.json()) as Place[]
}
