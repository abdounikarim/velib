import { VelibMarker } from './VelibMarker.js'

export const VelibOpenData = {
  url() {
    return (
      'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
      window.VELIB_CONFIG.jcdecauxApiKey
    )
  },
  locations: [],
  getData() {
    $('#dataError').prop('hidden', true)
    $.getJSON(VelibOpenData.url(), (data) => {
      VelibOpenData.locations = []
      $.each(data, (key, value) => {
        VelibOpenData.locations.push(value)
      })
      VelibMarker.initMarkers(VelibOpenData.locations)
    }).fail(() => {
      $('#dataError').prop('hidden', false)
    })
  },
}

// Still used as a global by index.js until the next step.
window.VelibOpenData = VelibOpenData
