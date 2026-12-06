import { VelibMap } from './VelibMap.ts'
import { ui } from './ui.svelte.ts'

// A link to one station: the page address followed by #station=<number>,
// the station's number (its marker id is that number after a #).
const PREFIX = '#station='

const numberOf = (markerId: string) => markerId.replace(/^#/, '')

/** The marker id of the station in a page hash such as #station=10001, if any. */
export function stationIdFromHash(hash: string): string | null {
  if (!hash.startsWith(PREFIX)) return null
  let number: string
  try {
    number = decodeURIComponent(hash.slice(PREFIX.length)).trim()
  } catch {
    return null
  }
  return number === '' ? null : '#' + number
}

/** The hash that opens the station with this marker id. */
export function stationHash(id: string): string {
  return PREFIX + encodeURIComponent(numberOf(id))
}

/** The full link to this station, to share. */
export function stationUrl(
  id: string,
  page: Pick<Location, 'origin' | 'pathname' | 'search'> = location,
): string {
  return page.origin + page.pathname + page.search + stationHash(id)
}

/** Opens the station named in the page's hash, once the stations are shown. */
export function openStationFromHash(hash: string = location.hash): boolean {
  const id = stationIdFromHash(hash)
  const marker = id === null ? undefined : ui.markers.find((m) => m.id === id)
  if (!marker) return false
  ui.view = 'map'
  ui.select(marker)
  VelibMap.provider.reveal(marker.pin)
  return true
}

/** Keeps the address bar on the open station, without a new history entry. */
export function showStationInAddress(id: string) {
  const hash = stationHash(id)
  if (location.hash !== hash) history.replaceState(history.state, '', hash)
}

/** Takes the station off the address bar once its panel is closed. */
export function clearStationFromAddress() {
  if (stationIdFromHash(location.hash) !== null) {
    history.replaceState(history.state, '', location.pathname + location.search)
  }
}

/**
 * Shares a station's link: the phone's share sheet where there is one,
 * otherwise a copy to the clipboard. Resolves to what happened.
 */
export async function shareStation(
  id: string,
  title: string,
): Promise<'shared' | 'copied' | 'failed'> {
  const url = stationUrl(id)
  try {
    if (navigator.share) {
      await navigator.share({ title, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch (error) {
    // Closing the share sheet is not a failure.
    if ((error as DOMException).name === 'AbortError') return 'shared'
    return 'failed'
  }
}
