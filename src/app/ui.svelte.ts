// What the page shows, as Svelte state: the components follow it.
import { favorites } from './favorites.svelte.ts'
import { passesFilters, type StationFilters } from './station-list.ts'
import { state, type Reservation } from './state.ts'
import type { StationMarker } from './types.ts'

class Ui {
  /** Loading the stations for the first time, done, or failed. */
  status = $state<'loading' | 'ready' | 'error'>('loading')
  /** A refresh failed: the stations on screen are out of date. */
  stale = $state(false)
  /** When the stations last loaded, in milliseconds since the epoch. */
  lastUpdate = $state<number | null>(null)
  /** The map or the list. */
  view = $state<'map' | 'list'>('map')
  /** Only the stations with a bike, a free dock, or the favorites, when users ask so. */
  filters = $state<StationFilters>({ bikes: false, docks: false, favorites: false })
  /** What users typed in the list's search field. */
  query = $state('')
  /**
   * The stations' markers. They hold map objects, so Svelte must not proxy
   * them: show() replaces the list, and its data, after each refresh.
   */
  markers = $state.raw<StationMarker[]>([])

  /** Id of the station whose panel is open, if any. */
  selectedId = $state<string | null>(null)
  /** Whether the reservation block, with the signature, is open. */
  booking = $state(false)
  /** The reservation in progress or expired, if any. */
  reservation = $state<Reservation | null>(state.reservation())

  /** The message of the notice dialog, while it is open. */
  notice = $state<string | null>(null)

  /** The markers that pass the filters, on the map and in the list. */
  get visibleMarkers(): StationMarker[] {
    return this.markers.filter((marker) =>
      passesFilters(marker, this.filters, (id) => favorites.has(id)),
    )
  }

  /** Shows these markers, or their new data after a refresh. */
  show(markers: StationMarker[]) {
    this.markers = [...markers]
  }

  /** Opens a station's panel, with its reservation block closed. */
  select(marker: StationMarker) {
    this.selectedId = marker.id
    this.booking = false
  }

  /** Closes the station panel and its reservation block. */
  close() {
    this.selectedId = null
    this.booking = false
  }

  /** The open station, as a copy, so that its panel follows each refresh. */
  get selected(): StationMarker | null {
    const marker = this.markers.find((m) => m.id === this.selectedId)
    return marker ? { ...marker } : null
  }

  isReserved(stationName: string): boolean {
    return this.reservation?.station === stationName
  }
}

export const ui = new Ui()
