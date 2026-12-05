const VelibOpenData = {
  url:
    'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
    window.VELIB_CONFIG.jcdecauxApiKey,
  locations: [],
  getData() {
    $('#dataError').prop('hidden', true)
    $.getJSON(VelibOpenData.url, (data) => {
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

// Shared as a global until the app is split into ES modules.
window.VelibOpenData = VelibOpenData
