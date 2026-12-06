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

/** What the list says about a station's bikes and stands. */
export function availabilityLabel(marker: StationMarker, translate: typeof t = t): string {
  if (marker.bgcolor === 'red') return translate('panel.closed')
  return (
    translate('list.bikes', { count: marker.available_bikes }) +
    ', ' +
    translate('list.stands', { count: marker.available_bike_stands })
  )
}

/** The map or the list, whichever is shown. */
export function stationView(): HTMLElement {
  return byId(ui.view === 'list' ? 'stationList' : 'map')
}
