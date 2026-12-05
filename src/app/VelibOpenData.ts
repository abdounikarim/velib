import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { createStationSource } from './sources/index.ts'
import { state } from './state.ts'

/** How often the stations are loaded again. */
export const REFRESH_INTERVAL_MS = 60_000

export const VelibOpenData = {
  source: createStationSource(
    import.meta.env.VITE_STATION_SOURCE,
    window.VELIB_CONFIG.jcdecauxApiKey,
  ),
  async getData() {
    $('#dataError').prop('hidden', true)
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      $('#dataError').prop('hidden', false)
      return
    }
    // Markers need the map: create them once it is ready (B18).
    await VelibMap.initMap()
    VelibMarker.initMarkers()
    VelibOpenData.startAutoRefresh()
  },
  refreshTimer: undefined as number | undefined,
  /** Loads the stations again every minute while the page is visible. */
  startAutoRefresh() {
    if (VelibOpenData.refreshTimer !== undefined) return
    VelibOpenData.refreshTimer = window.setInterval(() => {
      if (!document.hidden) VelibOpenData.refresh()
    }, REFRESH_INTERVAL_MS)
  },
  /** Updates the markers with fresh data, keeping the current data on error. */
  async refresh() {
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      return
    }
    VelibMarker.update(state.stations)
  },
}
