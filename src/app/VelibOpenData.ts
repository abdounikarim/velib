import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { createStationSource } from './sources/index.ts'
import { state } from './state.ts'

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
  },
}
