import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { createStationSource } from './sources/index.ts'
import { state } from './state.ts'
import { timeLabel } from './station.ts'

/** How often the stations are loaded again. */
export const REFRESH_INTERVAL_MS = 60_000

export const VelibOpenData = {
  source: createStationSource(
    import.meta.env.VITE_STATION_SOURCE,
    window.VELIB_CONFIG.jcdecauxApiKey,
  ),
  /** When the stations last loaded, in milliseconds since the epoch. */
  lastUpdate: null as number | null,
  async getData() {
    $('#dataError').prop('hidden', true)
    $('#dataLoading').prop('hidden', false)
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      $('#dataError').prop('hidden', false)
      return
    } finally {
      $('#dataLoading').prop('hidden', true)
    }
    VelibOpenData.lastUpdate = Date.now()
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
  /** Updates the markers with fresh data, or says that the data is out of date. */
  async refresh() {
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      if (VelibOpenData.lastUpdate !== null) {
        $('#dataStaleTime').text(timeLabel(VelibOpenData.lastUpdate))
      }
      $('#dataStale').prop('hidden', false)
      return
    }
    VelibOpenData.lastUpdate = Date.now()
    $('#dataStale').prop('hidden', true)
    VelibMarker.update(state.stations)
  },
}
