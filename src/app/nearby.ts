// Finding the station nearest to users. Pure functions, covered by unit tests.
import type { LatLng } from './maps/map-provider.ts'
import type { StationMarker } from './types.ts'

const EARTH_RADIUS_M = 6_371_000

/** Distance between two points, in meters, along the Earth's surface. */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h))
}

/** What users look for near them: a bike to take, or a free dock to return one. */
export type NearbyNeed = 'bike' | 'dock'

/** Whether a station meets the need: open, with a bike or a free dock. */
export function meets(marker: StationMarker, need: NearbyNeed): boolean {
  if (marker.status !== 'OPEN') return false
  return need === 'bike' ? marker.available_bikes > 0 : marker.available_bike_stands > 0
}

/** The station nearest to a point that meets the need, with its distance, if any. */
export function nearestStation(
  markers: StationMarker[],
  from: LatLng,
  need: NearbyNeed,
): { marker: StationMarker; meters: number } | null {
  let best: { marker: StationMarker; meters: number } | null = null
  for (const marker of markers) {
    if (!meets(marker, need)) continue
    const meters = distanceMeters(from, marker.position)
    if (!best || meters < best.meters) best = { marker, meters }
  }
  return best
}

/** A distance as people read it: 350 m, 1.2 km, in the given locale. */
export function formatDistance(meters: number, locale: string): string {
  if (meters < 1000) {
    const rounded = Math.max(10, Math.round(meters / 10) * 10)
    return new Intl.NumberFormat(locale, { style: 'unit', unit: 'meter' }).format(rounded)
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'kilometer',
    maximumFractionDigits: 1,
  }).format(meters / 1000)
}

/** The user's position, from the browser. Rejects with the GeolocationPositionError. */
export function currentPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not available'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    )
  })
}
