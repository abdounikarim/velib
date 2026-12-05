import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { state } from './state.ts'

export const VelibOpenData = {
  url() {
    return (
      'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
      window.VELIB_CONFIG.jcdecauxApiKey
    )
  },
  async getData() {
    $('#dataError').prop('hidden', true)
    try {
      const response = await fetch(VelibOpenData.url())
      if (!response.ok) {
        throw new Error(`Station request failed: HTTP ${response.status}`)
      }
      state.stations = await response.json()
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
