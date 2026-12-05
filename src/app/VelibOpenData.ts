import { byId } from './dom.ts'
import { t } from './i18n/index.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { StationList } from './station-list.ts'
import { GbfsSource } from './sources/gbfs-source.ts'
import type { StationSource } from './sources/station-source.ts'
import { state } from './state.ts'
import { timeLabel } from './station.ts'

/** How often the stations are loaded again. */
export const REFRESH_INTERVAL_MS = 60_000

export const VelibOpenData = {
  source: new GbfsSource() as StationSource,
  /** When the stations last loaded, in milliseconds since the epoch. */
  lastUpdate: null as number | null,
  async getData() {
    byId('dataError').hidden = true
    byId('dataLoading').hidden = false
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      byId('dataError').hidden = false
      return
    } finally {
      byId('dataLoading').hidden = true
    }
    VelibOpenData.lastUpdate = Date.now()
    // Markers need the map: create them once it is ready (B18).
    await VelibMap.initMap()
    VelibMarker.initMarkers()
    StationList.update(VelibMarker.locations)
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
  /** Says since when the data on screen dates. */
  showStale() {
    const time = VelibOpenData.lastUpdate === null ? '' : timeLabel(VelibOpenData.lastUpdate)
    byId('dataStaleText').textContent = t('data.stale', { time })
  },
  /** Updates the markers with fresh data, or says that the data is out of date. */
  async refresh() {
    try {
      state.stations = await VelibOpenData.source.fetchStations()
    } catch (error) {
      console.error(error)
      VelibOpenData.showStale()
      byId('dataStale').hidden = false
      return
    }
    VelibOpenData.lastUpdate = Date.now()
    byId('dataStale').hidden = true
    VelibMarker.update(state.stations)
    StationList.render()
  },
}
