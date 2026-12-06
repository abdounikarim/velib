// What the page shows, as Svelte state: the components follow it.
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
  /** What users typed in the list's search field. */
  query = $state('')
  /**
   * The stations' markers. They hold map objects, so Svelte must not proxy
   * them: show() replaces the list, and its data, after each refresh.
   */
  markers = $state.raw<StationMarker[]>([])

  /** Shows these markers, or their new data after a refresh. */
  show(markers: StationMarker[]) {
    this.markers = [...markers]
  }
}

export const ui = new Ui()
