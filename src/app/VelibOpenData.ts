import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { city, cityQuery, isDefaultCity } from './city.ts'
import { GbfsSource, GBFS_RELAY_URL } from './sources/gbfs-source.ts'
import type { StationSource } from './sources/station-source.ts'
import { state } from './state.ts'
import { openStationFromHash } from './station-link.ts'
import { ui } from './ui.svelte.ts'

/** How often the stations are loaded again. */
export const REFRESH_INTERVAL_MS = 60_000

export const VelibOpenData = {
  source: new GbfsSource(GBFS_RELAY_URL, cityQuery(city.id)) as StationSource,
  async getData() {
    ui.status = 'loading'
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      ui.status = 'error'
      return
    }
    ui.status = 'ready'
    ui.lastUpdate = Date.now()
    // Markers need the map: create them once it is ready (B18).
    await VelibMap.ready
    VelibMarker.initMarkers()
    ui.show(VelibMarker.locations)
    // Another city than Lyon: frame all its stations.
    if (!isDefaultCity()) VelibMap.provider.fitTo(state.stations.map((s) => s.position))
    // A shared link to a station opens it.
    openStationFromHash()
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
      ui.stale = true
      return
    }
    ui.lastUpdate = Date.now()
    ui.stale = false
    VelibMarker.update(state.stations)
    ui.show(VelibMarker.locations)
  },
}
