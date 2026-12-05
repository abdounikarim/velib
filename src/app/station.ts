// Pure functions: no DOM, no Google Maps, no storage. Covered by unit tests.
import type { Station, StationColor } from './types.ts'

/** How long a reservation lasts. */
export const RESERVATION_DURATION_MS = 20 * 60 * 1000

const ICON_URL = 'https://maps.google.com/mapfiles/ms/icons/'

/** Green: bikes available. Blue: open but empty. Red: closed. */
export function stationColor(station: Pick<Station, 'status' | 'available_bikes'>): StationColor {
  if (station.status !== 'OPEN') {
    return 'red'
  }
  return station.available_bikes > 0 ? 'green' : 'blue'
}

/** Marker icon for a station color, or for the reserved station. */
export function markerIcon(color: StationColor | 'reserved'): string {
  const file = {
    green: 'green-dot.png',
    blue: 'blue-dot.png',
    red: 'red-dot.png',
    reserved: 'ltblue-dot.png',
  }[color]
  return ICON_URL + file
}

/** "Oui" or "Non" for the bonus flag, already translated or not. */
export function bonusLabel(bonus: boolean | string): 'Oui' | 'Non' {
  return bonus === true || bonus === 'Oui' ? 'Oui' : 'Non'
}

/** "Ouverte" or "Fermée" for the API status, already translated or not. */
export function statusLabel(status: string): 'Ouverte' | 'Fermée' {
  return status === 'OPEN' || status === 'Ouverte' ? 'Ouverte' : 'Fermée'
}

/**
 * Time left on a reservation started at `startedAt`, or null once it has
 * expired. Both times in milliseconds since the epoch.
 */
export function remainingTime(
  startedAt: number,
  now: number,
): { minutes: number; seconds: number } | null {
  const left = startedAt + RESERVATION_DURATION_MS - now
  if (left < 0) {
    return null
  }
  return { minutes: Math.floor(left / 60_000), seconds: Math.floor((left % 60_000) / 1000) }
}

/** Bikes left at a station once one is reserved there. */
export function bikesLeftAfterReservation(availableBikes: number): number {
  return Math.max(availableBikes - 1, 0)
}
