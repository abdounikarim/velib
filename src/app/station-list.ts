// The station list (components/StationList.svelte): search and labels.
import { byId } from './dom.ts'
import { t } from './i18n/index.ts'
import type { StationMarker } from './types.ts'
import { ui } from './ui.svelte.ts'

/** Lower case, without accents, to compare what users type with names. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/** The stations whose name or address contains the query, sorted by name. */
export function filterStations(markers: StationMarker[], query: string): StationMarker[] {
  const wanted = normalize(query.trim())
  return markers
    .filter((m) => !wanted || normalize(`${m.name} ${m.address}`).includes(wanted))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}

/** Which stations users want to see: all, or only those with a bike or a free dock. */
export interface StationFilters {
  bikes: boolean
  docks: boolean
  /** Only the favorite stations. */
  favorites: boolean
}

/**
 * Whether a station passes the filters: a favorite if asked, and open with a
 * bike and/or a free dock as asked.
 */
export function passesFilters(
  marker: StationMarker,
  filters: StationFilters,
  isFavorite: (id: string) => boolean = () => false,
): boolean {
  if (filters.favorites && !isFavorite(marker.id)) return false
  if (!filters.bikes && !filters.docks) return true
  if (marker.status !== 'OPEN') return false
  return (
    (!filters.bikes || marker.available_bikes > 0) &&
    (!filters.docks || marker.available_bike_stands > 0)
  )
}

/** What the list says about a station's bikes and stands. */
export function availabilityLabel(marker: StationMarker, translate: typeof t = t): string {
  if (marker.bgcolor === 'red') return translate('panel.closed')
  const electric =
    marker.electric_bikes === null || marker.available_bikes === 0
      ? ''
      : ` (${translate('list.electric', { count: marker.electric_bikes })})`
  return (
    translate('list.bikes', { count: marker.available_bikes }) +
    electric +
    ', ' +
    translate('list.stands', { count: marker.available_bike_stands })
  )
}

/** The map or the list, whichever is shown. */
export function stationView(): HTMLElement {
  return byId(ui.view === 'list' ? 'stationList' : 'map')
}
