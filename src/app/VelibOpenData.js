import { VelibMarker } from './VelibMarker.js'

export const VelibOpenData = {
  url() {
    return (
      'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
      window.VELIB_CONFIG.jcdecauxApiKey
    )
  },
  locations: [],
  async getData() {
    $('#dataError').prop('hidden', true)
    try {
      const response = await fetch(VelibOpenData.url())
      if (!response.ok) {
        throw new Error(`Station request failed: HTTP ${response.status}`)
      }
      VelibOpenData.locations = await response.json()
    } catch (error) {
      console.error(error)
      $('#dataError').prop('hidden', false)
      return
    }
    VelibMarker.initMarkers(VelibOpenData.locations)
  },
}
