import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { JcDecauxSource } from './sources/jcdecaux-source.ts'
import type { StationSource } from './sources/station-source.ts'
import { state } from './state.ts'

export const VelibOpenData = {
  source: new JcDecauxSource(window.VELIB_CONFIG.jcdecauxApiKey) as StationSource,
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
