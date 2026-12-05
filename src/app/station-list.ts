// The station list: the same stations as the map, as a searchable list.
import { byId } from './dom.ts'
import type { StationMarker } from './types.ts'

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
export function availabilityLabel(marker: StationMarker): string {
  if (marker.bgcolor === 'red') return 'Fermée'
  const bikes = marker.available_bikes
  const stands = marker.available_bike_stands
  return (
    `${bikes} vélo${bikes > 1 ? 's' : ''} disponible${bikes > 1 ? 's' : ''}, ` +
    `${stands} place${stands > 1 ? 's' : ''} libre${stands > 1 ? 's' : ''}`
  )
}

/** The map or the list, whichever is shown. */
export function stationView(): HTMLElement {
  const list = byId('stationList')
  return list.hidden ? byId('map') : list
}

export const StationList = {
  markers: [] as StationMarker[],
  onSelect: (() => {}) as (marker: StationMarker) => void,

  /** Sets up the map/list switch and the search, once. */
  init(onSelect: (marker: StationMarker) => void) {
    StationList.onSelect = onSelect
    const showList = (list: boolean) => {
      byId('stationList').hidden = !list
      byId('map').hidden = list
      byId('viewList').setAttribute('aria-pressed', String(list))
      byId('viewMap').setAttribute('aria-pressed', String(!list))
    }
    byId('viewMap').addEventListener('click', () => showList(false))
    byId('viewList').addEventListener('click', () => showList(true))
    byId('stationSearch').addEventListener('input', () => StationList.render())
  },

  /** Shows these stations, for instance after a refresh. */
  update(markers: StationMarker[]) {
    StationList.markers = markers
    StationList.render()
  },

  render() {
    const query = byId<HTMLInputElement>('stationSearch').value
    const shown = filterStations(StationList.markers, query)
    const items = shown.map((marker) => {
      const item = document.createElement('li')
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `station-item station-${marker.bgcolor}`
      const name = document.createElement('strong')
      name.textContent = marker.name
      const details = document.createElement('span')
      details.textContent = `${marker.address} · ${availabilityLabel(marker)}`
      button.append(name, details)
      button.addEventListener('click', () => StationList.onSelect(marker))
      item.append(button)
      return item
    })
    byId('stations').replaceChildren(...items)
    byId('stationCount').textContent =
      shown.length === 0
        ? 'Aucune station trouvée'
        : `${shown.length} station${shown.length > 1 ? 's' : ''}`
  },
}
