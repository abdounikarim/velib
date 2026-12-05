var VelibOpenData = {
  url:
    'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
    window.VELIB_CONFIG.jcdecauxApiKey,
  locations: [],
  getData: function () {
    $('#dataError').prop('hidden', true)
    $.getJSON(VelibOpenData.url, function (data) {
      VelibOpenData.locations = []
      $.each(data, function (key, value) {
        VelibOpenData.locations.push(value)
      })
      VelibMarker.initMarkers(VelibOpenData.locations)
    }).fail(function () {
      $('#dataError').prop('hidden', false)
    })
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibOpenData = VelibOpenData
